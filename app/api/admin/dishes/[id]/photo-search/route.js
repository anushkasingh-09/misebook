import { route, json, httpError } from '../../../../../../lib/api.js';
import { Dishes } from '../../../../../../lib/repo.js';
import { audit } from '../../../../../../lib/auth.js';
import crypto from 'node:crypto';
// Google Custom Search image results become CANDIDATES (kind: reference). Chefs only see admin-confirmed photos.
export const POST = route(async (req, { user, params }) => {
  const d = await Dishes.get(params.id); if (!d) throw httpError(404, 'Not found');
  const key = process.env.GOOGLE_CSE_KEY, cx = process.env.GOOGLE_CSE_CX;
  if (!key || !cx) return json({ configured: false, message: 'Google image search is not configured. Add GOOGLE_CSE_KEY and GOOGLE_CSE_CX.' });
  const q = `${d.name} dish plated`;
  const r = await fetch(`https://www.googleapis.com/customsearch/v1?searchType=image&num=6&safe=active&q=${encodeURIComponent(q)}&key=${key}&cx=${cx}`);
  if (!r.ok) throw httpError(502, 'Google search failed');
  const data = await r.json(); const have = new Set((d.photos || []).map(p => p.url));
  const fresh = (data.items || []).filter(i => i.link?.startsWith('https://') && !have.has(i.link)).map(i => ({ id: crypto.randomUUID(), url: i.link, source: i.image?.contextLink || i.displayLink || 'Google image search', kind: 'reference', state: 'candidate' }));
  await Dishes.update(d.id, { photos: [...(d.photos || []), ...fresh] }); await audit('photo_search', { userId: user.id, meta: { id: d.id, n: fresh.length } });
  return json({ configured: true, added: fresh.length });
}, { role: 'admin' });
