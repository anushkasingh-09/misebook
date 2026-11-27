import { route, json, httpError } from '../../../../../lib/api.js';
import { Dishes } from '../../../../../lib/repo.js';
import { dishSchema, nameKey } from '../../../../../lib/h.js';
import { audit } from '../../../../../lib/auth.js';
export const PUT = route(async (req, { user, params }) => {
  const cur = await Dishes.get(params.id); if (!cur) throw httpError(404, 'Not found');
  const d = dishSchema.parse(await req.json());
  await Dishes.update(cur.id, { ...d, nameKey: nameKey(d.name) });
  await audit('dish_update', { userId: user.id, meta: { id: cur.id, status: d.status } });
  return json({ ok: true });
}, { role: 'admin' });
export const DELETE = route(async (req, { user, params }) => {
  const cur = await Dishes.get(params.id); if (!cur) throw httpError(404, 'Not found');
  await Dishes.remove(cur.id); await audit('dish_delete', { userId: user.id, meta: { id: cur.id } }); return json({ ok: true });
}, { role: 'admin' });
