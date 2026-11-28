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
    <main className="max-w-6xl mx-auto px-6 pt-8 pb-6">
      <Crumbs items={[{ href: '/', label: '← Home' }, { label: brand?.name }, { label: cat?.name }]} />
      <div className="micro">{[brand?.name, cat?.name].filter(Boolean).join(' · ')}{tested ? ' · Source + chef-test' : ' · Source data only'}</div>
      <div className="grid md:grid-cols-[1.1fr_1fr] gap-14 mt-3">
        <div><h1 className="text-5xl md:text-6xl font-semibold tracking-tight leading-[1.02]">{d.name}</h1>
          <p className="micro mt-3">{d.isSample ? 'Sample dish · ' : ''}Updated {new Date(d.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</p>
          {shown.length > 0 && <a href={`/service/${d.id}`} className="inline-block bg-signal text-white px-5 py-2.5 text-sm mt-5">Start service mode</a>}
          <div className="flex justify-between mt-10"><span className="micro text-ink">Ingredients</span><span className="micro">{lines.length} lines · as written in the source</span></div>
          <ul className="border-t border-ink mt-2">{lines.length === 0 && <li className="py-3 text-mute">No ingredients recorded.</li>}{lines.map((l, i) => <li key={i} className="grid grid-cols-[70px_44px_1fr] gap-3 border-b border-rule py-2.5 items-baseline"><span className="font-mono num text-right">{l.qty ?? (l.errors?.length ? '⚠' : '—')}</span><span className="micro">{l.unit || ''}</span><span>{l.name}</span></li>)}</ul>
          <p className="micro mt-3 normal-case tracking-normal" style={{ textTransform: 'none' }}>Quantities are shown exactly as written in the source. Nothing is converted or rounded.</p></div>
        <div>{photo ? <figure><img src={photo.url} alt={d.name} className="w-full aspect-[4/3] object-cover" /><figcaption className="micro mt-2">{photo.kind === 'ai_concept' ? 'AI-generated plating concept, not a photo of this dish' : photo.kind === 'kitchen' ? 'Kitchen photo' : 'Reference photo, not this kitchen'} · {photo.source}</figcaption></figure>
          : <div className="border border-dashed border-rule aspect-[4/3] flex flex-col items-center justify-center text-center p-6"><div className="micro">No photo confirmed yet</div><p className="text-sm text-mute mt-2 max-w-xs">Photos are published only after an admin confirms them. Nothing is generated or filled in for you.</p></div>}
          <div className="flex justify-between mt-10"><span className="micro text-ink">Method</span>{source && <span className="micro">{source}</span>}</div>
          {shown.length === 0 ? <div className="border-t border-ink mt-2 bg-white p-5"><b>Method not yet added</b><p className="text-sm text-mute mt-1">The admin hasn't written a method for this dish. Nothing is guessed or generated in its place.</p></div>
            : <ol className="border-t border-ink mt-2">{shown.map((t, i) => <li key={i} className="flex gap-4 border-b border-rule py-3"><span className="micro pt-1">{String(i + 1).padStart(2, '0')}</span><span>{t}</span></li>)}</ol>}
          {tested && steps.length > 0 && <div className="mt-8"><div className="micro mb-2">Chef-test notes · added by the kitchen, not from the source recipe</div><ol>{(tested.method || []).map((t, i) => <li key={i} className="flex gap-4 border-b border-rule py-2"><span className="micro pt-1">{String(i + 1).padStart(2, '0')}</span><span>{t}</span></li>)}</ol></div>}
          {(tested?.plating && Object.keys(tested.plating).length > 0) || d.plating?.notes ? <div className="mt-8 border border-rule p-4"><div className="micro mb-1">Plating · chef-authored, not source</div><p className="text-sm">{tested?.plating && Object.keys(tested.plating).length > 0 ? (typeof tested.plating === 'string' ? tested.plating : Object.values(tested.plating).join(' ')) : d.plating.notes}</p></div> : null}
          {cost && <div className="mt-8 border-t border-ink pt-3"><div className="micro mb-1">Cost</div>{cost.status === 'not_costed' ? <p className="text-mute">Not costed. Ingredient bases are not confirmed yet.</p> : <p className="text-3xl num">{cost.total} <span className="text-base text-mute">{cost.status === 'partial' ? `partial, excludes: ${cost.uncosted.join(', ')}` : 'confirmed inputs only'}</span></p>}</div>}
        </div></div></main><Foot note={d.isSample ? 'Sample data · not a real recipe' : ''} /></div>);
}
