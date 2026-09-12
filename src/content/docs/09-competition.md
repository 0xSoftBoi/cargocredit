# Competition — and a correction

## The correction
Earlier drafts said "the industry has no shared registry for double-pledged cargo" and that the registry is the moat. Half right. **MonetaGo** runs a global, privacy-preserving hash registry for duplicate financing: selected by the Association of Banks in Singapore for the Trade Finance Registry (live 2023, born of the 2020 commodity frauds, led by Standard Chartered and DBS with 14 institutions); Trade Financing Validation Service over SWIFT (StanChart pilot 2022); ICISA whitepaper Feb 2026; India Factoring deployment Mar 2026. **Komgo** is used by 200+ banks and traders (incl. MUFG's largest clients) with Trakk for registering, tracing and authenticating digital documents. The Radiant World gap (Aug 2026) is about coverage and adoption, not absence.

## What they do and don't do
| | MonetaGo | Komgo / Trakk | Kpler / Vortexa / Windward | Us |
|---|---|---|---|---|
| Duplicate-financing check | yes, hash of documents | partial (doc tracing) | no | yes, salted commitment |
| Proves document not financed twice | yes | yes | no | yes |
| Proves the cargo physically exists | no | no | partial (vessel-level AIS, satellite) | yes, device-signed |
| Proves seal integrity / mass / substitution | no | no | no | yes |
| Rail / bonded-zone coverage | invoice-level only | doc-level | weak inland | designed for it |
| Lends | no | no | no | yes |
| Privacy model | hash registry | permissioned network | vendor cloud | ledger-level (Canton) |

Hin Leong forged documents. A document-hash registry proves a forged BL wasn't financed twice; it cannot prove there was gasoil on the ship. The Trafigura nickel loss happened with genuine documents and substituted cargo. The physical layer is the gap that remains.

## Positioning
- Do not compete with MonetaGo on document registries. **Register our commitments into MonetaGo's registry** (SWIFT API) and consume its checks. Interoperate; don't rebuild.
- Own the physical attestation layer (device, seal, mass, location) and the credit product built on it.
- Komgo is a distribution channel: 200+ banks and traders already on one network. A Komgo integration is a sales channel to lenders, not a threat.
- Kpler/Vortexa see vessels; they don't see seals, mass, wagons, or bonded zones, and their data is their cloud's word.

## Revised moat
Not "the registry." The **attestation dataset**: cargo-level physical evidence bound to liens and outcomes, accumulating across corridors. Nobody has cargo-level loss data tied to sensor evidence. That is what lenders, insurers and MonetaGo-class registries will pay to consume.
