import { z } from 'zod';
import { route, json, httpError } from '../../../../../../lib/api.js';
import { Dishes } from '../../../../../../lib/repo.js';
import { audit } from '../../../../../../lib/auth.js';
import crypto from 'node:crypto';
const add = z.object({ url: z.string().url().refine((u) => u.startsWith('https://'), 'https only'), source: z.string().trim().min(1).max(200), kind: z.enum(['reference', 'ai_concept', 'kitchen']).default('reference') });
export const POST = route(async (req, { user, params }) => {
  const d = await Dishes.get(params.id); if (!d) throw httpError(404, 'Not found'); const p = add.parse(await req.json());
  const photos = [...(d.photos || []), { id: crypto.randomUUID(), ...p, state: 'candidate' }]; await Dishes.update(d.id, { photos }); await audit('photo_candidate', { userId: user.id, meta: { id: d.id } }); return json({ ok: true });
}, { role: 'admin' });
export const PUT = route(async (req, { user, params }) => {
  const d = await Dishes.get(params.id); if (!d) throw httpError(404, 'Not found');
  const { photoId, state } = z.object({ photoId: z.string(), state: z.enum(['confirmed', 'rejected', 'candidate']) }).parse(await req.json());
  const photos = (d.photos || []).map((x) => (x.id === photoId ? { ...x, state, confirmedBy: state === 'confirmed' ? user.id : undefined } : x));
  await Dishes.update(d.id, { photos }); await audit('photo_' + state, { userId: user.id, meta: { id: d.id, photoId } }); return json({ ok: true });
}, { role: 'admin' });
