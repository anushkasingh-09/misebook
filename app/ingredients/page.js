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
  return (<div><Nav user={u} active="/ingredients" /><main className="sheet">
    <header className="page-head"><div><div className="micro">Ingredient library</div><h1 className="page-title">Ingredients.</h1>
      <p className="page-sub">{items.length} ingredients · used in your assigned brands</p></div></header>
    <form className="mt-7"><input name="q" defaultValue={searchParams?.q || ''} placeholder="Search ingredients…" aria-label="Search ingredients" className="search-input" /></form>
    {Object.entries(groups).map(([g, list]) => (
      <section key={g} className="mt-8">
        <div className="sec-head"><span>{g}</span><span>{list.length}</span></div>
        <ul className="list-clean">{list.map(i => (
          <li key={i.id}><a href={`/ingredients/${i.id}`} className="rowlink">
            <span style={{ fontSize: '1.05rem', fontWeight: 550 }}>{i.name}</span>
            <span className="micro">Used in {used.get(i.name.toLowerCase())} dishes</span>
          </a></li>))}</ul>
      </section>))}
    {!items.length && <div className="panel mt-8"><div className="micro">No matches</div><p className="mt-2">No ingredients match that search.</p></div>}
  </main><Foot note={all.some(i => i.isSample) ? 'Sample data' : 'MiseBook'} /></div>);
}
