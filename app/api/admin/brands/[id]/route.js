import { z } from 'zod';
import { route, json, httpError } from '../../../../../lib/api.js';
import { Brands, Categories } from '../../../../../lib/repo.js';
import { audit, hash } from '../../../../../lib/auth.js';
export const PUT = route(async (req, { user, params }) => {
  const b = await Brands.get(params.id); if (!b) throw httpError(404, 'Not found');
  const d = z.object({ name: z.string().trim().min(1).max(80), pin: z.string().regex(/^\d{4}$/, 'Pass must be exactly 4 digits').optional(), clearPin: z.boolean().optional(), categories: z.array(z.object({ id: z.string().uuid().optional(), name: z.string().trim().min(1).max(60) })).max(60) }).parse(await req.json());
  await Brands.update(b.id, { name: d.name, ...(d.pin ? { pinHash: await hash(d.pin) } : {}), ...(d.clearPin ? { pinHash: null } : {}) });
  const cur = await Categories.find({ brandId: b.id }); const keep = new Set(d.categories.filter((c) => c.id).map((c) => c.id));
  for (const c of cur) if (!keep.has(c.id)) await Categories.remove(c.id);
  for (const [i, c] of d.categories.entries()) { if (c.id && cur.some((x) => x.id === c.id)) await Categories.update(c.id, { name: c.name, order: i }); else if (!c.id) await Categories.insert({ brandId: b.id, name: c.name, order: i, isSample: false }); }
  await audit('brand_update', { userId: user.id, meta: { id: b.id } }); return json({ ok: true });
}, { role: 'admin' });
