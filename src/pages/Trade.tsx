import { Link } from 'react-router-dom'
import Terminal from '../components/terminal/Terminal'
import Faq from '../components/Faq'
import Disclaimer from '../components/Disclaimer'
import { FEES } from '../lib/market'
import PageHero from '../components/PageHero'
import Ticker from '../components/terminal/Ticker'
import TransferDesk from '../components/TransferDesk'
import { usePageMeta } from '../lib/seo'

const BLOCKS: [string, string, string][] = [
  ['01', 'Trading interface', 'Buy and sell cargo notes from one screen: limit, market, post-only and immediate-or-cancel orders, good-till-cancelled or day, quick sizes and a click-to-price book. Hedge an existing subscription or take a view on a tranche without leaving the ticket.'],
  ['02', 'Price discovery and market depth', 'A live last price per tranche, the full book grouped to the tick you choose, cumulative depth, time and sales, and candles from one minute to one day with SMA and VWAP overlays. Yield to legal final is computed from the last print.'],
  ['03', 'Positions and activity', 'Positions marked to the last print with realised and unrealised P&L, open orders with one-click cancel, the full order history and every fill. Orders, fills and a signed audit report download as CSV and JSON for compliance and accounting.'],
  ['04', 'Institutional connectivity', 'Every note is an ERC-20 on Ethereum mainnet, so any custody stack that signs Ethereum transactions can hold and transfer it. A REST read API serves applications, compliance status and notifications; an order-entry API is specified for the venue partner.'],
]

const COMPARE: [string, string, string][] = [
  ['Venue', 'Bilateral, by phone and email', 'One book per tranche, open to every approved LP'],
  ['Price', 'Indicative, from the arranger', 'Last print, depth and yield to final on screen'],
  ['Eligibility', 'Checked by hand, after the trade', 'Checked by NoteTransferHook on every transfer, before it settles'],
  ['Settlement', 'Days, by assignment agreement', 'One Ethereum transaction: the note and the USDT move together'],
  ['Record', 'Spreadsheets and confirmations', 'The chain, plus downloadable order, fill and audit reports'],
]

export default function Trade() {
  usePageMeta('Trade', 'Trade senior and junior cargo notes on a book with full depth, positions and P&L; block-transfer between approved LPs on Ethereum with a live pre-trade check.')
  return (
    <main className="pg">
      <PageHero dark
        crumbs={[['Markets', '/markets/cargo-notes'], ['Trade']]}
        title="Trade"
        lede={<>Secondary trading in senior and junior Cargo Notes among approved liquidity providers, quoted per 100 of face value and settled in USDT. The order book is a preview; block transfers between approved LPs settle on-chain.</>}
        actions={<><Link to="/markets/cargo-notes" className="tl">Contract specifications</Link><Link to="#transfer" className="tl">Block transfer</Link><Link to="/markets/cargo-notes/fees" className="tl">Fees</Link></>}
        art={<Ticker />} />

      <section className="section tight">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">The terminal</h2><span className="sec-count">Preview · simulated market</span></div>
          <Terminal />
          <p className="small muted" style={{ marginTop: 14, maxWidth: '90ch' }}>
            This is a working preview. Prices, liquidity and fills are generated in your browser from a seeded model of a note
            drifting to par; your orders rest in and walk that book. No order leaves this page, no note has been deployed, and
            no secondary venue for cargo notes is operating. Notes are transferable only between approved LPs, and secondary
            trading will run through a licensed venue partner.
          </p>
        </div>
      </section>

      <section className="section" id="transfer">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Block transfer</h2><span className="sec-count">Live · Ethereum mainnet</span></div>
          <p className="xp-p">Two approved LPs can settle an agreed trade by direct transfer. The desk applies the note’s transfer rules to both parties and simulates the transfer before it is signed.</p>
          <TransferDesk />
          <p className="small muted" style={{ marginTop: 12, maxWidth: '90ch' }}>A block transfer moves notes only (free of payment). Agree price and settle the USDT leg between the two parties, or through an escrow you both trust. Delivery-versus-payment in one transaction arrives with the venue partner.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Why a book</h2></div>
          <p className="xp-p">Trade-finance exposures are placed and transferred bilaterally today. The table compares that process with the note’s on-chain transfer.</p>
          <div className="table-wrap">
            <table className="table stack">
              <thead><tr><th /><th>Today</th><th>On Cargo Credit</th></tr></thead>
              <tbody>{COMPARE.map(([k, a, b]) => <tr key={k}><td>{k}</td><td data-label="Today" className="muted">{a}</td><td data-label="On Cargo Credit">{b}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head"><h2 className="sec-label">Features</h2><Link to="/docs/25-api-and-connectivity" className="sec-act">Connectivity</Link></div>
          <div className="blocks">
            {BLOCKS.map(([n, t, d]) => <div key={n} className="block"><span className="block-n">{n}</span><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap split top">
          <div>
            <div className="sec-head"><h2 className="sec-label">Fees</h2></div>
            <p className="xp-p"><Link to="/markets/cargo-notes/fees">Full fee schedule (CC-FS-001)</Link></p>
            <p className="muted">Indicative, for the preview; the definitive schedule is set with the venue partner and stated in the offering documents.</p>
          </div>
          <dl className="kvl">
            <div><dt>Taker</dt><dd>{FEES.takerBps} bps of notional</dd></div>
            <div><dt>Maker</dt><dd>{FEES.makerBps} bps</dd></div>
            <div><dt>Primary subscription</dt><dd>No fee to the LP</dd></div>
            <div><dt>Manager share</dt><dd>15% of residual after senior, junior and cover</dd></div>
            <div><dt>Minimum order</dt><dd>5,000 face</dd></div>
            <div><dt>Gas</dt><dd>Paid by the sender, at cost</dd></div>
          </dl>
        </div>
      </section>

      <Faq items={[
        { q: 'What can I trade on Cargo Credit?', a: 'Senior and junior cargo notes: USDT-denominated ERC-20s issued per cargo through CargoFactory, each backed by one identified cargo and its advance controller. Each tranche has its own book.' },
        { q: 'How do institutions connect?', a: 'Through the web platform with a wallet, or programmatically: notes are standard ERC-20s, so any Ethereum custody or signing stack (MPC, HSM, multisig) can hold and transfer them. The REST API and the order-entry specification are in the connectivity document.' },
        { q: 'How do trades settle?', a: 'Atomically on Ethereum: the note moves to the buyer and the USDT to the seller in the same transaction. Before it settles, NoteTransferHook checks that both sides are approved LPs and that the buyer fits the tranche profile (Reg S, 506(c) or institutions only).' },
        { q: 'Who can trade?', a: 'Approved LPs only: accredited investors and institutions that have passed KYC or KYB and been registered on-chain. Transfers to any other address revert. Onboarding starts with the LP waitlist or a message through Contact.' },
        { q: 'Is the secondary market live?', a: 'The order book is not: the terminal above is a simulation, and order-matched trading will open only through a licensed venue partner. Block transfers between approved LPs are live today through the desk on this page, as soon as notes are deployed.' },
        { q: 'Is there a redemption window?', a: 'No. Notes are closed-end and term-matched to their cargo: they redeem when the cargo settles or at legal final. The book is the only way out before then, and no secondary market is promised.' },
      ]} />

      <section className="section tight"><div className="wrap"><Disclaimer /></div></section>
    </main>
  )
}
