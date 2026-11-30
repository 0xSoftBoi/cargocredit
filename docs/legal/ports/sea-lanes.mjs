// Compose the law of any sea lane from ports.json, and write the lane matrix to sea-lanes.json.
//
//   node docs/legal/ports/sea-lanes.mjs            writes sea-lanes.json beside ports.json
//   import { composeLane } from './sea-lanes.mjs'  composes one lane on demand
//
// No dependencies. Distances are great-circle sums over the schematic network in ports.json
// (sea_network); where NGA Pub. 151 lists the pair, its figure is reported as official_nm.
// Every legal statement comes from a state's sea_profile, whose sources are quoted in
// ../evidence/pilot-1-source-quotes.md, Parts F and G.

const NM = 3440.065;
const rad = (x) => (x * Math.PI) / 180;
export function nmBetween(a, b) {
  const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * NM * Math.asin(Math.sqrt(h));
}

export function portPos(p) {
  if (p.unlocode && p.unlocode.lat != null) return { lat: p.unlocode.lat, lon: p.unlocode.lon };
  if (p.approx) return { lat: p.approx.lat, lon: p.approx.lon };
  return null;
}

function shortest(net, from, to) {
  const adj = {};
  for (const [a, b] of net.edges) { (adj[a] ||= []).push(b); (adj[b] ||= []).push(a); }
  const dist = { [from]: 0 }, prev = {}, done = new Set();
  while (true) {
    let u = null, best = Infinity;
    for (const k in dist) if (!done.has(k) && dist[k] < best) { best = dist[k]; u = k; }
    if (u === null) return null;
    if (u === to) break;
    done.add(u);
    for (const v of adj[u] || []) {
      const alt = dist[u] + nmBetween(net.nodes[u], net.nodes[v]);
      if (alt < (dist[v] ?? Infinity)) { dist[v] = alt; prev[v] = u; }
    }
  }
  const path = [to];
  while (path[0] !== from) path.unshift(prev[path[0]]);
  return path;
}

const EBL_TEXT = {
  recognised: 'recognised by statute',
  registry_only: 'recognised only through a government-designated registry',
  enacted_not_in_force: 'enacted by the legislature, not yet promulgated or in force',
  bill_pending: 'a bill, not yet in force',
  rules_extend: 'the carriage Rules extend to electronic documents, but no statute gives them title effect',
  general_only: 'general electronic-document equivalence only; no rule on control or transfer',
  unique_message: 'rights in goods may pass by a unique data message (e-commerce Model Law Art. 17 approach); no control register',
  no_statute: 'no statute on control of an electronic document of title',
  not_researched: 'not researched',
};

export function composeLane(reg, fromKey, toKey) {
  const o = reg.ports[fromKey], d = reg.ports[toKey];
  if (!o || !d) throw new Error(`unknown port ${!o ? fromKey : toKey}`);
  const oc = o.country.slice(0, 2), dc = d.country.slice(0, 2);
  const op = reg.countries[oc].sea_profile, dp = reg.countries[dc].sea_profile;
  const net = reg.sea_network;
  const path = o.sea_gate === d.sea_gate ? [o.sea_gate] : shortest(net, o.sea_gate, d.sea_gate);
  const pts = [portPos(o), ...path.map((n) => net.nodes[n]), portPos(d)];
  let nm = 0; for (let i = 1; i < pts.length; i++) nm += nmBetween(pts[i - 1], pts[i]);
  nm = Math.round(nm);
  const days = Math.round((nm / net.speed_knots / 24) * 10) / 10;
  const chk = ((net.distance_checks || {}).pairs || []).find((c) => (c.a === fromKey && c.b === toKey) || (c.a === toKey && c.b === fromKey));
  const official = chk ? { nm: chk.nm, as_printed: chk.as_printed, page: chk.page, note: chk.note || '' } : null;

  const regimes = [], flags = [];
  const domestic = oc === 'CN' && dc === 'CN';
  if (domestic) {
    const dom = op.domestic;
    regimes.push({ key: 'CN-domestic', text: `Domestic carriage between Chinese ports: Chapter IV of the Chinese Maritime Code applies (Art. 43). ${dom.cabotage}. ${dom.defences}. ${dom.delay}.` });
    flags.push({ level: 'note', text: 'Cabotage: the carrying ship must fly the Chinese flag unless the Ministry approves a foreign one (Art. 5).' });
  } else if (oc === 'CN' || dc === 'CN') {
    regimes.push({ key: 'CN-295', text: 'Chapter IV of the Chinese Maritime Code applies mandatorily because a Chinese port is the port of loading or discharge (Art. 295).' });
  }
  if (oc === 'HK') regimes.push({ key: 'HK-462', text: 'Shipment from Hong Kong: the Hague-Visby Rules with SDR limits apply by statute where a bill of lading or similar document is contemplated (Cap. 462 s. 3).' });
  if (oc === 'SG') regimes.push({ key: 'SG-1972', text: 'Shipment from Singapore: the Hague-Visby Rules apply by statute, with the package limit expressed in francs (Carriage of Goods by Sea Act 1972 s. 3).' });
  if ((oc === 'JP' || dc === 'JP') && oc !== dc) regimes.push({ key: 'JP-1', text: "Carriage to or from Japan is within the scope of Japan's International Carriage of Goods by Sea Act (Art. 1)." });
  if ((oc === 'TW' || dc === 'TW') && oc !== dc) regimes.push({ key: 'TW-77', text: "Taiwan's Maritime Act applies where it protects a Taiwanese consignee or shipper better than the law the conflicts statute picks (Art. 77)." });
  for (const [cc, pr, end] of [[oc, op, 'loading'], [dc, dp, 'discharge']]) {
    if (['KR', 'VN', 'MY', 'ID', 'PH', 'TH'].includes(cc) && !regimes.some((r) => r.key === cc)) regimes.push({ key: cc, text: `${reg.countries[cc].name} at the port of ${end}: ${pr.regime}. ${pr.applies_when}.` });
  }

  const caps = [], bars = [];
  const ends = domestic ? [[oc, op]] : [[oc, op], [dc, dp]];
  for (const [cc, pr] of ends) {
    const l = pr.limit;
    caps.push(l.text ? `${reg.countries[cc].name}: ${l.text}` : `${reg.countries[cc].name}: ${l.per_package} per package or ${l.per_kg} per kg (${l.unit}, ${l.article})`);
    bars.push(`${reg.countries[cc].name}: ${pr.time_bar.years == null ? 'not read' : pr.time_bar.years + ' year'} (${pr.time_bar.article})`);
  }

  const ebl = { at_loading: `${reg.countries[oc].name}: ${EBL_TEXT[op.ebl.status]}`, at_discharge: `${reg.countries[dc].name}: ${EBL_TEXT[dp.ebl.status]}` };
  const okL = op.ebl.status === 'recognised', okD = dp.ebl.status === 'recognised';
  ebl.verdict = okL && okD ? 'An electronic bill works as title at both ends.' : okL ? `Title can move electronically at loading; delivery at ${d.name.split(' (')[0]} is uncertain against an electronic bill (${EBL_TEXT[dp.ebl.status]}).` : `An electronic bill is uncertain at loading (${EBL_TEXT[op.ebl.status]}).`;
  if (!okD && !domestic) flags.push({ level: 'crit', text: `Electronic bill at discharge: ${EBL_TEXT[dp.ebl.status]}. Agree delivery with the carrier, or switch to paper for discharge.` });

  if (oc === 'CN' && o.province) {
    const ok = reg.countries.CN.mongolia_transit.designated_provinces.includes(o.province);
    if (!ok) flags.push({ level: 'note', text: `For Mongolian transit cargo, ${o.name.split(' (')[0]} (${o.province}) is outside the ports the 2014 China–Mongolia agreement designates (Liaoning, Hebei, Tianjin); it is usable only under Art. 2(1)(3).` });
  }
  if (fromKey === 'LIANYUNGANG' && reg.countries.CN.kazakhstan_transit) flags.push({ level: 'note', text: 'Kazakh transit cargo uses Lianyungang under the China–Kazakhstan agreement of 11 Sep 1995: both states\' laws apply (Art. 2) and Chinese ships are to carry half of it (Art. 5).' });
  if (dc === 'ID' || oc === 'ID') flags.push({ level: 'crit', text: "Indonesia sets no statutory cap; a carrier's stipulated cap may be as low as 600 rupiah (KUHD Art. 470). Agree a declared value or a contractual limit in the bill." });
  if (dc === 'PH') flags.push({ level: 'note', text: 'The Philippine Civil Code applies the law of the destination to the carrier\'s liability (Art. 1753); COGSA caps at US$500 per package with no weight alternative; bulk pellets in five lined containers could be capped at US$2,500. Declare value on the bill.' });
  if (dc === 'TH' || oc === 'TH') flags.push({ level: 'note', text: "Thailand's Act applies to carriage into or out of Thailand even against a foreign-law clause when a party is Thai (s. 4); Thai figures are read from the Royal Gazette scan (Vol. 108 Part 203, 1991)." });
  if (dc === 'VN' && !domestic) flags.push({ level: 'note', text: 'Vietnam counts a container as one package unless the bill lists the packages (Art. 152(2)): list the containers and their contents on the bill.' });
  const dest = dp.destination || null;
  if (dest && !domestic && dest.tallow === 'not_researched') flags.push({ level: 'note', text: `Customs and import quarantine were not read for ${reg.countries[dc].name}.` });
  else if (dest && !domestic) {
    flags.push({ level: dest.tallow === 'approval' ? 'crit' : ['quarantine', 'permit', 'conditional'].includes(dest.tallow) ? 'warn' : 'note', text: `Tallow at ${reg.countries[dc].name}: ${dest.quarantine}.` });
  }

  const rejected = oc === 'RU' || dc === 'RU';
  if (rejected) flags.unshift({ level: 'crit', text: 'Rejected: Russia is a JWLA-034 named country (all ports and 12 nm), and Russian counterparties carry EU, UK and US sanctions exposure.' });
  const status = rejected ? 'rejected' : flags.some((f) => f.level === 'crit') ? 'caution' : 'clear';
  return {
    id: `${fromKey}-${toKey}`, from: fromKey, to: toKey, from_cc: oc, to_cc: dc, domestic, status, path, nm, days, official,
    regimes, cap: caps, time_bar: bars, ebl,
    destination: dest && !domestic ? { customs: dest.customs, quarantine: dest.quarantine, tallow: dest.tallow } : null,
    war_risk: rejected ? 'Listed: Russia is a JWLA-034 named country' : 'Not listed: JWLA-034 has no entry for these waters',
    flags,
  };
}

// lanes worth tabulating: every exit from a Chinese, Hong Kong or Russian port to another state, every
// north-to-south Chinese domestic pair, and the reverse of each international lane
export function laneMatrix(reg) {
  const sea = Object.entries(reg.ports).filter(([, p]) => p.sea_gate);
  const north = new Set(['Tianjin', 'Hebei', 'Liaoning', 'Shandong', 'Jiangsu']), south = new Set(['Shanghai', 'Zhejiang', 'Fujian', 'Guangdong']);
  const out = [];
  for (const [ok, o] of sea) {
    const oc = o.country.slice(0, 2);
    if (!['CN', 'HK', 'RU'].includes(oc)) continue;
    for (const [dk, d] of sea) {
      if (ok === dk) continue;
      const dc = d.country.slice(0, 2);
      if (oc === 'CN' && dc === 'CN') { if (!(north.has(o.province) && south.has(d.province))) continue; }
      else if (oc === dc) continue;
      if (oc === 'RU' && dc === 'RU') continue;
      out.push(composeLane(reg, ok, dk));
    }
  }
  return out;
}

const isMain = typeof process !== 'undefined' && process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href;
if (isMain) {
  const fs = await import('node:fs');
  const here = new URL('.', import.meta.url);
  const reg = JSON.parse(fs.readFileSync(new URL('ports.json', here), 'utf8'));
  const lanes = laneMatrix(reg);
  const counts = lanes.reduce((m, l) => ((m[l.status] = (m[l.status] || 0) + 1), m), {});
  // store each sentence once: lanes refer to texts by number
  const texts = [], idx = new Map();
  const t = (s) => { if (!idx.has(s)) { idx.set(s, texts.length); texts.push(s); } return idx.get(s); };
  const compact = lanes.map((l) => ({
    id: l.id, from: l.from, to: l.to, status: l.status, nm: l.nm, days: l.days, ...(l.official ? { official_nm: l.official.nm } : {}), path: l.path.join('>'),
    regimes: l.regimes.map((r) => t(r.text)), cap: l.cap.map(t), time_bar: l.time_bar.map(t),
    ebl: [t(l.ebl.at_loading), t(l.ebl.at_discharge), t(l.ebl.verdict)], war_risk: t(l.war_risk),
    ...(l.destination ? { customs: t(l.destination.customs) } : {}),
    flags: l.flags.map((f) => (f.level === 'crit' ? '!' : f.level === 'warn' ? '~' : '') + t(f.text)),
  }));
  const out = { meta: { generated_from: 'ports.json v' + reg.meta.version, date: reg.meta.date, note: reg.sea_network.note, speed_knots: reg.sea_network.speed_knots, rules: reg.sea_lane_rules, counts,
    format: 'Each lane lists numbers into texts[]. A flag starting with ! is critical, ~ is a warning (a clearance or permit to obtain), otherwise a note. official_nm is the NGA Pub. 151 figure where listed. Use composeLane() in sea-lanes.mjs for one lane in full.', distance_source: (reg.sea_network.distance_checks || {}).source }, texts, lanes: compact };
  fs.writeFileSync(new URL('sea-lanes.json', here), JSON.stringify(out, null, 0).replace(/\},\{"id"/g, '},\n{"id"') + '\n');
  console.log(`wrote ${lanes.length} lanes`, counts, `${texts.length} distinct texts`);
}
