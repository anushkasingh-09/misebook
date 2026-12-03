import { redirect } from 'next/navigation';
import { currentUser, isAdmin } from '../lib/auth.js';
import { Dishes, Categories, ChefTests } from '../lib/repo.js';
import { assignedBrands, scopedBrands } from '../lib/scope.js';
import OutletGate from '../components/OutletGate.js';
import Nav from '../components/Nav.js'; import HomeSearch from '../components/HomeSearch.js';
export const dynamic = 'force-dynamic';
export default async function Home() {
  const user = await currentUser(); if (!user) redirect('/login');
  const assigned = await assignedBrands(user), brands = await scopedBrands(user), ids = brands.map(b => b.id), openIds = new Set(ids);
  const outlets = assigned.map(b => ({ id: b.id, name: b.name, unlocked: openIds.has(b.id), hasPin: !!b.pinHash }));
  const enrichedIds = new Set((await ChefTests.find({ status: 'enriched' })).map(t => t.dishId));
  const cats = (await Categories.find({})).filter(c => ids.includes(c.brandId)), cn = Object.fromEntries(cats.map(c => [c.id, c.name]));
  const dishes = (await Dishes.find({}, { order: 'name asc' })).filter(d => ids.includes(d.brandId) && (isAdmin(user) || d.status === 'published'))
    .map(d => ({ id: d.id, name: d.name, brandId: d.brandId, categoryId: d.categoryId, category: cn[d.categoryId] || '', status: d.status, enriched: enrichedIds.has(d.id), lineCount: (d.lines || []).length, ings: (d.lines || []).map(l => l.name || '') }));
  const resume = user.resume && dishes.find(d => d.id === user.resume.dishId) || null;
  return (<div><Nav user={user} active="/" /><main className="max-w-6xl mx-auto px-6 py-12">
    
    {assigned.length === 0 ? <p className="text-mute">No outlets are assigned to your account yet. Ask an admin.</p> : <OutletGate outlets={outlets} admin={isAdmin(user)} />}
    {assigned.length > 0 && brands.length === 0 ? <p className="text-mute mt-10">Tap an outlet and enter its 4-digit pass to open its book.</p> : <HomeSearch brands={brands.map(b => ({ id: b.id, name: b.name }))} cats={cats.map(c => ({ id: c.id, brandId: c.brandId, name: c.name }))} dishes={dishes} resume={resume} />}
    {dishes.some(d => true) && <p className="micro mt-16">{brands.some(b => b.isSample) ? 'Sample data. Not real recipes.' : ''}</p>}</main></div>);
}
