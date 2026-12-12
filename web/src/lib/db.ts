import "server-only";

/**
 * Tiny query layer that works with Neon (production, DATABASE_URL set)
 * and PGlite (embedded Postgres for local development, no setup needed).
 */

type Row = Record<string, unknown>;
type Runner = (text: string, params?: unknown[]) => Promise<Row[]>;

const MIGRATIONS: string[] = [
  `CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    society TEXT,
    budget_band TEXT,
    style_interest TEXT,
    source TEXT NOT NULL DEFAULT 'website_form',
    status TEXT NOT NULL DEFAULT 'new',
    quoted_amount INTEGER,
    booking_value INTEGER,
    visit_at TIMESTAMPTZ,
    follow_up_at TIMESTAMPTZ,
    lost_reason TEXT,
    utm_source TEXT, utm_medium TEXT, utm_campaign TEXT, utm_content TEXT, utm_term TEXT,
    fbclid TEXT, fbc TEXT, fbp TEXT,
    landing_url TEXT, referrer TEXT,
    client_ip TEXT, user_agent TEXT,
    ad_consent BOOLEAN NOT NULL DEFAULT false
  )`,
  `CREATE INDEX IF NOT EXISTS leads_status_idx ON leads (status, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS leads_phone_idx ON leads (phone)`,
  `CREATE TABLE IF NOT EXISTS lead_activity (
    id BIGSERIAL PRIMARY KEY,
    lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
    kind TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS lead_activity_lead_idx ON lead_activity (lead_id, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS event_log (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    event_name TEXT NOT NULL,
    event_id TEXT NOT NULL,
    origin TEXT NOT NULL,
    lead_id TEXT,
    status TEXT NOT NULL,
    http_status INTEGER,
    detail TEXT,
    payload JSONB
  )`,
  `CREATE INDEX IF NOT EXISTS event_log_created_idx ON event_log (created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS event_log_event_idx ON event_log (event_id, status)`,
  // Makeover level picked in the budget section (refresh / makeover / signature).
  `ALTER TABLE leads ADD COLUMN IF NOT EXISTS scope TEXT`,
];

declare global {
  var __dbReady: Promise<Runner> | undefined;
}

async function connect(): Promise<Runner> {
  const url = process.env.DATABASE_URL;
  let run: Runner;
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    run = async (text, params = []) => (await sql.query(text, params)) as Row[];
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const dir = process.env.PGLITE_DIR || ".data/pglite";
    const { mkdir } = await import("node:fs/promises");
    await mkdir(dir, { recursive: true });
    const pg = new PGlite(dir);
    run = async (text, params = []) => (await pg.query<Row>(text, params)).rows;
  }
  for (const m of MIGRATIONS) await run(m);
  return run;
}

function db(): Promise<Runner> {
  if (!globalThis.__dbReady) {
    globalThis.__dbReady = connect().catch((e) => {
      globalThis.__dbReady = undefined;
      throw e;
    });
  }
  return globalThis.__dbReady;
}

export async function query<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  const run = await db();
  return (await run(text, params)) as T[];
}
