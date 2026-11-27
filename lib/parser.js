// Pure parser for the group's recipe-book layout. Input: grid = array of rows, each an array of cell values
// (strings or numbers; formula errors arrive as text such as "#REF!"). Output has no side effects.
import { norm } from './units.js';

export const ERR = /^#(REF!|N\/A|DIV\/0!|VALUE!|NAME\?|NULL!|NUM!|ERROR!?)$/i;
const colName = (i) => { let s = '', n = i + 1; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
export const cellRef = (sheet, r, c) => `${sheet}!${colName(c)}${r + 1}`;
const str = (v) => (v == null ? '' : String(v).replace(/\u00a0/g, ' ').trim());
const isBlankRow = (row) => !row || row.every((v) => str(v) === '');
const nonEmpty = (row) => (row || []).map((v, i) => [i, str(v)]).filter(([, v]) => v !== '');
const isAllCaps = (s) => /[A-Z]/.test(s) && s === s.toUpperCase() && /^[A-Z0-9 &\-\/().,']+$/.test(s);
const isHeaderRow = (row) => { const f = nonEmpty(row)[0]; return !!f && /^s\.?\s*no\.?$/i.test(f[1]); };
const isTotalRow = (row) => nonEmpty(row).some(([, v]) => /^total\s*amount/i.test(v));

export function mapHeader(row) {
  const m = {};
  (row || []).forEach((v, i) => {
    const s = str(v).toLowerCase(); if (!s) return;
    if (/^s\.?\s*no/.test(s)) m.sno = i;
    else if (/^(description|desc\.?|item|ingredient|name)/.test(s)) m.desc = i;
    else if (/^(qty|quantity)/.test(s)) m.qty = i;
    else if (/^unit/.test(s)) m.unit = i;
    else if (/^(price|rate)$/.test(s)) m.price = i;
    else if (/^size|pack/.test(s)) m.size = i;
    else if (/^total\s*amount/.test(s)) m.total = i;
    else if (/^cost\s*rate/.test(s)) m.costRate = i;
    else if (/^sale\s*rate/.test(s)) m.saleRate = i;
    else if (/^cost\s*%|^cost\s*percent/.test(s)) m.costPct = i;
  });
  return m;
}

// Read a numeric/blank/error cell without ever turning an error or blank into zero.
export function readCell(v, sheet, r, c) {
  const s = str(v);
  if (s === '') return { value: null, blank: true };
  if (ERR.test(s)) return { value: null, error: { raw: s, cell: cellRef(sheet, r, c) } };
  const n = Number(s.replace(/,/g, ''));
  return Number.isFinite(n) ? { value: n } : { value: null, text: s };
}

export function parseRecipeSheet(grid, { sheet = 'Sheet1' } = {}) {
  const blocks = [], flags = []; let category = null;
  const rows = grid.length;
  const nextNonBlank = (i) => { let j = i + 1; while (j < rows && isBlankRow(grid[j])) j++; return j; };
  let i = 0;
  while (i < rows) {
    const row = grid[i];
    if (isBlankRow(row) || isHeaderRow(row) || isTotalRow(row)) { i++; continue; }
    const ne = nonEmpty(row);
    if (ne.length === 1) {
      const text = ne[0][1], j = nextNonBlank(i);
      if (j < rows && isHeaderRow(grid[j])) {
        // title row followed by the column-header row: a dish (or sauce) block
        const block = parseBlock(grid, i, j, { sheet, category, title: text, flags });
        blocks.push(block); i = block.endRow + 1; continue;
      }
      if (isAllCaps(text) && j < rows && nonEmpty(grid[j]).length === 1) { category = text; i++; continue; }
    }
    i++;
  }
  return { blocks, flags };
}

function parseBlock(grid, titleRow, headerRow, { sheet, category, title, flags }) {
  const map = mapHeader(grid[headerRow]);
  const block = { name: str(title).replace(/\s+/g, ' '), category, sheet, row: titleRow + 1, lines: [], methodText: [], flags: [], errors: [], costRate: null, saleRate: null, costPct: null, endRow: headerRow };
  const colOrder = map.qty != null && map.unit != null ? (map.qty < map.unit ? 'qty-unit' : 'unit-qty') : 'unknown';
  block.columnOrder = colOrder;
  if (map.desc == null || map.qty == null) { block.flags.push('header-unrecognised'); flags.push({ sheet, row: headerRow + 1, issue: 'header-unrecognised', detail: 'Description or Qty column not found' }); }
  let r = headerRow + 1, sawTotal = false, anyData = false;
  for (; r < grid.length; r++) {
    const row = grid[r];
    if (isHeaderRow(row)) break;
    if (isTotalRow(row)) { sawTotal = true; readTrailing(row, r, map, block, sheet, flags); block.endRow = r; r++; break; }
    if (isBlankRow(row)) { if (sawTotal) break; block.endRow = r; const nx = grid.slice(r + 1).findIndex((x) => !isBlankRow(x)); if (nx === -1) { break; } const after = grid[r + 1 + nx]; if (isHeaderRow(after) || nonEmpty(after).length === 1 || isTotalRow(after)) { if (isTotalRow(after)) continue; break; } continue; }
    // numbered ingredient row
    const desc = map.desc != null ? str(row[map.desc]) : '';
    const qtyRaw = map.qty != null ? row[map.qty] : null, unitRaw = map.unit != null ? str(row[map.unit]) : '';
    if (desc === '' && str(qtyRaw) === '' && unitRaw === '') { block.endRow = r; continue; } // empty template row
    const q = map.qty != null ? readCell(qtyRaw, sheet, r, map.qty) : { value: null, blank: true };
    const line = { name: desc.replace(/\s+/g, ' ').trim(), nameKey: norm(desc), qty: q.error ? null : q.value != null ? String(q.value) : q.text ?? null, unit: unitRaw || null, errors: [], row: r + 1 };
    if (q.error) { line.errors.push({ field: 'qty', ...q.error }); flags.push({ sheet, row: r + 1, issue: 'formula-error', field: 'qty', raw: q.error.raw, cell: q.error.cell, dish: block.name, action: 'kept as error, not zero' }); }
    else if (q.blank && desc) { flags.push({ sheet, row: r + 1, issue: 'blank-quantity', dish: block.name, action: 'kept blank' }); }
    for (const [key, field] of [['price', 'price'], ['size', 'size'], ['total', 'total']]) {
      if (map[key] != null) { const c = readCell(row[map[key]], sheet, r, map[key]); if (c.error) { line.errors.push({ field, ...c.error }); flags.push({ sheet, row: r + 1, issue: 'formula-error', field, raw: c.error.raw, cell: c.error.cell, dish: block.name, action: `${field} left blank, flagged` }); } else if (c.value != null) line[field] = c.value; }
    }
    if (desc) { anyData = true; block.lines.push(line); } else if (line.errors.length || line.qty) { block.lines.push(line); anyData = true; }
    block.endRow = r;
  }
  // free-text method lines after the total row (sauce sheets): single text cell, not a title for the next block
  while (r < grid.length) {
    const row = grid[r]; if (isBlankRow(row)) break;
    const ne = nonEmpty(row); if (isHeaderRow(row)) break;
    const j = (() => { let k = r + 1; while (k < grid.length && isBlankRow(grid[k])) k++; return k; })();
    if (ne.length === 1 && j < grid.length && isHeaderRow(grid[j])) break; // next block's title
    if (ne.length >= 1 && ne.length <= 2 && !/^s\.?\s*no/i.test(ne[0][1])) { block.methodText.push(ne.map(([, v]) => v).join(' ')); block.endRow = r; r++; } else break;
  }
  block.isTemplate = !anyData;
  if (block.isTemplate) block.flags.push('empty-template');
  return block;
}
function readTrailing(row, r, map, block, sheet, flags) {
  for (const [key, field] of [['costRate', 'costRate'], ['saleRate', 'saleRate'], ['costPct', 'costPct']]) {
    if (map[key] == null) continue;
    const c = readCell(row[map[key]], sheet, r, map[key]);
    if (c.error) { block[field] = { value: null, raw: c.error.raw, cell: c.error.cell }; flags.push({ sheet, row: r + 1, issue: 'formula-error', field, raw: c.error.raw, cell: c.error.cell, dish: block.name, action: 'left unset, flagged' }); }
    else if (c.value != null) block[field] = { value: c.value };
  }
}

// Ingredient master: store-section header rows, then description / purchase unit / pack size / rate / yield %.
export function parseIngredientMaster(grid, { sheet = 'Sheet1' } = {}) {
  const items = [], flags = []; let section = null, map = null;
  grid.forEach((row, r) => {
    if (isBlankRow(row)) return;
    const ne = nonEmpty(row);
    const labels = ne.map(([, v]) => v.toLowerCase());
    if (labels.some((l) => /^(description|item|ingredient)/.test(l)) && labels.some((l) => /unit/.test(l))) {
      map = {}; (row || []).forEach((v, i) => { const s = str(v).toLowerCase();
        if (/^(description|item|ingredient)/.test(s)) map.name = i; else if (/unit/.test(s)) map.unit = i; else if (/^(pack|size)/.test(s)) map.pack = i;
        else if (/^(rate|price)/.test(s)) map.rate = i; else if (/yield/.test(s)) map.yield = i; }); return; }
    if (ne.length === 1 && isAllCaps(ne[0][1])) { section = ne[0][1]; return; }
    if (!map || map.name == null) return;
    const name = str(row[map.name]); if (!name) return;
    const it = { name: name.replace(/\s+/g, ' '), nameKey: norm(name), section, purchaseUnit: map.unit != null ? str(row[map.unit]) || null : null, packSize: null, rate: null, yieldPct: null, rawErrors: [], flags: [], row: r + 1 };
    for (const [key, field] of [['pack', 'packSize'], ['rate', 'rate'], ['yield', 'yieldPct']]) {
      if (map[key] == null) continue;
      const c = readCell(row[map[key]], sheet, r, map[key]);
      if (c.error) { it.rawErrors.push({ field, ...c.error }); flags.push({ sheet, row: r + 1, issue: 'formula-error', field, raw: c.error.raw, cell: c.error.cell, dish: name, action: 'left unset, flagged' }); }
      else if (c.value != null) it[field] = field === 'yieldPct' && c.value > 1 ? c.value / 100 : c.value;
    }
    if (it.packSize == null || it.rate == null || it.yieldPct == null) it.flags.push('needs-review');
    items.push(it);
  });
  return { items, flags };
}
