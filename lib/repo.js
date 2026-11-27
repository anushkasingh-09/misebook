import { query } from './db.js';
const snake = (s) => s.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase());
const camel = (s) => s.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const JSONCOLS = new Set(['lines', 'steps', 'plating', 'photos', 'costRate', 'saleRate', 'costPct', 'source', 'rawErrors', 'resume', 'counts', 'flagged', 'decisions', 'payload', 'ref', 'meta']);
const ARRAYCOLS = new Set(['flags', 'brandIds', 'methodText', 'method']);
const col = (k) => (k === 'order' ? '"order"' : snake(k));
const fromRow = (r) => { if (!r) return r; const o = {}; for (const [k, v] of Object.entries(r)) o[camel(k)] = v instanceof Date ? v.toISOString() : v; return o; };
function where(w = {}, params) {
  const parts = [];
  for (const [k, v] of Object.entries(w)) {
    if (v === undefined) continue;
    if (v === null) { parts.push(`${col(k)} is null`); continue; }
    if (typeof v === 'object' && !Array.isArray(v)) {
      if ('in' in v) { params.push(v.in); parts.push(`${col(k)} = any($${params.length})`); }
      else if ('ilike' in v) { params.push(v.ilike); parts.push(`${col(k)} ilike $${params.length}`); }
      else if ('ne' in v) { params.push(v.ne); parts.push(`${col(k)} <> $${params.length}`); }
      else if ('contains' in v) { params.push(v.contains); parts.push(`$${params.length} = any(${col(k)})`); }
      else if ('gt' in v) { params.push(v.gt); parts.push(`${col(k)} > $${params.length}`); }
      continue;
    }
    params.push(v); parts.push(`${col(k)} = $${params.length}`);
  }
  return parts.length ? 'where ' + parts.join(' and ') : '';
}
function val(k, v) { if (JSONCOLS.has(k) && v !== undefined && v !== null) return JSON.stringify(v); return v; }
export function table(name) {
  return {
    async find(w = {}, { order = 'created_at asc', limit, offset } = {}) {
      const params = []; const wh = where(w, params);
      const rows = await query(`select * from ${name} ${wh} order by ${order}${limit ? ` limit ${+limit}` : ''}${offset ? ` offset ${+offset}` : ''}`, params);
      return rows.map(fromRow);
    },
    async one(w) { return (await this.find(w, { limit: 1 }))[0] ?? null; },
    async get(id) { if (!/^[0-9a-f-]{36}$/i.test(String(id))) return null; return this.one({ id }); },
    async count(w = {}) { const params = []; const wh = where(w, params); return +(await query(`select count(*)::int c from ${name} ${wh}`, params))[0].c; },
    async insert(obj) {
      const keys = Object.keys(obj).filter((k) => obj[k] !== undefined);
      const params = keys.map((k) => val(k, obj[k]));
      const ph = keys.map((k, i) => `$${i + 1}${JSONCOLS.has(k) ? '::jsonb' : ''}`);
      const rows = await query(`insert into ${name} (${keys.map(col).join(',')}) values (${ph.join(',')}) returning *`, params);
      return fromRow(rows[0]);
    },
    async update(id, patch) {
      const keys = Object.keys(patch).filter((k) => patch[k] !== undefined);
      if (!keys.length) return this.get(id);
      const params = keys.map((k) => val(k, patch[k]));
      const sets = keys.map((k, i) => `${col(k)} = $${i + 1}${JSONCOLS.has(k) ? '::jsonb' : ''}`);
      params.push(id);
      const rows = await query(`update ${name} set ${sets.join(',')}, updated_at = now() where id = $${params.length} returning *`, params);
      return fromRow(rows[0]);
    },
    async remove(id) { await query(`delete from ${name} where id = $1`, [id]); },
  };
}
export const Users = table('users'), Brands = table('brands'), Categories = table('categories'), Ingredients = table('ingredients'),
  SubRecipes = table('sub_recipes'), Dishes = table('dishes'), ChefTests = table('chef_tests'), ImportLogs = table('import_logs'),
  ReviewItems = table('review_items'), ResetTokens = table('reset_tokens'), AuditLogs = table('audit_logs'), RateLimits = table('rate_limits');
export { query };
