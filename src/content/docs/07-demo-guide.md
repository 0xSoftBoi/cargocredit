# Demo guide (90 seconds, three frauds)

Setup: `./run-demo.sh substitution` (or `clean` / `blindwindow`); open http://localhost:8080/dashboard/.

1. **Hin Leong — double pledge.** Two lenders submit a lien on the same commitment. Second is rejected. On Canton the second lender learns "already pledged" and nothing else.
2. **Trafigura nickel — substitution.** Sealed, weighed cargo inside the bonded zone → COLLATERAL_OK, advance 80%. Seal opened, contents swapped, resealed 5.5 t lighter → SUBSTITUTION, advance 0.
3. **Goldfinch — blind window.** SIM pulled; device keeps signing into flash; on reconnect the counter chain replays in order. The gap is bridged, not hidden. Seal opened outside the zone → BREACH.

Closer: press "Verify all signatures in this browser". The page re-encodes each record and checks the P-256 signature locally. Edit one mass value in state.json; that record's signature fails. Nobody is trusting us.

With hardware: Thingy:91 X + SE050 + reed switch + load cell; weigh a box, seal it, walk it out, open the seal in the car park.
