import { z } from 'zod';
import { route, json, httpError } from '../../../../lib/api.js';
import { SubRecipes } from '../../../../lib/repo.js';
import { lineSchema, nameKey } from '../../../../lib/h.js';
import { audit } from '../../../../lib/auth.js';
import { findCycles } from '../../../../lib/importer.js';
export const subSchema = z.object({ name: z.string().trim().min(1).max(200), brandId: z.string().uuid().nullable().optional(), yieldQty: z.union([z.number(), z.string(), z.null()]).optional().transform((v) => (v === '' || v == null ? null : Number(v))).refine((v) => v == null || (Number.isFinite(v) && v >= 0), 'Must be a number'), yieldUnit: z.string().trim().max(20).nullable().optional(), lines: z.array(lineSchema).max(200).default([]), steps: z.array(z.object({ text: z.string().trim().min(1).max(2000) })).max(100).default([]) });
export async function checkCycles(candidate, excludeId) {
  const all = (await SubRecipes.find({})).filter((s) => s.id !== excludeId).map((s) => ({ nameKey: s.nameKey, lines: s.lines || [] }));
  all.push({ nameKey: candidate.nameKey, lines: candidate.lines });
  const keys = new Set(all.map((s) => s.nameKey));
  const g = all.map((s) => ({ nameKey: s.nameKey, lines: s.lines.map((l) => ({ nameKey: nameKey(l.name), match: keys.has(nameKey(l.name)) ? 'sub-recipe' : 'x' })) }));
  const c = findCycles(g); if (c.length) throw httpError(400, `This would create a sub-recipe loop: ${c[0].join(' → ')}`);
}
export const POST = route(async (req, { user }) => {
  const d = subSchema.parse(await req.json()); const key = nameKey(d.name);
  await checkCycles({ nameKey: key, lines: d.lines });
  const r = await SubRecipes.insert({ ...d, nameKey: key, status: 'published', isSample: false }); await audit('subrecipe_create', { userId: user.id, meta: { id: r.id } }); return json({ id: r.id });
}, { role: 'admin' });
