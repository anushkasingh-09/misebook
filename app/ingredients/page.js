import { needUser } from '../../lib/guard.js';
import { Ingredients, Dishes } from '../../lib/repo.js';
import { scopedBrandIds } from '../../lib/scope.js';
import Nav from '../../components/Nav.js'; import { Foot } from '../../components/Shell.js';
export const dynamic = 'force-dynamic';
export default async function Page({ searchParams }) {
  const u = await needUser(); const q = (searchParams?.q || '').toLowerCase();
  const ids = await scopedBrandIds(u);
  const dishes = (await Dishes.find({})).filter(d => ids.includes(d.brandId) && (u.role === 'admin' || d.status === 'published'));
  const used = new Map(); for (const d of dishes) for (const l of d.lines || []) { const k = (l.name || '').toLowerCase(); used.set(k, (used.get(k) || 0) + 1); }
  const all = (await Ingredients.find({}, { order: 'name asc' })).filter(i => used.has(i.name.toLowerCase()));
  const items = all.filter(i => !q || i.name.toLowerCase().includes(q));
  const groups = {}; for (const i of items) (groups[i.section || 'Other'] ||= []).push(i);
  return (<div><Nav user={u} active="/ingredients" /><main className="max-w-6xl mx-auto px-6 py-10">
    <div className="micro">Ingredient library</div><h1 className="text-5xl font-semibold mt-2 mb-6">Ingredients<span className="text-signal">.</span></h1>
    <form><input name="q" defaultValue={searchParams?.q || ''} placeholder="Search ingredients..." className="w-full border-b-2 border-ink bg-transparent text-xl py-2 outline-none" /></form>
    <p className="micro mt-3">{items.length} ingredients · used in your assigned brands</p>
    {Object.entries(groups).map(([g, list]) => <section key={g} className="mt-8"><div className="flex justify-between micro border-b border-ink pb-1"><span className="text-ink">{g}</span><span>{list.length}</span></div>
      <ul>{list.map(i => <li key={i.id} className="border-b border-rule"><a href={`/ingredients/${i.id}`} className="flex justify-between py-3 hover:bg-white"><span className="text-lg">{i.name}</span><span className="micro">Used in {used.get(i.name.toLowerCase())} dishes</span></a></li>)}</ul></section>)}
    {!items.length && <p className="text-mute mt-10">No ingredients match.</p>}</main><Foot note={all.some(i => i.isSample) ? 'Sample data' : ''} /></div>);
}
