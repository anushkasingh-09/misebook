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
  return (<div><Nav user={u} active="/ingredients" /><main className="sheet">
    <Crumbs items={[{ href: '/ingredients', label: '← Ingredients' }]} />
    <header className="page-head"><div><div className="micro">Produce</div><h1 className="page-title">{ing.name}</h1></div></header>
    <div className="grid md:grid-cols-2 gap-8 mt-9">
      <section>
        <div className="sec-head"><span>Used in</span><span>{used.length} dishes</span></div>
        <ul className="list-clean">{used.map(d => (
          <li key={d.id}><a className="rowlink" href={`/dish/${d.id}`}><span style={{ fontSize: '1.02rem' }}>{d.name}</span><span className="micro">{d.status}</span></a></li>))}</ul>
      </section>
      <section>
        <div className="sec-head"><span>About this item</span><span /></div>
        <ul className="list-clean">
          <li className="flex justify-between py-3 items-center gap-4"><span>Conversions</span><span className="micro">Exact only</span></li>
          <li className="flex justify-between py-3 items-center gap-4"><span>Purchase unit and cost</span><span className="micro">{canSeeCosts(u) ? (ing.basis === 'unconfirmed' ? 'Basis not confirmed' : `${ing.rate ?? '—'} per ${ing.purchaseUnit || 'unit'}`) : 'Admin only'}</span></li>
        </ul>
        <p className="text-sm text-mute mt-4">Costs are hidden from this account unless an admin grants cost access.</p>
      </section>
    </div>
  </main><Foot note={ing.isSample ? 'Sample data' : 'MiseBook'} /></div>);
}
