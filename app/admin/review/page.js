import { needAdmin } from '../../../lib/guard.js';
import * as R from '../../../lib/repo.js';
import { Resolve } from '../../../components/Forms.js';
import Nav from '../../../components/Nav.js'; import { Page, Empty } from '../../../components/Ui.js'; import { Foot } from '../../../components/Shell.js';
export const dynamic = 'force-dynamic';
export default async function P() {
  const u = await needAdmin(); const rs = await R.ReviewItems.find({ state: 'open' }, { order: 'created_at desc' });
  const groups = {}; for (const r of rs) (groups[r.type || 'other'] ||= []).push(r);
  const names = { rate: 'Unconfirmed rates', photo: 'Photo candidates · awaiting exact-dish confirmation', cell: 'Preserved errors', enrichment: 'Enrichment' };
  return (<div><Nav user={u} active="/admin/review" /><Page eyebrow="Review queue" title={rs.length ? `${rs.length} items need a decision` : 'Nothing to review'} sub="Unconfirmed rates, photo candidates, preserved errors">
    {Object.entries(groups).map(([t, list]) => <section key={t} className="mb-8"><div className="flex justify-between micro border-b border-ink pb-1"><span className="text-ink">{names[t] || t}</span><span>{list.length}</span></div>
      <ul>{list.map(r => <li key={r.id} className="border-b border-rule py-3 flex justify-between gap-6"><div><div>{r.title}</div><div className="micro mt-0.5">{r.detail}</div></div><Resolve id={r.id} state={r.state} /></li>)}</ul></section>)}
    {!rs.length && <Empty eyebrow="Review queue" title="All clear" text="Flagged cells, unconfirmed rates and photo candidates will appear here." />}</Page><Foot /></div>);
}
