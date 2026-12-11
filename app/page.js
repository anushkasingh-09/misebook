import { redirect } from 'next/navigation';
import { currentUser, isAdmin } from '../lib/auth.js';
import { Dishes, Categories, ChefTests } from '../lib/repo.js';
import { assignedBrands, scopedBrands } from '../lib/scope.js';
import OutletGate from '../components/OutletGate.js';
import Nav from '../components/Nav.js'; import HomeSearch from '../components/HomeSearch.js';
import { Foot } from '../components/Shell.js';
export const dynamic = 'force-dynamic';
export default async function Home() {
  const user = await currentUser(); if (!user) redirect('/login');
  const assigned = await assignedBrands(user), brands = await scopedBrands(user), ids = brands.map(b => b.id), openIds = new Set(ids);
  const outlets = assigned.map(b => ({ id: b.id, name: b.name, unlocked: openIds.has(b.id), hasPin: !!b.pinHash }));
  const enrichedIds = new Set((await ChefTests.find({ status: 'enriched' })).map(t => t.dishId));
  const cats = (await Categories.find({})).filter(c => ids.includes(c.brandId)), cn = Object.fromEntries(cats.map(c => [c.id, c.name]));
  const dishes = (await Dishes.find({}, { order: 'name asc' })).filter(d => ids.includes(d.brandId) && (isAdmin(user) || d.status === 'published'))
    .map(d => ({ id: d.id, name: d.name, brandId: d.brandId, categoryId: d.categoryId, category: cn[d.categoryId] || '', status: d.status, enriched: enrichedIds.has(d.id), lineCount: (d.lines || []).length, ings: (d.lines || []).map(l => l.name || ''), photo: ((d.photos || []).find(p => p.state === 'confirmed') || {}).url || null }));
  const resume = user.resume && dishes.find(d => d.id === user.resume.dishId) || null;
  return (<div><Nav user={user} active="/" />
    <main className="sheet">
      <section className="hero">
        <img className="hero__media" src="/img/hero-home.jpg" alt="" />
        <div className="hero__scrim" />
        <div className="hero__body">
          <div className="hero__eyebrow">{isAdmin(user) ? 'Kitchen book · admin' : 'Kitchen book'}</div>
          <h1 className="hero__title">The book every kitchen cooks from.</h1>
          <p className="hero__sub">{assigned.length} outlet{assigned.length === 1 ? '' : 's'} · {dishes.length} dish{dishes.length === 1 ? '' : 'es'} · search once, cook from one source</p>
        </div>
      </section>
      <div className="mt-8">
        {assigned.length === 0
          ? <div className="panel"><div className="micro">No access yet</div><p className="mt-2">No outlets are assigned to your account yet. Ask an admin.</p></div>
          : <OutletGate outlets={outlets} admin={isAdmin(user)} />}
      </div>
      {assigned.length > 0 && brands.length === 0
        ? <div className="panel-inset mt-2"><div className="micro">Outlets locked</div><p className="mt-2">Tap an outlet and enter its 4-digit pass to open its book.</p></div>
        : <HomeSearch brands={brands.map(b => ({ id: b.id, name: b.name }))} cats={cats.map(c => ({ id: c.id, brandId: c.brandId, name: c.name }))} dishes={dishes} resume={resume} />}
      {brands.some(b => b.isSample) && <p className="micro mt-12">Sample data · not real recipes</p>}
    </main>
    <Foot note={brands.some(b => b.isSample) ? 'Sample data' : 'MiseBook'} /></div>);
}
