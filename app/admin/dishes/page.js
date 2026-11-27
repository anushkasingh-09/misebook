import { needAdmin } from '../../../lib/guard.js';
import * as R from '../../../lib/repo.js';
import Nav from '../../../components/Nav.js'; import { Page, Dot, Empty, fmtDate } from '../../../components/Ui.js'; import { Foot } from '../../../components/Shell.js';
export const dynamic = 'force-dynamic';
export default async function P({ searchParams }) {
  const u = await needAdmin(); const st = searchParams?.status || '', br = searchParams?.brand || '';
  const [all, brands, cats, tests] = await Promise.all([R.Dishes.find({}, { order: 'name asc' }), R.Brands.find({}), R.Categories.find({}), R.ChefTests.find({})]);
  const bn = Object.fromEntries(brands.map(b => [b.id, b.name])), cn = Object.fromEntries(cats.map(c => [c.id, c.name])); const enr = new Set(tests.filter(t => t.status === 'enriched').map(t => t.dishId));
  const state = d => d.status !== 'published' ? 'draft' : enr.has(d.id) ? 'published' : 'source';
  const ds = all.filter(d => (!br || d.brandId === br) && (!st || state(d) === st));
  const label = { published: 'Published', source: 'Source data only', draft: 'Draft · hidden from chefs' };
  const sel = 'bg-transparent border-0 micro cursor-pointer';
  const nav = <div className="flex items-center gap-4"><form className="flex gap-3"><select name="brand" defaultValue={br} className={sel}><option value="">All brands</option>{brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select><select name="status" defaultValue={st} className={sel}><option value="">All statuses</option><option value="published">Published</option><option value="source">Source data only</option><option value="draft">Draft</option></select><button className="micro">Filter</button></form><a href="/admin/dishes/new" className="bg-signal text-white px-4 py-2 text-sm">+ New dish</a></div>;
  if (!all.length) return (<div><Nav user={u} active="/admin/dishes" /><Page eyebrow="Dishes" title="Dishes"><Empty eyebrow="Dishes" title="No dishes yet" text="Import a recipe sheet to bring in the group's dishes, or create a draft dish and fill it in. Drafts stay hidden from chefs until you publish."><a href="/admin/imports/new" className="bg-signal text-white px-5 py-3">Import a sheet</a><a href="/admin/dishes/new">New dish</a></Empty></Page><Foot /></div>);
  return (<div><Nav user={u} active="/admin/dishes" /><Page eyebrow="Dishes" title={`${all.length} dishes`} sub="List with draft-from-empty-template row hidden from chefs" action={nav}>
    <div className="grid grid-cols-[1fr_auto_auto] micro border-b border-ink pb-1 gap-8"><span>Name</span><span>Brand · Category</span><span className="w-48 text-right">Status · Updated</span></div>
    <ul>{ds.map(d => <li key={d.id} className="border-b border-rule"><a href={`/admin/dishes/${d.id}`} className="grid grid-cols-[1fr_auto_auto] gap-8 py-3.5 hover:bg-white items-center"><span><Dot on={state(d) === 'published'} />{d.name}</span><span className="micro">{bn[d.brandId]} · {cn[d.categoryId] || '—'}</span><span className="micro w-48 text-right">{label[state(d)]} · {fmtDate(d.updated_at)}</span></a></li>)}</ul>
    {!ds.length && <p className="text-mute mt-6">No dishes match this filter.</p>}</Page><Foot note={all.some(d => d.isSample) ? 'Sample data' : ''} /></div>);
}
