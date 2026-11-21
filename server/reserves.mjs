// Proof-of-reserves feed: GET /api/reserves.
//
// Reads every cargo the factory has created and, for each, the USDT its controller holds, what it has advanced,
// the issuer's first-loss cover, the face value of notes outstanding, and whether its lien is live and held by that
// controller. Same reads the /reserves page makes in the browser, served as one JSON document for machines
// (risk systems, accounting, oracles). Cached for 60 s so the feed cannot be used to hammer the RPC.
//
// Env: FACTORY_ADDRESS (or VITE_FACTORY_ADDRESS), RPC_URL (or VITE_RPC_URL).

const CACHE_MS = 60_000
let cache = null // { at, body }
let inflight = null

const fn = (name, outputs, inputs = []) => ({ type: 'function', name, stateMutability: 'view', inputs, outputs })
const ABI = {
  factory: [
    fn('dealCount', [{ type: 'uint256' }]),
    fn('listDeals', [{ type: 'tuple[]', components: [{ name: 'controller', type: 'address' }, { name: 'issuer', type: 'address' }, { name: 'cargo', type: 'bytes32' }, { name: 'createdAt', type: 'uint64' }] }], [{ type: 'uint256' }, { type: 'uint256' }]),
  ],
  controller: [
    fn('usdt', [{ type: 'address' }]), fn('seniorNote', [{ type: 'address' }]), fn('juniorNote', [{ type: 'address' }]),
    fn('drawn', [{ type: 'uint256' }]), fn('firstLossCover', [{ type: 'uint256' }]), fn('settled', [{ type: 'bool' }]),
    fn('lienRegistry', [{ type: 'address' }]), fn('couponRateBps', [{ type: 'uint256' }]),
  ],
  note: [fn('totalSupply', [{ type: 'uint256' }]), fn('faceValue', [{ type: 'uint256' }])],
  erc20: [fn('balanceOf', [{ type: 'uint256' }], [{ type: 'address' }])],
  lien: [fn('lienHolder', [{ type: 'address' }], [{ type: 'bytes32' }])],
}

const ZERO = '0x0000000000000000000000000000000000000000'
const usd = (v) => (Number(v) / 1e6).toFixed(2)

async function compute() {
  const factory = (process.env.FACTORY_ADDRESS || process.env.VITE_FACTORY_ADDRESS || '').trim()
  const asOf = new Date().toISOString()
  if (!/^0x[0-9a-fA-F]{40}$/.test(factory)) {
    return { kind: 'cargocredit.reserves', version: 1, as_of: asOf, configured: false, note: 'No CargoFactory configured: no cargo notes have been deployed.', totals: null, cargoes: [] }
  }
  const { createPublicClient, http } = await import('viem')
  const { mainnet } = await import('viem/chains')
  const client = createPublicClient({ chain: mainnet, transport: http(process.env.RPC_URL || process.env.VITE_RPC_URL || 'https://eth.llamarpc.com') })
  const read = (address, abi, functionName, args) => client.readContract({ address, abi, functionName, args })
  const block = await client.getBlockNumber()
  const count = await read(factory, ABI.factory, 'dealCount')
  const deals = count === 0n ? [] : await read(factory, ABI.factory, 'listDeals', [0n, count > 200n ? 200n : count])
  const cargoes = await Promise.all(deals.map(async (d) => {
    const c = d.controller
    const [usdt, sr, jr, drawn, cover, settled, reg, coupon] = await Promise.all(
      ['usdt', 'seniorNote', 'juniorNote', 'drawn', 'firstLossCover', 'settled', 'lienRegistry', 'couponRateBps'].map((f) => read(c, ABI.controller, f)))
    const outOf = async (n) => n === ZERO ? 0n : (await read(n, ABI.note, 'totalSupply')) * (await read(n, ABI.note, 'faceValue'))
    const [held, srOut, jrOut, holder] = await Promise.all([read(usdt, ABI.erc20, 'balanceOf', [c]), outOf(sr), outOf(jr), read(reg, ABI.lien, 'lienHolder', [d.cargo])])
    const outstanding = srOut + jrOut
    return {
      controller: c, issuer: d.issuer, cargo: d.cargo, created_at: new Date(Number(d.createdAt) * 1000).toISOString(),
      usdt_held: usd(held), usdt_advanced: usd(drawn), first_loss_cover: usd(cover),
      senior_outstanding: usd(srOut), junior_outstanding: usd(jrOut), notes_outstanding: usd(outstanding),
      coverage_pct: outstanding ? Number(((held + drawn) * 10000n) / outstanding) / 100 : null,
      senior_coupon_bps: Number(coupon), lien_live: holder.toLowerCase() === c.toLowerCase(), settled,
    }
  }))
  const sum = (k) => cargoes.reduce((s, r) => s + Number(r[k]), 0)
  const out = sum('notes_outstanding')
  return {
    kind: 'cargocredit.reserves', version: 1, as_of: asOf, configured: true, chain_id: 1, block: Number(block), factory,
    totals: {
      cargoes: cargoes.length, usdt_held: sum('usdt_held').toFixed(2), usdt_advanced: sum('usdt_advanced').toFixed(2),
      first_loss_cover: sum('first_loss_cover').toFixed(2), notes_outstanding: out.toFixed(2),
      coverage_pct: out ? Number((((sum('usdt_held') + sum('usdt_advanced')) / out) * 100).toFixed(2)) : null,
      liens_live: cargoes.filter((r) => r.lien_live).length,
    },
    cargoes,
    method: 'coverage = (usdt_held + usdt_advanced) / notes_outstanding; advanced USDT is backed by attested cargo, not cash. All amounts in USDT.',
  }
}

export async function handleReserves(_req, res, json) {
  if (cache && Date.now() - cache.at < CACHE_MS) return json(res, 200, cache.body, { 'cache-control': 'public, max-age=60', 'x-cache': 'hit' })
  try {
    inflight ??= compute().finally(() => { inflight = null })
    const body = await inflight
    cache = { at: Date.now(), body }
    return json(res, 200, body, { 'cache-control': 'public, max-age=60', 'x-cache': 'miss' })
  } catch (err) {
    console.error(`reserves: ${err.message}`)
    if (cache) return json(res, 200, { ...cache.body, stale: true }, { 'cache-control': 'no-cache' })
    return json(res, 502, { error: 'chain read failed' })
  }
}
