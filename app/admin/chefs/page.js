import { needAdmin } from '../../../lib/guard.js';
import * as R from '../../../lib/repo.js';
import Nav from '../../../components/Nav.js'; import { Page, Dot } from '../../../components/Ui.js'; import { Foot } from '../../../components/Shell.js';
export const dynamic = 'force-dynamic';
export default async function P() {
  const u = await needAdmin();
  const us = (await R.Users.find({}, { order: 'email asc' })).filter(c => c.role === 'chef'); const bs = await R.Brands.find({}); const bn = Object.fromEntries(bs.map(b => [b.id, b.name]));
  return (<div><Nav user={u} active="/admin/chefs" /><Page eyebrow="Chefs" title={`${us.length} accounts`} sub="List with brand assignments" action={<a href="/admin/chefs/new" className="bg-signal text-white px-4 py-2 text-sm">Invite chef</a>}>
    <div className="grid grid-cols-[2fr_2fr_1fr] micro border-b border-ink pb-1"><span>Chef</span><span>Brands</span><span className="text-right">Status</span></div>
    <ul>{us.map(c => <li key={c.id} className="border-b border-rule"><a href={`/admin/chefs/${c.id}`} className="grid grid-cols-[2fr_2fr_1fr] py-3.5 hover:bg-white"><span><Dot on={c.active} />{c.name || c.email}{c.isSample ? <span className="micro"> (sample)</span> : ''}</span><span className="micro">{(c.brandIds || []).map(i => bn[i]).join(' + ') || 'no brands'}</span><span className="micro text-right">{c.active ? 'Active' : 'Deactivated'}</span></a></li>)}</ul>
    {!us.length && <p className="text-mute mt-6">No chef accounts yet. Invite one and assign brands.</p>}</Page><Foot /></div>);
}
