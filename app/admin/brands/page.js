import { needAdmin } from '../../../lib/guard.js';
import * as R from '../../../lib/repo.js';
import Nav from '../../../components/Nav.js'; import { Page } from '../../../components/Ui.js'; import { Foot } from '../../../components/Shell.js';
export const dynamic = 'force-dynamic';
export default async function P() {
  const u = await needAdmin();
  const [bs, ds, us] = await Promise.all([R.Brands.find({}, { order: 'name asc' }), R.Dishes.find({}), R.Users.find({})]);
  return (<div><Nav user={u} active="/admin/brands" /><Page eyebrow="Brands" title={`${bs.length} brands`} sub="List" action={<a href="/admin/brands/new" className="bg-signal text-white px-4 py-2 text-sm">+ New brand</a>}>
    <div className="grid grid-cols-3 micro border-b border-ink pb-1"><span>Brand</span><span className="text-center">Dishes</span><span className="text-right">Chefs</span></div>
    <ul>{bs.map(b => { const n = ds.filter(d => d.brandId === b.id).length, c = us.filter(x => x.role === 'chef' && (x.brandIds || []).includes(b.id)).length; return <li key={b.id} className="border-b border-rule"><a href={`/admin/brands/${b.id}`} className="grid grid-cols-3 py-3.5 hover:bg-white"><span>{b.name}</span><span className="micro text-center">{n ? `${n} dishes` : 'No dishes yet'}</span><span className="micro text-right">{c ? `${c} chefs` : 'No chefs'}</span></a></li>; })}</ul></Page><Foot /></div>);
}
