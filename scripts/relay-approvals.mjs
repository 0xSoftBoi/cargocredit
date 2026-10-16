#!/usr/bin/env node
// Relays reviewer-approved waitlist cases on-chain.
//
// Reads SQLite for applications with status='approved' (and no tx_hash yet),
// builds the exact EIP-712 typed data IssuerRegistry / LPRegistry expect
// (see relay-lib.mjs), signs as the approver, and submits
// approveIssuerViaSignature / approveLPViaSignature. Marks each row 'relayed'
// with the tx hash.
//
// KEY CUSTODY (founder decision 2026-10-16): the approver is the founder's
// hardware-wallet EOA. This script RUNS LOCALLY on his machine — never on the
// web server. Two signing modes:
//   1. APPROVER_KEY env (raw private key): direct signing. Dev/testnet only,
//      or a dedicated hot backup key. NEVER the hardware wallet seed.
//   2. --external-sign: the script prints the exact EIP-712 typed data per
//      case; sign it on the hardware wallet / wallet app, save signatures to
//      a JSON file {<applicationId>: {signature, nonce, deadline}}, and re-run
//      with --signatures <file> to submit. The key stays cold.
//
// Why an EOA, not a multisig: the registries recover the signer with
// ECDSA.recover, which only works for EOAs. A multisig approver would need an
// EIP-1271 contract change. Liveness is recoverable: DEFAULT_ADMIN can grant
// APPROVER_ROLE to a new key; revoking a compromised approver kills its
// un-submitted signatures (nonce is per-signer, role checked at submission).
//
// Env: RPC_URL, ISSUER_REGISTRY, LP_REGISTRY, APPROVER_KEY (mode 1),
//       SUBMITTER_KEY (mode 2, any funded EOA — pays gas only),
//       WAITLIST_DB (default data/waitlist.sqlite), CHAIN_ID (default: from RPC)
import { DatabaseSync } from 'node:sqlite'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { createPublicClient, createWalletClient, http, encodeFunctionData } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { ISSUER_ABI, LP_ABI, TIER, typedDataFor } from './relay-lib.mjs'

const RPC_URL = process.env.RPC_URL
const ISSUER_REGISTRY = process.env.ISSUER_REGISTRY
const LP_REGISTRY = process.env.LP_REGISTRY
if (!RPC_URL || !ISSUER_REGISTRY || !LP_REGISTRY) {
  console.error('missing env: RPC_URL, ISSUER_REGISTRY, LP_REGISTRY are required')
  process.exit(1)
}

const args = process.argv.slice(2)
const externalSign = args.includes('--external-sign')
const sigFileIdx = args.indexOf('--signatures')
const sigFile = sigFileIdx >= 0 ? args[sigFileIdx + 1] : null
if (externalSign && sigFile) {
  console.error('use either --external-sign (print typed data) or --signatures <file> (submit), not both')
  process.exit(1)
}
const externalSigs = sigFile ? JSON.parse(readFileSync(sigFile, 'utf8')) : null

const db = new DatabaseSync(resolve(process.env.WAITLIST_DB ?? 'data/waitlist.sqlite'))
const publicClient = createPublicClient({ transport: http(RPC_URL) })
// --external-sign only prints typed data; it must not need an RPC connection.
const chainId = externalSign
  ? Number(process.env.CHAIN_ID ?? (() => { throw new Error('CHAIN_ID required with --external-sign') })())
  : process.env.CHAIN_ID ? Number(process.env.CHAIN_ID) : await publicClient.getChainId()
const chain = {
  id: chainId, name: 'cargocredit-relay', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: { default: { http: [RPC_URL] } },
}
const registries = { issuerRegistry: ISSUER_REGISTRY, lpRegistry: LP_REGISTRY }

let approver = null
let signerClient = null
if (!externalSign && !externalSigs) {
  const key = process.env.APPROVER_KEY
  if (!key) {
    console.error('set APPROVER_KEY, or use --external-sign / --signatures for the hardware-wallet flow')
    process.exit(1)
  }
  console.error('RUN THIS LOCALLY ONLY — never put the approver key on the web server.')
  const account = privateKeyToAccount(key.startsWith('0x') ? key : '0x' + key)
  approver = account.address
  signerClient = createWalletClient({ account, chain, transport: http(RPC_URL) })
  console.log(`approver: ${approver} (chain ${chainId})`)
}

// --signatures mode still needs a funded EOA to submit the tx (anyone can
// submit; the approval itself is the approver's signature). A throwaway gas
// key is fine — it confers no approval power.
let submitterClient = signerClient
if (externalSigs && !submitterClient) {
  const skey = process.env.SUBMITTER_KEY
  if (!skey) { console.error('set SUBMITTER_KEY (any funded EOA) to submit with --signatures'); process.exit(1) }
  const saccount = privateKeyToAccount(skey.startsWith('0x') ? skey : '0x' + skey)
  submitterClient = createWalletClient({ account: saccount, chain, transport: http(RPC_URL) })
  console.log(`submitter: ${saccount.address} (chain ${chainId})`)
}

const cases = db.prepare(
  `SELECT * FROM applications WHERE status = 'approved' AND tx_hash IS NULL ORDER BY created_at`
).all()
if (cases.length === 0) { console.log('nothing to relay'); process.exit(0) }

if (externalSign) {
  // Print the typed-data shape for offline/hardware-wallet signing. The
  // signer fills nonce (from the registry's nonces(approver)) and deadline
  // at signing time — null here on purpose.
  const out = {}
  for (const c of cases) out[c.id] = typedDataFor(c, { chainId, ...registries })
  console.log(JSON.stringify(out, null, 2))
  console.error('\nSign each message with the approver EOA (fill nonce + deadline first),')
  console.error('save as { "<applicationId>": { "signature": "0x...", "nonce": "N", "deadline": "D" } },')
  console.error('then re-run with --signatures <file>.')
  process.exit(0)
}

function markRelayed(id, txHash) {
  db.prepare(`UPDATE applications SET status = 'relayed', tx_hash = ?, updated_at = ? WHERE id = ?`)
    .run(txHash, new Date().toISOString(), id)
}

let relayed = 0
for (const c of cases) {
  const isIssuer = c.kind === 'issuer'
  const registry = isIssuer ? ISSUER_REGISTRY : LP_REGISTRY
  const abi = isIssuer ? ISSUER_ABI : LP_ABI
  try {
    if (!c.wallet) { console.log(`skip ${c.id}: no wallet`); continue }
    // Defensive: already registered on-chain (e.g. decided twice)?
    const already = await publicClient.readContract({
      address: registry, abi, functionName: isIssuer ? 'isIssuer' : 'isLP', args: [c.wallet],
    })
    if (already) { markRelayed(c.id, 'already-registered'); console.log(`skip ${c.id}: already registered`); continue }

    let signature, nonce, deadline
    if (externalSigs) {
      const s = externalSigs[c.id]
      if (!s?.signature || s.nonce == null || s.deadline == null) { console.log(`skip ${c.id}: incomplete signature in file`); continue }
      signature = s.signature; nonce = BigInt(s.nonce); deadline = BigInt(s.deadline)
    } else {
      nonce = await publicClient.readContract({ address: registry, abi, functionName: 'nonces', args: [approver] })
      deadline = BigInt(Math.floor(Date.now() / 1000) + 3600)
      const td = typedDataFor(c, { chainId, ...registries, nonce, deadline })
      signature = await signerClient.signTypedData({
        domain: td.domain, types: td.types, primaryType: td.primaryType, message: td.message,
      })
    }

    const data = encodeFunctionData({
      abi,
      functionName: isIssuer ? 'approveIssuerViaSignature' : 'approveLPViaSignature',
      args: isIssuer
        ? [c.wallet, c.company || c.contact, c.jurisdiction, nonce, deadline, signature]
        : [c.wallet, TIER[c.tier], c.jurisdiction, nonce, deadline, signature],
    })
    const hash = await submitterClient.sendTransaction({ to: registry, data })
    console.log(`submitted ${c.id}: ${hash} — waiting for receipt…`)
    const receipt = await publicClient.waitForTransactionReceipt({ hash })
    if (receipt.status !== 'success') throw new Error(`tx reverted: ${hash}`)
    markRelayed(c.id, hash)
    relayed++
    console.log(`relayed ${c.id}: ${hash}`)
  } catch (err) {
    console.error(`FAILED ${c.id}: ${err.message} — left as approved for retry`)
  }
}
console.log(`done: ${relayed}/${cases.length} relayed`)
