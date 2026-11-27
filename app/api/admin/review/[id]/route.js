import { z } from 'zod';
import { route, json, httpError } from '../../../../../lib/api.js';
import { ReviewItems } from '../../../../../lib/repo.js';
import { audit } from '../../../../../lib/auth.js';
export const PUT = route(async (req, { user, params }) => {
  const r = await ReviewItems.get(params.id); if (!r) throw httpError(404, 'Not found');
  const { state } = z.object({ state: z.enum(['open', 'resolved', 'dismissed']) }).parse(await req.json());
  await ReviewItems.update(r.id, { state }); await audit('review_update', { userId: user.id, meta: { id: r.id, state } }); return json({ ok: true });
}, { role: 'admin' });
