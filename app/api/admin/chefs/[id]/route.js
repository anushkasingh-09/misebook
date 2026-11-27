import crypto from 'node:crypto';
import { z } from 'zod';
import { route, json, httpError } from '../../../../../lib/api.js';
import { Users, Brands } from '../../../../../lib/repo.js';
import { hash, audit } from '../../../../../lib/auth.js';
const schema = z.object({ brandIds: z.array(z.string().uuid()).optional(), canSeeCosts: z.boolean().optional(), active: z.boolean().optional(), resetPassword: z.boolean().optional() });
export const PUT = route(async (req, { user, params }) => {
  const u = await Users.get(params.id); if (!u || u.role !== 'chef') throw httpError(404, 'Not found');
  const { resetPassword, ...patch } = schema.parse(await req.json());
  if (patch.brandIds) { const valid = new Set((await Brands.find({})).map((b) => b.id)); if (patch.brandIds.some((b) => !valid.has(b))) throw httpError(400, 'Unknown brand'); }
  let temp; if (resetPassword) { temp = 'Chef-' + crypto.randomBytes(8).toString('base64url'); patch.passwordHash = await hash(temp); }
  await Users.update(u.id, patch); await audit('chef_update', { userId: user.id, meta: { id: u.id, fields: Object.keys(patch) } });
  return json({ ok: true, tempPassword: temp });
}, { role: 'admin' });
