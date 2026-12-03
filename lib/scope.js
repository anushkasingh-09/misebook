import { Brands, Dishes, Categories, query } from './repo.js';
import { isAdmin, unlockedOutletIds } from './auth.js';
// Outlets assigned to a chef (locked or not). Admins see every outlet.
export async function assignedBrands(user) {
  const all = await Brands.find({}, { order: 'name asc' });
  return isAdmin(user) ? all : all.filter((b) => (user.brandIds ?? []).includes(b.id));
}
// Outlets the user can actually open now: admins always, chefs only after entering that outlet's 4-digit pass.
export async function scopedBrands(user) {
  const a = await assignedBrands(user);
  if (isAdmin(user)) return a;
  const open = new Set(await unlockedOutletIds(user));
  return a.filter((b) => open.has(b.id));
}
export const scopedBrandIds = async (user) => (await scopedBrands(user)).map((b) => b.id);
// A chef can only reach published dishes in assigned, unlocked outlets; admins reach all (drafts included).
export async function getDishFor(user, id) {
  const d = await Dishes.get(id); if (!d) return null;
  if (isAdmin(user)) return d;
  if (d.status !== 'published' || !(user.brandIds ?? []).includes(d.brandId)) return null;
  if (!(await unlockedOutletIds(user)).includes(d.brandId)) return null;
  return d;
}
