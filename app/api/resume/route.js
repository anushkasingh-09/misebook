import { z } from 'zod';
import { route, json } from '../../../lib/api.js';
import { Users } from '../../../lib/repo.js';
import { getDishFor } from '../../../lib/scope.js';
export const PUT = route(async (req, { user }) => {
  const d = z.object({ dishId: z.string().uuid(), step: z.number().int().min(0).max(200) }).parse(await req.json());
  if (!(await getDishFor(user, d.dishId))) return json({ error: 'Not found' }, 404); // brand scope enforced
  await Users.update(user.id, { resume: { dishId: d.dishId, step: d.step } }); return json({ ok: true });
});
