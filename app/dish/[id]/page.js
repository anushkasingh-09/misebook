import { redirect, notFound } from 'next/navigation';
import { currentUser, canSeeCosts } from '../../../lib/auth.js';
import { getDishFor } from '../../../lib/scope.js';
import { ChefTests, Ingredients, Brands, Categories } from '../../../lib/repo.js';
import { costDish } from '../../../lib/costing.js';
import Nav from '../../../components/Nav.js'; import { Foot, Crumbs } from '../../../components/Shell.js';
export const dynamic = 'force-dynamic';
export default async function DishPage({ params }) {
  const user = await currentUser(); if (!user) redirect('/login');
  const d = await getDishFor(user, params.id).catch(() => null); if (!d) notFound();
  const lines = d.lines || [], steps = d.steps || [];
  const [brand, cat, ct] = await Promise.all([Brands.get(d.brandId), d.categoryId ? Categories.get(d.categoryId) : null, ChefTests.one({ dishId: d.id })]);
  const tested = ct && ct.status === 'enriched' ? ct : null;
  const photo = (d.photos || []).find(p => p.state === 'confirmed');
  let cost = null; if (canSeeCosts(user)) { const ings = new Map((await Ingredients.find({})).map(i => [i.id, i])); cost = costDish({ lines }, ings); }
  const source = steps.length ? 'Source recipe' : tested ? 'Chef-test method' : null;
  const shown = steps.length ? steps.map(s => s.text) : tested ? tested.method : [];
  return (<div><Nav user={user} active="/" />
    <main className="sheet">
      <Crumbs items={[{ href: '/', label: '← Home' }, { label: brand?.name }, { label: cat?.name }]} />
      <header className="page-head">
        <div>
          <div className="micro">{[brand?.name, cat?.name].filter(Boolean).join(' · ')}{tested ? ' · Source + chef-test' : ' · Source data only'}</div>
          <h1 className="page-title">{d.name}</h1>
          <p className="page-sub">{d.isSample ? 'Sample dish · ' : ''}Updated {new Date(d.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</p>
        </div>
        {shown.length > 0 && <a href={`/service/${d.id}`} className="btn btn-accent btn-lg">Start service mode</a>}
      </header>
      <div className="grid md:grid-cols-2 gap-8 mt-9">
        <div className="flex flex-col gap-8">
          <section>
            <div className="sec-head"><span>Ingredients</span><span>{lines.length} lines · as written</span></div>
            <ul className="list-clean">
              {lines.length === 0 && <li className="py-4 text-mute">No ingredients recorded.</li>}
              {lines.map((l, i) => (
                <li key={i} className="grid grid-cols-[76px_46px_1fr] gap-3 py-3 items-baseline">
                  <span className="font-mono num text-right" style={{ fontSize: '1.05rem', fontWeight: 600 }}>{l.qty ?? (l.errors?.length ? '⚠' : '—')}</span>
                  <span className="micro">{l.unit || ''}</span>
                  <span style={{ fontSize: '1.02rem' }}>{l.name}</span>
                </li>))}
            </ul>
            <p className="text-sm text-mute mt-3">Quantities are shown exactly as written in the source. Nothing is converted or rounded.</p>
          </section>
          {cost && <section className="panel">
            <div className="micro">Cost</div>
            {cost.status === 'not_costed'
              ? <p className="text-mute mt-2">Not costed. Ingredient bases are not confirmed yet.</p>
              : <p className="text-3xl num mt-2" style={{ fontWeight: 600 }}>{cost.total} <span className="text-base text-mute">{cost.status === 'partial' ? `partial, excludes: ${cost.uncosted.join(', ')}` : 'confirmed inputs only'}</span></p>}
          </section>}
        </div>
        <div className="flex flex-col gap-8">
          {photo ? <figure className="m-0">
            <div className="photo-frame"><img src={photo.url} alt={d.name} className="aspect-[4/3]" /></div>
            <figcaption className="micro mt-2">{photo.kind === 'ai_concept' ? 'AI plating concept, not a photo of this dish' : photo.kind === 'kitchen' ? 'Kitchen photo' : 'Reference photo, not this kitchen'} · {photo.source}</figcaption>
          </figure>
            : <div className="neu-inset flex flex-col items-center justify-center text-center p-8 aspect-[4/3]">
              <div className="micro">No photo confirmed yet</div>
              <p className="text-sm text-mute mt-2 max-w-xs">Photos are published only after an admin confirms them. Nothing is generated or filled in for you.</p>
            </div>}
          <section>
            <div className="sec-head"><span>Method</span>{source && <span>{source}</span>}</div>
            {shown.length === 0
              ? <div className="panel mt-3"><b>Method not yet added</b><p className="text-sm text-mute mt-1">The admin hasn't written a method for this dish. Nothing is guessed or generated in its place.</p></div>
              : <ol className="list-clean">{shown.map((t, i) => (
                <li key={i} className="flex gap-4 py-3">
                  <span className="micro" style={{ paddingTop: 3 }}>{String(i + 1).padStart(2, '0')}</span>
                  <span style={{ fontSize: '1.02rem' }}>{t}</span>
                </li>))}</ol>}
          </section>
          {tested && steps.length > 0 && <section>
            <div className="micro mb-2">Chef-test notes · added by the kitchen, not from the source recipe</div>
            <ol className="list-clean">{tested.method.map((t, i) => (
              <li key={i} className="flex gap-4 py-2"><span className="micro" style={{ paddingTop: 3 }}>{String(i + 1).padStart(2, '0')}</span><span>{t}</span></li>))}</ol>
          </section>}
          {(tested?.plating && Object.keys(tested.plating).length > 0) || d.plating?.notes ? (
            <section className="panel-inset">
              <div className="micro mb-1">Plating · chef-authored, not source</div>
              <p className="text-sm">{tested?.plating && Object.keys(tested.plating).length > 0 ? (typeof tested.plating === 'string' ? tested.plating : Object.values(tested.plating).join(' ')) : d.plating.notes}</p>
            </section>) : null}
        </div>
      </div>
    </main>
    <Foot note={d.isSample ? 'Sample data · not a real recipe' : ''} /></div>);
}
