import { needAdmin } from '../../../lib/guard.js';
import * as R from '../../../lib/repo.js';
import Nav from '../../../components/Nav.js'; import { Page, Dot, Empty } from '../../../components/Ui.js'; import { Foot } from '../../../components/Shell.js';
export const dynamic = 'force-dynamic';
export default async function P() {
  const u = await needAdmin();
  const [ss, ds] = await Promise.all([R.SubRecipes.find({}, { order: 'name asc' }), R.Dishes.find({})]);
  const use = s => ds.filter(d => (d.lines || []).some(l => (l.name || '').toLowerCase() === s.name.toLowerCase())).length;
  if (!ss.length) return <div><Nav user={u} active="/admin/subrecipes" /><Page eyebrow="Sub-recipes" title="Sub-recipes"><Empty eyebrow="Sub-recipes" title="No sub-recipes yet" text="Sauces and bases can be imported from a sheet or created here."><a href="/admin/subrecipes/new" className="bg-signal text-white px-5 py-3">New sub-recipe</a></Empty></Page><Foot /></div>;
  return (<div><Nav user={u} active="/admin/subrecipes" /><Page eyebrow="Sub-recipes" title={`${ss.length} sauces & bases`} action={<a href="/admin/subrecipes/new" className="bg-signal text-white px-4 py-2 text-sm">+ New sub-recipe</a>}>
    <div className="flex justify-between micro border-b border-ink pb-1"><span>Name</span><span>Yield</span><span>Usage</span></div>
    <ul>{ss.map(s => <li key={s.id} className="border-b border-rule"><a href={`/admin/subrecipes/${s.id}`} className="grid grid-cols-3 py-3.5 hover:bg-white"><span><Dot on={s.status !== 'draft'} />{s.name}</span><span className="micro text-center">{s.yieldQty != null ? `Yield ${s.yieldQty} ${s.yieldUnit || ''}`.trim() : '—'}</span><span className="micro text-right">Used in {use(s)} dishes</span></a></li>)}</ul>
    <p className="micro mt-4">Sub-recipes can contain other sub-recipes; cycles are blocked in the editor.</p></Page><Foot note={ss.some(s => s.isSample) ? 'Sample data' : ''} /></div>);
}
