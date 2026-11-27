import { route, json } from '../../../../lib/api.js';
import { Dishes, Brands } from '../../../../lib/repo.js';
import { dishSchema, nameKey } from '../../../../lib/h.js';
import { audit } from '../../../../lib/auth.js';
export const POST = route(async (req, { user }) => {
  const d = dishSchema.parse(await req.json());
  if (!(await Brands.get(d.brandId))) return json({ error: 'Unknown brand' }, 400);
  const row = await Dishes.insert({ ...d, nameKey: nameKey(d.name), plating: {}, photos: [], flags: [], isSample: false });
  await audit('dish_create', { userId: user.id, meta: { id: row.id } });
  return json({ id: row.id });
}, { role: 'admin' });
