import { z } from 'zod';
import { route, json, httpError } from '../../../../../lib/api.js';
import { Ingredients } from '../../../../../lib/repo.js';
import { audit } from '../../../../../lib/auth.js';
const num = z.union([z.number(), z.string(), z.null()]).optional().transform((v) => (v === '' || v == null ? null : Number(v))).refine((v) => v === null || (Number.isFinite(v) && v >= 0), 'Must be a number');
const schema = z.object({ purchaseUnit: z.string().trim().max(20).nullable().optional(), packSize: num, rate: num, yieldPct: num.refine((v) => v === null || (v > 0 && v <= 1), 'Yield must be between 0 and 1'), basis: z.enum(['unconfirmed', 'per_pack', 'per_unit']) });
export const PUT = route(async (req, { user, params }) => {
  const cur = await Ingredients.get(params.id); if (!cur) throw httpError(404, 'Not found');
  const d = schema.parse(await req.json());
  // Costing basis may only be confirmed when every input it needs is present. Nothing is guessed.
  if (d.basis !== 'unconfirmed' && (d.rate == null || d.yieldPct == null || !d.purchaseUnit || (d.basis === 'per_pack' && !d.packSize))) throw httpError(400, 'Cannot confirm a costing basis until unit, rate, yield (and pack size for per-pack) are filled in.');
  await Ingredients.update(cur.id, d); await audit('ingredient_update', { userId: user.id, meta: { id: cur.id, basis: d.basis } });
  return json({ ok: true });
}, { role: 'admin' });
