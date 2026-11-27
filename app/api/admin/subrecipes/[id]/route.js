import { route, json, httpError } from '../../../../../lib/api.js';
import { SubRecipes } from '../../../../../lib/repo.js';
import { nameKey } from '../../../../../lib/h.js';
import { audit } from '../../../../../lib/auth.js';
import { subSchema, checkCycles } from '../route.js';
export const PUT = route(async (req, { user, params }) => {
  const cur = await SubRecipes.get(params.id); if (!cur) throw httpError(404, 'Not found');
  const d = subSchema.parse(await req.json()); const key = nameKey(d.name);
  await checkCycles({ nameKey: key, lines: d.lines }, cur.id);
  await SubRecipes.update(cur.id, { ...d, nameKey: key }); await audit('subrecipe_update', { userId: user.id, meta: { id: cur.id } }); return json({ ok: true });
}, { role: 'admin' });
export const DELETE = route(async (req, { user, params }) => { const cur = await SubRecipes.get(params.id); if (!cur) throw httpError(404, 'Not found'); await SubRecipes.remove(cur.id); await audit('subrecipe_delete', { userId: user.id, meta: { id: cur.id } }); return json({ ok: true }); }, { role: 'admin' });
