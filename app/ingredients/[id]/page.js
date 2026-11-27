import { notFound } from 'next/navigation';
import { needUser } from '../../../lib/guard.js';
import { Ingredients, Dishes } from '../../../lib/repo.js';
import { scopedBrandIds } from '../../../lib/scope.js';
import { canSeeCosts } from '../../../lib/auth.js';
import Nav from '../../../components/Nav.js'; import { Foot, Crumbs } from '../../../components/Shell.js';
export const dynamic = 'force-dynamic';
export default async function Page({ params }) {
  const u = await needUser(); const ing = await Ingredients.get(params.id); if (!ing) notFound();
  const ids = await scopedBrandIds(u); const key = ing.name.toLowerCase();
  const used = (await Dishes.find({})).filter(d => ids.includes(d.brandId) && (u.role === 'admin' || d.status === 'published') && (d.lines || []).some(l => (l.name || '').toLowerCase() === key));
  if (!used.length && u.role !== 'admin') notFound();
  return (<div><Nav user={u} active="/ingredients" /><main className="max-w-6xl mx-auto px-6 py-10"><Crumbs items={[{ href: '/ingredients', label: '← Ingredients' }]} />
    <div className="micro">Produce</div><h1 className="text-6xl font-semibold tracking-tight mt-2">{ing.name}</h1>
    <div className="grid md:grid-cols-2 gap-14 mt-10">
      <section><div className="flex justify-between micro border-b border-ink pb-1"><span className="text-ink">Used in</span><span>{used.length} dishes</span></div><ul>{used.map(d => <li key={d.id} className="border-b border-rule"><a className="flex justify-between py-3 hover:bg-white" href={`/dish/${d.id}`}><span>{d.name}</span><span className="micro">{d.status}</span></a></li>)}</ul></section>
      <section><div className="micro border-b border-ink pb-1 text-ink">About this item</div>
        <div className="flex justify-between border-b border-rule py-3"><span>Conversions</span><span className="micro">Exact only</span></div>
        <div className="flex justify-between border-b border-rule py-3"><span>Purchase unit and cost</span><span className="micro">{canSeeCosts(u) ? (ing.basis === 'unconfirmed' ? 'Basis not confirmed' : `${ing.rate ?? '—'} per ${ing.purchaseUnit || 'unit'}`) : 'Admin only'}</span></div>
        <p className="text-sm text-mute mt-4">Costs are hidden from this account unless an admin grants cost access.</p></section></div></main><Foot note={ing.isSample ? 'Sample data' : ''} /></div>);
}
