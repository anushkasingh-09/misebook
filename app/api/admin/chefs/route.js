import crypto from 'node:crypto';
import { z } from 'zod';
import { route, json } from '../../../../lib/api.js';
import { Users, Brands } from '../../../../lib/repo.js';
import { hash, audit } from '../../../../lib/auth.js';
const schema = z.object({ email: z.string().trim().toLowerCase().email(), name: z.string().trim().min(1).max(100), brandIds: z.array(z.string().uuid()).default([]), canSeeCosts: z.boolean().default(false) });
export const POST = route(async (req, { user }) => {
  const d = schema.parse(await req.json());
  if (await Users.one({ email: d.email })) return json({ error: 'That email already has an account' }, 409);
  const valid = new Set((await Brands.find({})).map((b) => b.id)); if (d.brandIds.some((b) => !valid.has(b))) return json({ error: 'Unknown brand' }, 400);
  const temp = 'Chef-' + crypto.randomBytes(8).toString('base64url');
  const u = await Users.insert({ ...d, role: 'chef', passwordHash: await hash(temp), active: true, isSample: false });
  await audit('chef_create', { userId: user.id, meta: { id: u.id } });
  return json({ id: u.id, tempPassword: temp }); // shown once to the admin; the chef should change it
}, { role: 'admin' });
