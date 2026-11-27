import fs from 'node:fs';
import path from 'node:path';
// Production: Supabase Postgres via DATABASE_URL (use the Supavisor pooler string on serverless hosts).
// No DATABASE_URL: an embedded Postgres (PGlite) so the app runs and tests with zero setup. Data lives in ./.data unless PGLITE_MEMORY=1.
const g = globalThis;
g.__db ||= { ready: null };
const MIGRATION = fs.readFileSync(path.join(process.cwd(), 'supabase/migrations/001_init.sql'), 'utf8');

async function init() {
  let client;
  if (process.env.DATABASE_URL) {
    const { default: pg } = await import('pg');
    const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_SSL === 'off' ? false : { rejectUnauthorized: false }, max: 5 });
    client = { query: async (sql, params) => (await pool.query(sql, params)).rows, exec: (sql) => pool.query(sql) };
  } else {
    if (process.env.NODE_ENV === 'production' && !process.env.ALLOW_EMBEDDED_DB) throw new Error('DATABASE_URL is not set');
    const { PGlite } = await import('@electric-sql/pglite');
    const dir = process.env.PGLITE_MEMORY ? undefined : path.join(process.cwd(), '.data', 'pg');
    if (dir) fs.mkdirSync(dir, { recursive: true });
    const pg = new PGlite(dir);
    await pg.waitReady;
    client = { query: async (sql, params) => (await pg.query(sql, params)).rows, exec: (sql) => pg.exec(sql) };
  }
  await client.exec(MIGRATION);
  g.__db.client = client;
  const { ensureSeed } = await import('./seedData.js');
  await ensureSeed();
  return client;
}
export async function db() { if (g.__db.client) return g.__db.client; g.__db.ready ||= init(); await g.__db.ready; return g.__db.client; }
export async function query(sql, params = []) { return (await db()).query(sql, params); }
