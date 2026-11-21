// Async DB adapter for the waitlist onboarding API.
//
// Two backends behind one interface:
//   - Turso (libsql) when TURSO_DATABASE_URL is set — HTTP-based, works on
//     Vercel serverless. This is the production backend (Railway is gone).
//   - node:sqlite file at WAITLIST_DB ?? 'data/waitlist.sqlite' otherwise —
//     local dev and tests, fully offline.
//
// The SQL dialect is SQLite in both cases (Turso speaks it), so all queries
// are unchanged. Every method is async; call sites must await.
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

/**
 * Open the configured backend and run migrations.
 * Throws in production when TURSO_DATABASE_URL is unset (see initDb in
 * server.mjs for the exact refusal message).
 */
export async function openDatabase() {
  const tursoUrl = process.env.TURSO_DATABASE_URL
  /** @type {{get(sql:string,...params:any[]):Promise<any>,all(sql:string,...params:any[]):Promise<any[]>,run(sql:string,...params:any[]):Promise<{changes:number}>,exec(sql:string):Promise<void>,close():Promise<void>}} */
  let db
  let describe
  if (tursoUrl) {
    // Dynamic import: the local-sqlite path never loads the libsql client.
    const { createClient } = await import('@libsql/client')
    const client = createClient({
      url: tursoUrl,
      authToken: process.env.TURSO_AUTH_TOKEN || undefined,
    })
    describe = `turso ${redactUrl(tursoUrl)}`
    const execOne = (sql, args) => client.execute({ sql, args })
    db = {
      get: async (sql, ...params) => (await execOne(sql, params)).rows[0] ?? null,
      all: async (sql, ...params) => (await execOne(sql, params)).rows,
      run: async (sql, ...params) => ({ changes: Number((await execOne(sql, params)).rowsAffected ?? 0) }),
      exec: async (sql) => { await client.execute(sql) },
      close: async () => { client.close() },
    }
  } else {
    const dbPath = resolve(process.env.WAITLIST_DB ?? 'data/waitlist.sqlite')
    mkdirSync(dirname(dbPath), { recursive: true })
    const sync = new DatabaseSync(dbPath)
    describe = `sqlite ${dbPath}`
    db = {
      get: async (sql, ...params) => sync.prepare(sql).get(...params) ?? null,
      all: async (sql, ...params) => sync.prepare(sql).all(...params),
      run: async (sql, ...params) => {
        const info = sync.prepare(sql).run(...params)
        return { changes: Number(info.changes ?? 0) }
      },
      exec: async (sql) => { sync.exec(sql) },
      close: async () => { sync.close() },
    }
  }
  await migrate(db)
  db.describe = describe
  return db
}

/** CREATE TABLE / CREATE INDEX / ALTER TABLE — the schema server.mjs used to build inline. Idempotent. */
async function migrate(db) {
  await db.exec(`CREATE TABLE IF NOT EXISTS applications (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,               -- 'issuer' | 'lp'
    wallet TEXT,                      -- applicant EOA, for on-chain registration
    company TEXT,
    contact TEXT,
    email TEXT,
    jurisdiction TEXT,
    volume TEXT,
    commodity TEXT,
    tier TEXT,                        -- lp: 'individual' | 'institution'
    sumsub_applicant_id TEXT,
    sumsub_review TEXT,               -- JSON: latest applicantReviewed summary
    status TEXT NOT NULL DEFAULT 'pending',  -- pending|kyc_in_progress|approved|declined|relayed
    tx_hash TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`)
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status)`)
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_applications_sumsub ON applications(sumsub_applicant_id)`)
  // Append-only notification event log. Chain-indexing will feed lifecycle
  // events through postLifecycleEvent(); only review-decision events are
  // live until then — no chain data is invented.
  await db.exec(`CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    wallet TEXT NOT NULL,              -- lowercased 0x address the event is for
    type TEXT NOT NULL,               -- 'application_approved' | 'application_declined' | lifecycle types later
    title TEXT NOT NULL,
    body TEXT,
    read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`)
  await db.exec(`CREATE INDEX IF NOT EXISTS idx_notifications_wallet ON notifications(wallet)`)
  // "Get in touch" messages from /contact.
  await db.exec(`CREATE TABLE IF NOT EXISTS contact_messages (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    company TEXT,
    role TEXT NOT NULL,                -- issuer|lp|attestor|venue|press|other
    jurisdiction TEXT,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`)
  // Compliance record-keeping columns (Rule 506(c) / Reg S exemption path).
  // Neither SQLite nor libsql has ADD COLUMN IF NOT EXISTS: run each ALTER
  // in a try/catch and swallow duplicate-column errors so pre-existing DBs
  // migrate in place.
  for (const ddl of [
    `ALTER TABLE applications ADD COLUMN accredited_basis TEXT`,  // specific Rule 501(a) category, e.g. '501(a)(5)'
    `ALTER TABLE applications ADD COLUMN tranche TEXT`,           // '506c' | 'regs', reviewer-confirmed
    `ALTER TABLE applications ADD COLUMN us_person INTEGER`,      // reviewer-confirmed 0/1, nullable
    `ALTER TABLE applications ADD COLUMN status_token_hash TEXT`, // sha256 of the applicant's self-status token (hash only, never the token)
  ]) {
    try { await db.exec(ddl) } catch (err) {
      if (!/duplicate column name/i.test(err?.message ?? '')) throw err
    }
  }
}

function redactUrl(url) {
  try {
    const u = new URL(url)
    return `${u.protocol}//${u.host}${u.pathname}`
  } catch { return '(unparseable url)' }
}
