import { needAdmin } from '../../../lib/guard.js';
import * as R from '../../../lib/repo.js';
import Nav from '../../../components/Nav.js'; import { Page } from '../../../components/Ui.js'; import { Foot } from '../../../components/Shell.js';
export const dynamic = 'force-dynamic';
export default async function P({ searchParams }) {
  const u = await needAdmin(); const q = (searchParams?.q || '').toLowerCase();
  const all = await R.Ingredients.find({}, { order: 'name asc' }); const is = all.filter(i => !q || i.name.toLowerCase().includes(q));
  return (<div><Nav user={u} active="/admin/ingredients" /><Page eyebrow="Ingredient master" title={`${all.length} items`} sub="Rates admin-only; unrecorded rate basis stays uncosted" action={<a href="/admin/ingredients/new" className="bg-signal text-white px-4 py-2 text-sm">+ New ingredient</a>}>
    <form className="mb-4"><input name="q" defaultValue={searchParams?.q || ''} placeholder="Search items..." className="w-full border-b border-rule bg-transparent py-2 outline-none" /></form>
    <div className="grid grid-cols-[2fr_1fr_1.4fr] micro border-b border-ink pb-1"><span>Item</span><span>Unit · Yield</span><span className="text-right">Purchase rate</span></div>
    <ul>{is.map(i => <li key={i.id} className="border-b border-rule"><a href={`/admin/ingredients/${i.id}`} className="grid grid-cols-[2fr_1fr_1.4fr] py-3.5 hover:bg-white"><span>{i.name}</span><span className="micro">{i.baseUnit || i.purchaseUnit || '—'} · yield {i.yieldPct != null ? i.yieldPct + '%' : '—'}</span><span className="micro text-right">{i.rate != null && i.basis !== 'unconfirmed' ? `₹${i.rate} / ${i.purchaseUnit || 'unit'} · as recorded` : i.rate != null ? `₹${i.rate} · basis unconfirmed` : 'Rate not recorded —'}</span></a></li>)}</ul>
    <p className="micro mt-4">Rates are visible to admins only, and stay exactly as recorded. The rate basis (per pack vs per unit) is unconfirmed, so computed dish costs stay off.</p></Page><Foot note={all.some(i => i.isSample) ? 'Sample data' : ''} /></div>);
}
