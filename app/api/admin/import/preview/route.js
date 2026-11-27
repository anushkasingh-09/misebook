import { route, json, httpError } from '../../../../../lib/api.js';
import { Brands, ImportLogs } from '../../../../../lib/repo.js';
import { parseSheetUrl, fetchSheet, xlsxGrids, buildPlan, loadExisting } from '../../../../../lib/importer.js';
export const POST = route(async (req, { user }) => {
  const fd = await req.formData(); const brandId = String(fd.get('brandId') || ''); const brand = await Brands.get(brandId); if (!brand) throw httpError(400, 'Choose a brand');
  const file = fd.get('file'), url = String(fd.get('url') || '').trim(); let grids, source;
  if (file && typeof file !== 'string' && file.size) { if (file.size > 10 * 1024 * 1024) throw httpError(400, 'File too large (10 MB max)'); if (!/\.xlsx$/i.test(file.name)) throw httpError(400, 'Only .xlsx files are accepted'); grids = xlsxGrids(Buffer.from(await file.arrayBuffer())); source = { file: file.name }; }
  else { const id = parseSheetUrl(url); if (!id) throw httpError(400, 'Paste a Google Sheets link that looks like https://docs.google.com/spreadsheets/d/<id>'); grids = await fetchSheet(id); source = { sheetId: id }; }
  const plan = buildPlan(grids, { existing: await loadExisting(brandId) });
  const log = await ImportLogs.insert({ userId: user.id, brandId, kind: 'sheet', sheetId: source.sheetId ?? null, file: source.file ?? null, status: 'preview', counts: plan.counts, flagged: plan.flagged, payload: plan });
  return json({ importId: log.id, counts: plan.counts, collisions: plan.collisions, flagged: plan.flagged.slice(0, 200), cycles: plan.cycles, dishes: plan.dishes.map((d) => ({ name: d.name, status: d.status, lines: d.lines.length, category: d.category, tab: d.tab })), subRecipes: plan.subRecipes.map((d) => ({ name: d.name, lines: d.lines.length })) });
}, { role: 'admin' });
