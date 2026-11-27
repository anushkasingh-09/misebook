import { SignJWT, importPKCS8 } from 'jose';
import * as XLSX from 'xlsx';
import { parseRecipeSheet, parseIngredientMaster } from './parser.js';
import { norm } from './units.js';
import { Dishes, SubRecipes, Ingredients, ImportLogs, ReviewItems, Categories } from './repo.js';

// Strict: only https://docs.google.com/spreadsheets/d/<id>. Nothing else is ever fetched from a user-supplied link.
export function parseSheetUrl(url) {
  const m = /^https:\/\/docs\.google\.com\/spreadsheets\/d\/([A-Za-z0-9_-]{20,})(?:[/?#].*)?$/.exec(String(url || '').trim());
  return m ? m[1] : null;
}
async function saToken() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL, key = (process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY || '').replace(/\\n/g, '\n');
  if (!email || !key) { const e = new Error('Google service account is not configured. Upload an .xlsx file instead, or set GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY.'); e.status = 400; throw e; }
  const jwt = await new SignJWT({ scope: 'https://www.googleapis.com/auth/spreadsheets.readonly' }).setProtectedHeader({ alg: 'RS256' }).setIssuer(email).setSubject(email).setAudience('https://oauth2.googleapis.com/token').setIssuedAt().setExpirationTime('55m').sign(await importPKCS8(key, 'RS256'));
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) });
  if (!r.ok) { const e = new Error('Google rejected the service account credentials.'); e.status = 502; throw e; }
  return (await r.json()).access_token;
}
export async function fetchSheet(id) {
  const t = await saToken(), h = { authorization: `Bearer ${t}` };
  const meta = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${id}?fields=sheets.properties.title`, { headers: h });
  if (meta.status === 403 || meta.status === 404) { const e = new Error(`Cannot read that sheet. Share it (Viewer) with ${process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL} and try again.`); e.status = 400; throw e; }
  if (!meta.ok) { const e = new Error('Google Sheets request failed.'); e.status = 502; throw e; }
  const tabs = (await meta.json()).sheets.map((s) => s.properties.title), grids = {};
  for (const tab of tabs) { const r = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${id}/values/${encodeURIComponent(tab)}?valueRenderOption=FORMATTED_VALUE`, { headers: h }); if (r.ok) grids[tab] = (await r.json()).values || []; }
  return grids;
}
export function xlsxGrids(buf) {
  const wb = XLSX.read(buf, { type: 'buffer', cellDates: false });
  return Object.fromEntries(wb.SheetNames.map((n) => [n, XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: false, defval: '', blankrows: true })]));
}

// Pure: turns parsed grids into a plan with no side effects. existing = { dishes, subs, ings } for the target brand.
export function buildPlan(grids, { kinds = {}, existing = { dishes: [], subs: [], ings: [] } } = {}) {
  const plan = { dishes: [], subRecipes: [], ingredients: [], collisions: [], flagged: [], cycles: [], counts: {} };
  const ingKeys = new Set(existing.ings.map((i) => i.nameKey)), subKeys = new Set(existing.subs.map((s) => s.nameKey)), dishKeys = new Map(existing.dishes.map((d) => [d.nameKey, d]));
  const seen = new Map(); const newIngs = new Map();
  for (const [tab, grid] of Object.entries(grids)) {
    const kind = kinds[tab] || (/ingredient|master|store/i.test(tab) ? 'ingredients' : /sauce|sub|base/i.test(tab) ? 'sub-recipes' : 'dishes');
    if (kind === 'ingredients') { const r = parseIngredientMaster(grid, { sheet: tab }); plan.flagged.push(...r.flags); for (const it of r.items) if (!ingKeys.has(it.nameKey) && !newIngs.has(it.nameKey)) { newIngs.set(it.nameKey, it); plan.ingredients.push({ ...it, tab }); } continue; }
    const r = parseRecipeSheet(grid, { sheet: tab }); plan.flagged.push(...r.flags);
    for (const b of r.blocks) {
      const key = norm(b.name); const entry = { ...b, nameKey: key, tab, kind, status: b.isTemplate ? 'draft' : 'published' };
      if (!b.name) continue;
      if (seen.has(key + '|' + kind)) { plan.collisions.push({ type: 'duplicate-in-import', name: b.name, nameKey: key, kind, tab, other: seen.get(key + '|' + kind) }); entry.collision = true; }
      seen.set(key + '|' + kind, tab);
      const hit = kind === 'sub-recipes' ? (subKeys.has(key) ? { name: b.name } : null) : dishKeys.get(key);
      if (hit) { plan.collisions.push({ type: 'exists', name: b.name, nameKey: key, kind, tab }); entry.collision = true; }
      (kind === 'sub-recipes' ? plan.subRecipes : plan.dishes).push(entry);
    }
  }
  const allSub = new Set([...subKeys, ...plan.subRecipes.map((x) => x.nameKey)]);
  for (const e of [...plan.dishes, ...plan.subRecipes]) for (const l of e.lines) l.match = ingKeys.has(l.nameKey) || newIngs.has(l.nameKey) ? 'ingredient' : allSub.has(l.nameKey) ? 'sub-recipe' : 'unmatched';
  // unmatched names become ingredient candidates flagged for review, never invented rates
  for (const e of [...plan.dishes, ...plan.subRecipes]) for (const l of e.lines) if (l.match === 'unmatched' && l.nameKey && !newIngs.has(l.nameKey)) { const it = { name: l.name, nameKey: l.nameKey, section: null, purchaseUnit: null, packSize: null, rate: null, yieldPct: null, rawErrors: [], flags: ['needs-review', 'from-recipe'], tab: e.tab }; newIngs.set(l.nameKey, it); plan.ingredients.push(it); }
  plan.cycles = findCycles(plan.subRecipes);
  plan.counts = { dishes: plan.dishes.length, subRecipes: plan.subRecipes.length, ingredients: plan.ingredients.length, drafts: plan.dishes.filter((d) => d.status === 'draft').length, collisions: plan.collisions.length, flagged: plan.flagged.length, cycles: plan.cycles.length };
  return plan;
}
export function findCycles(subs) {
  const g = new Map(subs.map((s) => [s.nameKey, s.lines.filter((l) => l.match === 'sub-recipe').map((l) => l.nameKey)])), cycles = [], state = new Map();
  const dfs = (n, path) => { state.set(n, 1); for (const m of g.get(n) || []) { if (!g.has(m)) continue; if (state.get(m) === 1) cycles.push([...path.slice(path.indexOf(m)), m]); else if (!state.get(m)) dfs(m, [...path, m]); } state.set(n, 2); };
  for (const n of g.keys()) if (!state.get(n)) dfs(n, [n]);
  return cycles;
}

export async function loadExisting(brandId) {
  const [dishes, subs, ings] = await Promise.all([Dishes.find({ brandId }), SubRecipes.find({ brandId }), Ingredients.find({})]);
  return { dishes, subs, ings };
}
// Commit: additive only. decisions[nameKey|kind] = 'skip' (default) | 'new' | 'update' (fills blanks only). Existing data is never overwritten.
export async function commitPlan(plan, { brandId, userId, decisions = {}, importId }) {
  if (plan.cycles?.length) { const e = new Error('Sub-recipe cycle detected. Fix the cycle before importing.'); e.status = 400; throw e; }
  const res = { created: { dishes: 0, subRecipes: 0, ingredients: 0 }, updated: 0, skipped: 0, drafts: 0 };
  const ingByKey = new Map((await Ingredients.find({})).map((i) => [i.nameKey, i]));
  for (const it of plan.ingredients) { if (ingByKey.has(it.nameKey)) continue; const row = await Ingredients.insert({ name: it.name, nameKey: it.nameKey, section: it.section, purchaseUnit: it.purchaseUnit, packSize: it.packSize, rate: it.rate, yieldPct: it.yieldPct, basis: 'unconfirmed', flags: it.flags || [], rawErrors: it.rawErrors || [], source: { tab: it.tab, row: it.row }, isSample: false }); ingByKey.set(it.nameKey, row); res.created.ingredients++;
    if ((it.flags || []).includes('from-recipe')) await ReviewItems.insert({ type: 'new-ingredient', brandId, title: it.name, detail: 'Found in a recipe but not in the ingredient master. Add unit, pack size, rate and yield.', ref: { ingredient: row.id }, importId }); }
  const cats = await Categories.find({ brandId }); const catByName = new Map(cats.map((c) => [c.name.toLowerCase(), c.id]));
  const mk = (e) => ({ name: e.name, nameKey: e.nameKey, lines: e.lines.map((l) => ({ name: l.name, qty: l.qty, unit: l.unit, ingredient: ingByKey.get(l.nameKey)?.id ?? null, errors: l.errors?.length ? l.errors : undefined, sourceCell: `${e.tab}!R${l.row}` })), steps: (e.methodText || []).map((t) => ({ text: t })), flags: e.flags || [], source: { tab: e.tab, row: e.row }, isSample: false });
  for (const e of plan.subRecipes) { const d = decisions[`${e.nameKey}|sub-recipes`] || (e.collision ? 'skip' : 'new');
    const ex = e.collision ? (await SubRecipes.find({ brandId, nameKey: e.nameKey }))[0] : null;
    if (d === 'skip') { res.skipped++; continue; }
    if (d === 'update' && ex) { const p = {}; if (!(ex.lines || []).length) p.lines = mk(e).lines; if (!(ex.steps || []).length) p.steps = mk(e).steps; if (Object.keys(p).length) { await SubRecipes.update(ex.id, p); res.updated++; } else res.skipped++; continue; }
    await SubRecipes.insert({ ...(({ flags, ...r }) => r)(mk(e)), brandId, category: e.category, kind: 'sauce', status: 'published' }); res.created.subRecipes++; }
  for (const e of plan.dishes) { const d = decisions[`${e.nameKey}|dishes`] || (e.collision ? 'skip' : 'new');
    const ex = e.collision ? (await Dishes.find({ brandId, nameKey: e.nameKey }))[0] : null;
    if (d === 'skip') { res.skipped++; continue; }
    if (d === 'update' && ex) { const p = {}; if (!(ex.lines || []).length) p.lines = mk(e).lines; if (!(ex.steps || []).length) p.steps = mk(e).steps; if (Object.keys(p).length) { await Dishes.update(ex.id, p); res.updated++; } else res.skipped++; continue; }
    const catId = e.category ? catByName.get(e.category.toLowerCase()) ?? (await Categories.insert({ brandId, name: e.category, order: cats.length, isSample: false })).id : null; if (e.category && !catByName.has(e.category.toLowerCase())) catByName.set(e.category.toLowerCase(), catId);
    await Dishes.insert({ ...mk(e), brandId, categoryId: catId, status: e.status, plating: {}, photos: [], costRate: e.costRate ?? null, saleRate: e.saleRate ?? null, costPct: e.costPct ?? null }); res.created.dishes++; if (e.status === 'draft') res.drafts++; }
  const log = { counts: res, flagged: plan.flagged, status: 'committed', decisions };
  if (importId) await ImportLogs.update(importId, log); else await ImportLogs.insert({ ...log, userId, brandId, kind: 'sheet' });
  return res;
}
