# RWA Protocol Code Patterns — deep code archaeology

**Date:** 2026-10-05 · **Repos (depth-1 clones in /tmp/rwa-code):** centrifuge/protocol, maple-labs/pool-v2 (V2; maple-core is archived V1), goldfinch-eng/mono (sparse, packages/protocol/contracts), TokenySolutions/T-REX, code-423n4/2024-03-ondo-finance (audit scope), ondoprotocol/usdy.

Goal: concrete, code-level patterns for a permissioned multi-issuer commodity trade-finance marketplace on Ethereum — USDT settlement, senior/junior tranches, ZK attestations, registered issuers + accredited LPs.

---

## 1. Centrifuge V3 — transfer-hook restriction profiles (the single best permissioning pattern)

### Where enforcement happens
NOT in the token's `_transfer`. `src/token/ShareToken.sol:111-115`:

```solidity
address hook_ = hook;
if (hook_ == address(0) || ITransferHook(hook_).onERC20Transfer(from, to, value, HookData(hookDataOf(from), hookDataOf(to))) == ITransferHook.onERC20Transfer.selector) { ... }
```

Every ERC-20 transfer consults an external **hook contract**; the hook receives per-account `HookData` (bytes16 per user, stored on the token via `hookDataOf`/`setHookData`). This is the "restriction profiles" system — four hook implementations in `src/token/hooks/`:

| Hook | `checkERC20Transfer` behavior |
|---|---|
| `FullRestrictions.sol` | Member-only receive; freeze blocks both directions; deposit issuance/claims and redeem flows distinguished by from/to pattern |
| `RedemptionRestrictions.sol` | Only the *redeem request* path (`to == ESCROW_HOOK_ID`) requires source membership; transfers otherwise open |
| `FreezeOnly.sol` | Open transfers, manager can freeze |
| `FreelyTransferable.sol` | No restrictions |

`FullRestrictions.checkERC20Transfer` (`src/token/hooks/FullRestrictions.sol`):

```solidity
if (isSourceOrTargetFrozen(from, to, hookData)) return false;
if (isDepositRequestOrIssuance(from, to)) return isTargetMember(to, hookData);
if (isDepositFulfillment(from, to)) return true;
if (isDepositClaim(from, to)) return isTargetMember(to, hookData);
if (isRedeemRequest(from, to)) return isSourceMember(from, hookData);
...
// Else, it's a transfer
return isTargetMember(to, hookData);
```

### Memberlist mechanics — `src/token/hooks/BaseTransferHook.sol`
Membership is a **timestamp packed into hookData**, not a mapping lookup at transfer time:

```solidity
function updateMember(address token, address user, uint64 validUntil) public authOrManager(token)
function isMember(address token, address user) external view returns (bool isValid, uint64 validUntil)
```

- `hookData` layout: high 64 bits = `validUntil` timestamp; bit 0 = frozen flag. `isTargetMember` = `validUntil >= block.timestamp || root.endorsed(to) || isPoolEscrow(to)`.
- Who can update: `authOrManager(token)` — contract wards (deployer/admin) OR a per-token manager address settable via cross-chain message (`fromHub` → `UpdateHookManager`).
- Freeze: `freeze(token, user)` / `unfreeze(token, user)`, same auth. Endorsed (protocol-level) users and pool escrows can't be frozen.

### Factory / pool wiring — what deploys per pool vs singleton
- **Singleton (deployed once):** `Hub`, `HubRegistry`, `ShareClassManager`, `ShareTokenRegistrar`, vault factories (`AsyncVaultFactory`, `SyncDepositVaultFactory`), `EscrowFactory`, request managers, the four hook contracts.
- **Per pool:** `Hub.createPool(poolId, admin, currency)` (`src/core/hub/Hub.sol:95`) only *registers* the pool — no new core contracts.
- **Per share class (tranche):** `Hub.addShareClass(poolId, name, symbol, salt)` → `ShareTokenRegistrar.newToken(...)` (`src/token/ShareTokenRegistrar.sol:113`) does `new ShareToken{salt: salt}(decimals)` — one ERC-20-ish token per tranche. The hook is attached afterwards (`token.file("hook", ...)` via `setHook`/restriction update path).
- **Per (pool × share class × asset × chain):** `EscrowFactory` deploys an escrow; `AsyncVaultFactory.newVault(...)` deploys the vault.

So a "pool" is mostly *registry entries + one token per tranche + one vault per asset*; the heavy machinery stays singleton. This is the factory pattern to copy.

### ERC-7540 async flow — who calls what
1. **User** → `AsyncVault.requestDeposit(uint256 assets, address controller, address owner)` (`src/vaults/AsyncVault.sol:43`): validates operator, calls `asyncManager().requestDeposit(...)` (manager fn is `auth` — the vault is a ward), then `safeTransferFrom(asset, owner, address(baseManager.globalEscrow()), assets)` — **assets move to escrow immediately, shares come later**.
2. **Manager** → `AsyncRequestManager.requestDeposit(vault_, assets, controller, ...)` (`src/vaults/AsyncRequestManager.sol:79`): checks `_canTransfer` (the transfer-hook check!), records `pendingDepositRequest`, sends cross-chain `DepositRequest` message to the Hub, and `spoke.reserve(...)` escrows the assets.
3. **Fund manager (off-chain decision, on-chain message)** → Hub → envoy → spoke `BatchRequestManager.fromHub` → `_approveDeposits(poolId, scId, assetId, epoch, approvedAssetAmount, price, refund)` (`src/vaults/BatchRequestManager.sol:244`): enforces epoch sequencing, `approvedAssetAmount <= pending`, computes price, emits `ApproveDeposits`, and sends the `ApprovedDeposits` callback cross-chain.
4. Spoke `AsyncRequestManager.fulfillDepositRequest(...)` (internal, from callback): sets `maxMint` (claimable shares) and `depositPrice` for the user.
5. **User** → `AsyncVault.deposit(assets, receiver, controller)` → claims shares from escrow.

Redemptions are always async (`BaseAsyncRedeemVault.requestRedeem`); the manager approves per epoch (`_approveRedeems`), then `_issueShares`/`_revokeShares` execute.

**Tranche seniority in V3 code:** there is NO on-chain seniority solver in V3 — no `seniority` variable found in hub/vaults. Seniority is expressed through (a) per-share-class NAV/write-off accounting and (b) the fund manager's per-epoch approve/fulfill decisions across share classes. The manager is trusted per pool. For our marketplace this means: seniority = manager/operator discretion + accounting, not a coded waterfall.

### Verdict
**Copy:** the hook-based restriction profiles (memberlist-as-timestamped-hookData + pluggable hook per tranche = exactly our "junior transferable, senior gated" need); the per-tranche-token + singleton-machinery factory layout; the ERC-7540 request→approve→claim flow with assets escrowed at request time (matches trade-finance settlement cadence). **Skip:** the cross-chain hub/spoke messaging — single-chain Ethereum doesn't need it; the manager-approval message path collapses to a direct `approveDeposits` call by the pool operator.

---

## 2. Ondo — KYCRegistry + `_beforeTokenTransfer` gate (cheapest viable permissioning)

### The registry — `contracts/kyc/KYCRegistry.sol` (code-423n4/2024-03-ondo-finance)
```solidity
function getKYCStatus(uint256 kycRequirementGroup, address account) external view override returns (bool) {
    return kycState[kycRequirementGroup][account] && !sanctionsList.isSanctioned(account);
}
```
- `kycState[group][account]` boolean, set by `addKYCAddresses` (role-gated per group via `kycGroupRoles[group]`) or by **EIP-712 gasless approval**: `addKYCAddressViaSignature(group, user, deadline, v, r, s)` — typehash `KYCApproval(uint256 kycRequirementGroup,address user,uint256 deadline)`, domain `OndoKYCRegistry/1`. (Known audit finding: signature replayable after revocation until deadline — include a nonce if copying.)
- Sanctions: `ISanctionsList sanctionsList` immutable — Chainalysis oracle, checked on every read.
- Per-group roles: `assignRoletoKYCGroup(group, role)` by `REGISTRY_ADMIN`; different products (OUSG group 1, etc.) get different gating roles.

### Where the token enforces — `contracts/ousg/ousg.sol:63-90`
In `_beforeTokenTransfer` (NOT in `transfer` — it's the OZ hook, so it covers `transfer`, `transferFrom`, mint, burn):

```solidity
function _beforeTokenTransfer(address from, address to, uint256 amount) internal override {
    super._beforeTokenTransfer(from, to, amount);
    require(_getKYCStatus(_msgSender()), "CashKYCSenderReceiver: must be KYC'd to initiate transfer");
    if (from != address(0)) { require(_getKYCStatus(from), "... `from` address must be KYC'd to send tokens"); }
    if (to != address(0))   { require(_getKYCStatus(to),   "... `to` address must be KYC'd to receive tokens"); }
}
```

**Three** addresses checked: the operator (`msg.sender`), `from`, `to`. Mint/burn skip the zero side. Client wiring via `KYCRegistryClient`: `_getKYCStatus(account) = kycRegistry.getKYCStatus(kycRequirementGroup, account)`.

### Roles
- Registry: `DEFAULT_ADMIN_ROLE` + `REGISTRY_ADMIN` (assign group roles), per-group KYC roles (add/remove addresses, sign approvals).
- Token (upgradeable proxy): `MINTER_ROLE`, `BURNER_ROLE`, `PAUSER_ROLE`, `KYC_CONFIGURER_ROLE` (can swap the registry address — note the centralization).

### Verdict
**Copy:** this is the minimal correct shape for our LP gating — a singleton registry (`kycState[group][account] && !sanctioned`), tokens check it in `_beforeTokenTransfer`, per-product groups (senior notes group ≠ junior notes group). Gas-cheap: 2 storage reads + 1 external staticcall per check. **Improve:** add a nonce to the EIP-712 approval (Ondo's replay caveat); consider checking only `to` (receiver) for secondary transfers if we want junior notes freely tradable among verified holders — Ondo's check-the-operator-too is stricter than we need.

---

## 3. Maple V2 — PoolDeployer, permissioned deposits, Delegate Cover, early default

### Pool creation — `contracts/MaplePoolDeployer.sol:37-96`
```solidity
function deployPool(address poolManagerFactory_, address withdrawalManagerFactory_,
    address[] memory strategyFactories_, bytes[] memory strategyDeploymentData_,
    address asset_, address poolPermissionManager_, string memory name_, string memory symbol_,
    uint256[7] memory configParams_) external override returns (address poolManager_)
{
    require(globals_.isPoolDelegate(msg.sender), "PD:DP:INVALID_PD");
    // factories must be registered instances in globals
    poolManager_ = IMapleProxyFactory(poolManagerFactory_).createInstance(
        abi.encode(msg.sender, asset_, configParams_[5], name_, symbol_), keccak256(abi.encode(msg.sender)));
    address pool_ = IPoolManagerLike(poolManager_).pool();
    address withdrawalManager_ = IMapleProxyFactory(withdrawalManagerFactory_).createInstance(...);
    // strategies, then wire:
    IPoolManagerLike(poolManager_).setDelegateManagementFeeRate(...);
    IPoolManagerLike(poolManager_).setLiquidityCap(configParams_[0]);
    IPoolManagerLike(poolManager_).setPoolPermissionManager(poolPermissionManager_);
    IPoolManagerLike(poolManager_).setWithdrawalManager(withdrawalManager_);
    IPoolManagerLike(poolManager_).completeConfiguration();
    // FIRST-LOSS COVER funded at deploy:
    uint256 coverAmount_ = configParams_[2];
    require(coverAmount_ == 0 || ERC20Helper.transferFrom(asset_, msg.sender,
        IPoolManagerLike(poolManager_).poolDelegateCover(), coverAmount_), "PD:DP:TRANSFER_FAILED");
}
```
- Only `globals.isPoolDelegate(msg.sender)` can deploy (delegate = underwriter/operator — Maple's analog of our registered issuer, but with a **capital requirement**).
- Everything is proxied singletons-by-factory: PoolManager, WithdrawalManager, Pool (ERC-4626, **non-upgradeable**), strategies.
- **Delegate Cover is pulled at deploy time** (`configParams_[2]`) into `poolDelegateCover` — first-loss capital escrowed before the pool opens.

### Lender permissioning — `MaplePoolManager.sol:564-569`
Deposits are permissioned through `maxDeposit` (ERC-4626), not a transfer hook:
```solidity
function _getMaxAssets(address receiver_, uint256 totalAssets_, bytes32 functionId_) internal view returns (uint256 maxAssets_) {
    bool    depositAllowed_ = IPoolPermissionManagerLike(poolPermissionManager).hasPermission(address(this), receiver_, functionId_);
    uint256 liquidityCap_   = liquidityCap;
    maxAssets_ = liquidityCap_ > totalAssets_ && depositAllowed_ ? liquidityCap_ - totalAssets_ : 0;
}
```
`PoolPermissionManager.hasPermission(pool, lender, functionId)` — per-pool allowlist keyed by function (`"P:deposit"`, `"P:mint"`). Unpermissioned lenders get `maxDeposit = 0` → deposit reverts.

### Cover mechanics — `MaplePoolManager.sol:344-361, 520-539`
- `depositCover(amount)` — anyone can top up; `withdrawCover(amount, recipient)` — **onlyPoolDelegate**, and reverts if balance would fall below `globals.minCoverAmount(pool)` (`"PM:WC:BELOW_MIN"`).
- `_handleCover(losses_, platformFees_)` on default: `availableCover = balance * maxCoverLiquidationPercent / 100`; pays platform fees first (to treasury), then covers pool losses, emits `CoverLiquidated`. Loss waterfall: **collateral → delegate cover → senior LPs**.

### Early default — `MaplePoolManager.sol:269-288`
```solidity
function triggerDefault(address loan_, address liquidatorFactory_)
    external override whenNotPaused nonReentrant onlyPoolDelegateOrProtocolAdmins
{
    (bool liquidationComplete_, uint256 losses_, uint256 platformFees_) =
        ILoanManagerLike(_getLoanManager(loan_)).triggerDefault(loan_, liquidatorFactory_);
    if (!liquidationComplete_) { emit CollateralLiquidationTriggered(loan_); return; }
    _handleCover(losses_, platformFees_);
    emit CollateralLiquidationFinished(loan_, losses_);
}
```
Delegate or protocol admin can force-default a loan, liquidate collateral via a registered liquidator factory, and immediately apply cover. (Trail of Bits noted `impairLoan` lacked a pause guard — the *marking* of impairment vs the *triggering* of default are separate functions; copy the split.)

### Verdict
**Copy:** (1) `deployPool`'s shape — delegate-gated deploy + cover funded atomically at creation + `completeConfiguration` lock; (2) first-loss cover as a plain escrow (`MaplePoolDelegateCover` is 34 lines — just `moveFunds`, only callable by the manager) with a protocol minimum (`minCoverAmount`) enforced on withdrawal; (3) `_handleCover`'s fee-then-loss ordering; (4) ERC-4626 `maxDeposit`-based permissioning as an alternative to transfer hooks. **Skip:** the proxy-everything upgradeability and the strategy/withdrawal-manager machinery — overkill for fixed-tenor cargo notes. Note: Maple has no junior/senior *token* tranches in V2 — "junior" is the delegate's cover escrow, LPs are all senior. Our senior/junior note tokens are closer to Centrifuge share classes.

---

## 4. Goldfinch — UID soulbound KYC, Senior Pool auto-allocation, backer NFTs

### UID — `packages/protocol/contracts/protocol/core/UniqueIdentity.sol`
- ERC-1155 where `_beforeTokenTransfer` reverts unless mint or burn (`"Only mint or burn transfers are allowed"`) — soulbound by construction. All transfer/approve functions are pure-revert stubs (`ERC721NonTransferable.sol`-style).
- Mint requires an off-chain KYC signer: `mint(id, expiresAt, signature)` with `onlySigner` modifier — `keccak256(abi.encodePacked(account, id, expiresAt, address(this), nonces[account], block.chainid))`, `toEthSignedMessageHash`, recover must have `SIGNER_ROLE`; `incrementNonce` prevents replay (better than Ondo's registry here).
- `id` = UID type (KYC tier); `supportedUIDTypes` allowlist; `MINT_COST_PER_TOKEN` anti-spam fee; `burn` lets users rotate keys.

### Go-list gating — `Go.sol:164-178`
```solidity
function goSeniorPool(address account) public view override returns (bool) {
    if (account == config.stakingRewardsAddress()) return true;
    return goOnlyIdTypes(account, getSeniorPoolIdTypes());
}
```
`SeniorPool.deposit` (`SeniorPool.sol:152`): `require(config.getGo().goSeniorPool(msg.sender), "NA")` — **one UID mint gates all pools**, no per-pool KYC. This is the cheapest UX pattern: identity once, use everywhere.

### Senior auto-allocation — `SeniorPool.invest` (`SeniorPool.sol:659-684`)
```solidity
function invest(ITranchedPool pool) external override whenNotPaused nonReentrant returns (uint256) {
    require(_isValidPool(pool), "Pool must be valid");
    ISeniorPoolStrategy strategy = config.getSeniorPoolStrategy();
    uint256 amount = strategy.invest(this, pool);   // <-- leverage model lives in the strategy contract
    ...
    uint256 poolToken = pool.deposit(seniorTrancheId, amount);
}
```
The leverage model is a separate **strategy contract** (`FixedLeverageRatioStrategy`) — senior capital auto-deploys into each borrower pool's senior tranche in proportion to backer junior capital. Clean separation: allocation policy is swappable without touching the pool.

### Junior positions — backer ERC-721s
Backers get `PoolTokens` (ERC-721) for junior positions per borrower pool; senior LPs get FIDU (ERC-20). Interest split in `TranchingLogic.applyToAllSlices`: senior tranches paid first (interest + principal), then `reserveFeePercent` to protocol, then junior gets remainder with `juniorFeePercent` — the 70/20/10 economics are parameters (`reserveFeePercent`, `juniorFeePercent`), not hardcoded.

### Verdict
**Copy:** (1) the UID pattern — soulbound ERC-1155 with signer-based mint + nonce — as the LP identity primitive: one KYC, valid across all cargo deals, cheaper UX than per-deal whitelists; (2) the swappable strategy contract for allocation policy; (3) interest-split-as-parameters. **Don't copy:** the auditor-vote underwriting (failed in practice — Tugende/Lend East); the ERC-721 backer positions add complexity vs a fungible junior ERC-20. For us: UID-style identity + ERC-20 junior notes + Centrifuge-style hooks beats Goldfinch's NFT approach.

---

## 5. ERC-3643 T-REX — compliance-in-the-token

### Transfer enforcement — `contracts/token/Token.sol:417-430` (`transfer`), `:220-240` (`transferFrom`)
```solidity
function transfer(address _to, uint256 _amount) public override whenNotPaused returns (bool) {
    require(!_frozen[_to] && !_frozen[msg.sender], "wallet is frozen");
    require(_amount <= balanceOf(msg.sender) - (_frozenTokens[msg.sender]), "Insufficient Balance");
    if (_tokenIdentityRegistry.isVerified(_to) && _tokenCompliance.canTransfer(msg.sender, _to, _amount)) {
        _transfer(msg.sender, _to, _amount);
        _tokenCompliance.transferred(msg.sender, _to, _amount);
        return true;
    }
    revert("Transfer not possible");
}
```
Enforcement is in the **public** `transfer`/`transferFrom`, NOT in internal `_transfer` — so `forcedTransfer` (agent-only) bypasses compliance deliberately. Two checks per transfer: identity (`isVerified(to)`) × compliance (`canTransfer(from, to, amount)`), then a post-hook `transferred(...)` for stateful modules.

### Identity — `contracts/registry/implementation/IdentityRegistry.sol:173-230` (`isVerified`)
```solidity
function isVerified(address _userAddress) external view override returns (bool) {
    if (address(identity(_userAddress)) == address(0)) { return false; }
    uint256[] memory requiredClaimTopics = _tokenTopicsRegistry.getClaimTopics();
    if (requiredClaimTopics.length == 0) { return true; }
    // for each required claim topic: find a claim on the user's ONCHAINID issued by a
    // trusted issuer for that topic, then try IClaimIssuer(issuer).isClaimValid(identity, topic, sig, data)
    ...
    return true;
}
```
Identity = ONCHAINID (ERC-734/735 key-value identity contract per user) holding **claims** (e.g. topic `KYC_APPROVED`) signed by **trusted issuers**. Verification = for each required topic, at least one trusted issuer's claim validates on-chain via `isClaimValid`. This is the heavyweight version of Goldfinch UID: portable, multi-issuer identity.

### Compliance modules — `contracts/compliance/modular/ModularCompliance.sol:245-253`
```solidity
function canTransfer(address _from, address _to, uint256 _value) external view override returns (bool) {
    for (uint256 i = 0; i < _modules.length; i++) {
        if (!IModule(_modules[i]).moduleCheck(_from, _to, _value, address(this))) return false;
    }
    return true;
}
```
AND over bound modules (CountryAllow/Restrict, MaxBalance, SupplyLimit, TimeExchangeLimits, ConditionalTransfer...). `transferred()` calls `moduleTransferAction` on each (stateful: daily limits etc.). Modules are upgradeable proxies, bound/unbound by owner.

### Factory — `contracts/factory/TREXFactory.sol:103-163` (`deployTREXSuite`)
One call deploys the full suite with CREATE2-ish salt: TrustedIssuersRegistry, ClaimTopicsRegistry, ModularCompliance, IdentityRegistryStorage (or reuse a shared one via `_tokenDetails.irs`), IdentityRegistry, Token proxy; then wires: claim topics added, trusted issuers registered, `irs.bindIdentityRegistry`, **token added as agent on the IR** (`AgentRole(address(ir)).addAgent(address(token))`), IR agents and token agents granted, compliance modules bound. Caps: ≤5 claim issuers, ≤5 claim topics, ≤5 agents each, ≤30 module actions.

### Agent roles
- **Token agents** (`onlyAgent` on Token): mint, burn, forcedTransfer, freeze/unfreeze, pause, recoveryAddress (lost-wallet recovery via ONCHAINID key check — nice).
- **IR agents**: `registerIdentity` / `deleteIdentity`.
- **Owner**: set registries, compliance, name/symbol.

### Verdict
**Copy if** the notes must be regulated securities with portable identity and per-investor rules (geo caps, holding limits, lockups) — the claim-topic + trusted-issuer model is the most expressive. **Overkill for us now:** full ONCHAINID per user + claim validation on every transfer is the most gas-expensive option here, and the 8-contract suite is heavy. Pragmatic path: Ondo-style registry (cheap boolean check) for LP gating + Centrifuge-style hooks for tranche transfer rules, and keep T-REX's `forcedTransfer`/`recoveryAddress`/`freezePartialTokens` API shape in mind for the compliance roadmap.

---

## Direct answers to the three specific questions

### Q1: How does Centrifuge's factory wire up a new pool end-to-end?
`Hub.createPool(poolId, admin, currency)` (Hub.sol:95) only registers the pool in the singleton `HubRegistry`. Per **share class** (tranche): `Hub.addShareClass` → `ShareTokenRegistrar.newToken` → `new ShareToken{salt}(decimals)` — one token per tranche, hook attached after. Per **(pool × share class × asset × chain)**: `EscrowFactory` + `AsyncVaultFactory.newVault` deploy escrow and vault. Singletons forever: Hub, registries, managers, factories, the four hook contracts. Manager/admin roles are granted per pool (`updateHubManager`, `UpdateHookManager` messages).

### Q2: ERC-7540 deposit→order→claim — who calls what, where does the manager hook in?
1. Investor → `AsyncVault.requestDeposit(assets, controller, owner)`: assets move to the manager's global escrow immediately; a pending request is recorded; cross-chain `DepositRequest` goes to the Hub.
2. Vault (as authorized caller) → `AsyncRequestManager.requestDeposit`: records `pendingDepositRequest`, checks the transfer hook (`_canTransfer`), reserves escrow.
3. **Fund manager** → Hub → envoy → spoke `BatchRequestManager.fromHub(ManagerAction.ApproveDeposits…)` → `_approveDeposits`: epoch-sequenced approval with a price; sends `ApprovedDeposits` callback.
4. `AsyncRequestManager.fulfillDepositRequest`: sets per-user `maxMint` + `depositPrice`.
5. Investor → `AsyncVault.deposit(...)`: claims shares. Redemptions mirror this and are *always* async; the manager can also `ForceCancelDepositRequest`.

### Q3: T-REX vs Ondo-registry — gas per transfer, flexibility per investor
- **Gas:** Ondo wins by a mile. Per transfer: 3× `getKYCStatus` = mapping read + Chainalysis `isSanctioned` staticcall each — roughly 2 cold/warm SLOADs + 1 external call per address. T-REX: `isVerified(to)` iterates required claim topics × trusted issuers, each doing an ONCHAINID `getClaim` + external `isClaimValid` call, PLUS `canTransfer` looping over N compliance modules each an external call. T-REX is 5-20× the gas depending on module count.
- **Flexibility:** T-REX wins. Ondo gives one bit per group (KYC'd or not). T-REX gives per-investor *claims* (KYC tier, accreditation, country, expiry) from multiple trusted issuers + composable compliance modules (geo, caps, velocity, lockups). If per-investor rules ever need more than "verified yes/no," T-REX's model is the upgrade path — but start with the Ondo shape.

---

## Recommended pattern stack for our marketplace

1. **Identity:** Goldfinch-style soulbound UID (signer-minted, nonce'd, one KYC for all deals) over T-REX ONCHAINID (too heavy) — upgrade path to claim topics later.
2. **LP gating:** Ondo-style singleton registry, `getKYCStatus(group, account)` checked in `_beforeTokenTransfer` of the note tokens; separate groups for senior vs junior.
3. **Tranche transfer rules:** Centrifuge-style pluggable hook per note token (FullRestrictions for senior, lighter profile for junior) rather than Maple's `maxDeposit==0` (which only gates mints, not secondary transfers).
4. **Issuer side:** Maple `deployPool` shape — registered-issuer-only deploy, first-loss cover pulled atomically at cargo creation, `completeConfiguration` lock. Our `CargoFactory` already mirrors this; add the cover escrow + minimum.
5. **Settlement flow:** Centrifuge ERC-7540 request→manager-approve→claim with assets escrowed at request time; manager approval collapses to a direct operator call (no cross-chain messaging).
6. **Seniority:** no on-chain solver exists in any surveyed protocol's V-current code — it's manager discretion + NAV accounting everywhere (Centrifuge), or delegate-cover-first-loss (Maple), or parameter-split interest (Goldfinch). Implement the waterfall in the redemption/settlement contract explicitly since ours is fixed-tenor, not open-ended.
