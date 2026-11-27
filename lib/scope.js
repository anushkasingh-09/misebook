import { Brands, Dishes, Categories, query } from './repo.js';
import { isAdmin } from './auth.js';
export async function scopedBrands(user) {
  const all = await Brands.find({}, { order: 'name asc' });
  return isAdmin(user) ? all : all.filter((b) => (user.brandIds ?? []).includes(b.id));
}
export const scopedBrandIds = async (user) => (await scopedBrands(user)).map((b) => b.id);
// A chef can only reach published dishes in assigned brands; admins reach all (drafts included).
export async function getDishFor(user, id) {
  const d = await Dishes.get(id); if (!d) return null;
  if (isAdmin(user)) return d;
  if (d.status !== 'published' || !(user.brandIds ?? []).includes(d.brandId)) return null;
  return d;
}
