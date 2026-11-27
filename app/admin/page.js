import { needAdmin } from '../../lib/guard.js';
import { Dishes, Brands, Ingredients, ImportLogs, ChefTests, SubRecipes } from '../../lib/repo.js';
import Nav from '../../components/Nav.js'; import { Page, Stat, Head, fmtDate } from '../../components/Ui.js'; import { Foot } from '../../components/Shell.js';
export const dynamic = 'force-dynamic';
export default async function Admin() {
  const u = await needAdmin();
  const [dishes, ings, subs, tests, imports, brands] = await Promise.all([Dishes.find({}), Ingredients.find({}), SubRecipes.find({}), ChefTests.find({}), ImportLogs.find({}, { order: 'created_at desc', limit: 5 }), Brands.find({})]);
  const empty = dishes.filter(d => !(d.lines || []).length).length, noMethod = dishes.filter(d => d.status === 'published' && !(d.steps || []).length).length;
  const unconf = ings.filter(i => i.basis === 'unconfirmed').length;
  const Row = ({ a, b }) => <li className="py-3 border-b border-rule"><div>{a}</div><div className="micro mt-0.5">{b}</div></li>;
  return (<div><Nav user={u} active="/admin" /><Page eyebrow="Overview" title="Dashboard" sub="Counts as bare numerals, enrichment progress, recent imports">
    <Head left="Overview" right={new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} />
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-6 border-b border-ink"><Stat label="Dishes" value={dishes.length} /><Stat label="Ingredients" value={ings.length} /><Stat label="Sub-recipes" value={subs.length} /><Stat label="Brands" value={brands.length} /></div>
    <div className="grid md:grid-cols-2 gap-16 mt-10">
      <section><div className="flex justify-between micro border-b border-ink pb-1"><span className="text-ink">Imports</span><a href="/admin/imports/new" className="text-signal">+ New import</a></div>{imports.length ? <ul>{imports.map(i => <li key={i.id} className="py-3 border-b border-rule flex justify-between"><span>{i.file || i.tab || i.kind || 'import'}</span><span className="micro">{i.status} · {fmtDate(i.created_at)}</span></li>)}</ul> : <p className="text-mute mt-3">No imports yet.</p>}</section>
      <section><Head left="Needs attention" /><ul>
        <Row a={`${empty} dish templates still empty`} b="Admin drafts · hidden from chefs" /><Row a={`${noMethod} published dishes have no method yet`} b="Chefs see “Method not yet added”" /><Row a={`Rate basis unconfirmed for ${unconf} ingredients`} b="Costs stay off until you confirm per pack / per unit" /></ul>
        <div className="mt-6"><div className="micro">Chef-test enrichment</div><div className="text-2xl num mt-1">{tests.filter(t => t.status === 'enriched').length} / {dishes.length}</div></div></section></div></Page><Foot note={dishes.some(d => d.isSample) ? 'Sample data' : ''} /></div>);
}
