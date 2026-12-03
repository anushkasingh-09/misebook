import { z } from 'zod';
import { route, json } from '../../../../lib/api.js';
import { Brands } from '../../../../lib/repo.js';
import { verify, rateLimit, rateReset, audit, isAdmin, unlockedOutletIds, setUnlockedOutlets } from '../../../../lib/auth.js';
// POST { brandId, pin }: unlock one outlet with its 4-digit pass. DELETE { brandId? }: lock one (or all) again.
export const POST = route(async (req, { user }) => {
  const d = z.object({ brandId: z.string().uuid(), pin: z.string().regex(/^\d{4}$/, 'Enter the 4-digit pass') }).parse(await req.json());
  const b = await Brands.get(d.brandId);
  if (!b || (!isAdmin(user) && !(user.brandIds ?? []).includes(b.id))) return json({ error: 'Outlet not found' }, 404);
  if (!b.pinHash) return json({ error: 'No pass is set for this outlet yet. Ask an admin.' }, 403);
  const key = `outlet:${user.id}:${b.id}`, rl = await rateLimit(key, { max: 5, windowSec: 900 });
  if (!rl.ok) return json({ error: `Too many tries. Try again in ${Math.ceil(rl.retryAfter / 60)} min.` }, 429);
  if (!(await verify(d.pin, b.pinHash))) { await audit('outlet_pass_failed', { userId: user.id, meta: { brandId: b.id } }); return json({ error: 'Wrong pass' }, 401); }
  await rateReset(key);
  const cur = await unlockedOutletIds(user); await setUnlockedOutlets(user, [...new Set([...cur, b.id])]);
  await audit('outlet_unlock', { userId: user.id, meta: { brandId: b.id } }); return json({ ok: true });
});
export const DELETE = route(async (req, { user }) => {
  const d = await req.json().catch(() => ({})); const cur = await unlockedOutletIds(user);
  await setUnlockedOutlets(user, d.brandId ? cur.filter((x) => x !== d.brandId) : []); return json({ ok: true });
});
