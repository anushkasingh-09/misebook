import { z } from 'zod';
import { route, json } from '../../../../lib/api.js';
import { Brands, Categories } from '../../../../lib/repo.js';
import { audit } from '../../../../lib/auth.js';
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const POST = route(async (req, { user }) => {
  const d = z.object({ name: z.string().trim().min(1).max(80), categories: z.array(z.string().trim().min(1).max(60)).default([]) }).parse(await req.json());
  const b = await Brands.insert({ name: d.name, slug: slug(d.name) + '-' + Math.random().toString(36).slice(2, 6), isSample: false });
  for (const [i, c] of d.categories.entries()) await Categories.insert({ brandId: b.id, name: c, order: i, isSample: false });
  await audit('brand_create', { userId: user.id, meta: { id: b.id } }); return json({ id: b.id });
}, { role: 'admin' });
