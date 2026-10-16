// Shared EIP-712 + ABI definitions for the CargoCredit approval relayer.
// The typed data built here must EXACTLY match what IssuerRegistry and
// LPRegistry verify on-chain:
//
//   IssuerRegistry: EIP712("CargoCredit","1"),
//     ApproveIssuer(address issuer,string name,string jurisdiction,uint256 nonce,uint256 deadline)
//   LPRegistry: EIP712("CargoCredit","1"),
//     ApproveLP(address lp,uint8 tier,string jurisdiction,uint256 nonce,uint256 deadline)

export const ISSUER_ABI = [
  { name: 'approveIssuerViaSignature', type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'issuer', type: 'address' }, { name: 'name', type: 'string' }, { name: 'jurisdiction', type: 'string' },
             { name: 'nonce', type: 'uint256' }, { name: 'deadline', type: 'uint256' }, { name: 'signature', type: 'bytes' }], outputs: [] },
  { name: 'nonces', type: 'function', stateMutability: 'view', inputs: [{ name: 'approver', type: 'address' }], outputs: [{ type: 'uint256' }] },
  { name: 'isIssuer', type: 'function', stateMutability: 'view', inputs: [{ name: 'issuer', type: 'address' }], outputs: [{ type: 'bool' }] },
]

export const LP_ABI = [
  { name: 'approveLPViaSignature', type: 'function', stateMutability: 'nonpayable',
    inputs: [{ name: 'lp', type: 'address' }, { name: 'tier', type: 'uint8' }, { name: 'jurisdiction', type: 'string' },
             { name: 'nonce', type: 'uint256' }, { name: 'deadline', type: 'uint256' }, { name: 'signature', type: 'bytes' }], outputs: [] },
  { name: 'nonces', type: 'function', stateMutability: 'view', inputs: [{ name: 'approver', type: 'address' }], outputs: [{ type: 'uint256' }] },
  { name: 'isLP', type: 'function', stateMutability: 'view', inputs: [{ name: 'lp', type: 'address' }], outputs: [{ type: 'bool' }] },
]

export const TIER = { individual: 1, institution: 2 } // LPRegistry.Tier: ACCREDITED=1, INSTITUTION=2

const DOMAIN = (chainId, verifyingContract) => ({ name: 'CargoCredit', version: '1', chainId, verifyingContract })

/**
 * Build the exact EIP-712 typed data the registry will verify.
 * Pass nonce=null to get the shape without hitting the chain (the signer
 * fills nonce + deadline at signing time).
 */
export function typedDataFor(c, { chainId, issuerRegistry, lpRegistry, nonce = null, deadline = null }) {
  const isIssuer = c.kind === 'issuer'
  const verifyingContract = isIssuer ? issuerRegistry : lpRegistry
  if (isIssuer) {
    return {
      domain: DOMAIN(chainId, verifyingContract),
      types: { ApproveIssuer: [
        { name: 'issuer', type: 'address' }, { name: 'name', type: 'string' },
        { name: 'jurisdiction', type: 'string' }, { name: 'nonce', type: 'uint256' },
        { name: 'deadline', type: 'uint256' } ] },
      primaryType: 'ApproveIssuer',
      message: { issuer: c.wallet, name: c.company || c.contact, jurisdiction: c.jurisdiction, nonce, deadline },
    }
  }
  return {
    domain: DOMAIN(chainId, verifyingContract),
    types: { ApproveLP: [
      { name: 'lp', type: 'address' }, { name: 'tier', type: 'uint8' },
      { name: 'jurisdiction', type: 'string' }, { name: 'nonce', type: 'uint256' },
      { name: 'deadline', type: 'uint256' } ] },
    primaryType: 'ApproveLP',
    message: { lp: c.wallet, tier: TIER[c.tier], jurisdiction: c.jurisdiction, nonce, deadline },
  }
}
