import { z } from 'zod';
import { route, json } from '../../../lib/api.js';
import { Users } from '../../../lib/repo.js';
import { verify, hash, passwordOk, audit } from '../../../lib/auth.js';
export const PUT = route(async (req, { user }) => {
  const d = z.object({ current: z.string(), next: z.string() }).parse(await req.json());
  if (!(await verify(d.current, user.passwordHash))) return json({ error: 'Current password is incorrect.' }, 400);
  if (!passwordOk(d.next)) return json({ error: 'New password must be at least 10 characters.' }, 400);
  await Users.update(user.id, { passwordHash: await hash(d.next) }); await audit('password_change', { userId: user.id }); return json({ ok: true });
});
