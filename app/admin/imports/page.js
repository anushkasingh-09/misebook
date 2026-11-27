import { needAdmin } from '../../../lib/guard.js';
import * as R from '../../../lib/repo.js';
import Nav from '../../../components/Nav.js'; import { Page, Empty, fmtDate } from '../../../components/Ui.js'; import { Foot } from '../../../components/Shell.js';
export const dynamic = 'force-dynamic';
export default async function P() {
  const u = await needAdmin(); const ls = await R.ImportLogs.find({}, { order: 'created_at desc' });
  return (<div><Nav user={u} active="/admin/imports" /><Page eyebrow="Imports" title="Import history" action={<a href="/admin/imports/new" className="bg-signal text-white px-4 py-2 text-sm">+ New import</a>}>
    {ls.length ? <><div className="grid grid-cols-[2fr_2fr_1fr] micro border-b border-ink pb-1"><span>File</span><span>Result</span><span className="text-right">Date</span></div>
      <ul>{ls.map(i => <li key={i.id} className="grid grid-cols-[2fr_2fr_1fr] border-b border-rule py-3.5"><span>{i.file || i.tab || i.kind}</span><span className="micro">{i.status}{i.summary ? ' · ' + i.summary : ''}</span><span className="micro text-right">{fmtDate(i.created_at)}</span></li>)}</ul></> : <Empty eyebrow="Imports" title="No imports yet" text="Import a recipe sheet to bring in dishes, sub-recipes and ingredients. Nothing is written until you approve the dry run."><a href="/admin/imports/new" className="bg-signal text-white px-5 py-3">Import a sheet</a></Empty>}</Page><Foot /></div>);
}
