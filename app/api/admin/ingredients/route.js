import { z } from 'zod';
import { route, json, httpError } from '../../../../lib/api.js';
import { Ingredients } from '../../../../lib/repo.js';
import { nameKey } from '../../../../lib/h.js';
import { audit } from '../../../../lib/auth.js';
const num = z.union([z.number(), z.string(), z.null()]).optional().transform((v) => (v === '' || v == null ? null : Number(v))).refine((v) => v === null || (Number.isFinite(v) && v >= 0), 'Must be a number');
const createSchema = z.object({ name: z.string().trim().min(1).max(200), purchaseUnit: z.string().trim().max(20).nullable().optional(), packSize: num, rate: num, yieldPct: num.refine((v) => v === null || (v > 0 && v <= 1), 'Yield must be between 0 and 1'), basis: z.enum(['unconfirmed', 'per_pack', 'per_unit']).default('unconfirmed') });
export const POST = route(async (req, { user }) => {
  const d = createSchema.parse(await req.json());
  if (d.basis !== 'unconfirmed' && (d.rate == null || d.yieldPct == null || !d.purchaseUnit || (d.basis === 'per_pack' && !d.packSize))) throw httpError(400, 'Cannot confirm a costing basis until unit, rate, yield (and pack size for per-pack) are filled in.');
  const key = nameKey(d.name);
  const dupe = await Ingredients.one({ nameKey: key }); if (dupe) throw httpError(400, 'An ingredient with this name already exists.');
  const row = await Ingredients.insert({ name: d.name, nameKey: key, section: null, purchaseUnit: d.purchaseUnit || null, packSize: d.packSize, rate: d.rate, yieldPct: d.yieldPct, basis: d.basis, flags: [], rawErrors: [], source: { manual: true }, isSample: false });
  await audit('ingredient_create', { userId: user.id, meta: { id: row.id } });
  return json({ id: row.id });
}, { role: 'admin' });
