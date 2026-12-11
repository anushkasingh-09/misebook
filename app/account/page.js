import { needUser } from '../../lib/guard.js'; import Nav from '../../components/Nav.js'; import { Foot } from '../../components/Shell.js'; import AccountForm from '../../components/AccountForm.js'; import SignOut from '../../components/SignOut.js';
import { scopedBrands } from '../../lib/scope.js'; import { Brands } from '../../lib/repo.js'; import { canSeeCosts } from '../../lib/auth.js';
export const dynamic = 'force-dynamic';
const Row = ({ a, b }) => <li className="flex justify-between items-center gap-4 py-3"><span>{a}</span><span className="micro">{b}</span></li>;
export default async function P() { const u = await needUser(); const bs = await scopedBrands(u); const all = await Brands.find({}); const mine = new Set(bs.map(b => b.id));
  return <div><Nav user={u} active="/account" /><main className="sheet">
    <header className="page-head"><div><div className="micro">Account</div><h1 className="page-title">{u.name || u.email}</h1><p className="page-sub">{u.email} · {u.role}</p></div></header>
    <div className="grid md:grid-cols-2 gap-8 mt-9">
      <section>
        <div className="sec-head"><span>Assigned brands</span><span>Set by an admin</span></div>
        <ul className="list-clean">{all.map(b => <Row key={b.id} a={b.name} b={mine.has(b.id) ? 'Access' : 'No access'} />)}</ul>
        <div className="sec-head mt-8"><span>Your access</span><span /></div>
        <ul className="list-clean"><Row a="Recipes and methods" b="Read only" /><Row a="Purchase rates and costs" b={canSeeCosts(u) ? 'Visible' : 'Hidden'} /></ul>
      </section>
      <section className="panel">
        <div className="micro mb-4">Security</div>
        <AccountForm />
        <div className="mt-6 pt-6" style={{ borderTop: '1px solid var(--line)' }}><SignOut /></div>
      </section>
    </div>
  </main><Foot /></div>; }
