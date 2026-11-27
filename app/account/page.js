import { needUser } from '../../lib/guard.js'; import Nav from '../../components/Nav.js'; import { Foot } from '../../components/Shell.js'; import AccountForm from '../../components/AccountForm.js';
import { scopedBrands } from '../../lib/scope.js'; import { Brands } from '../../lib/repo.js'; import { canSeeCosts } from '../../lib/auth.js';
export const dynamic = 'force-dynamic';
const Row = ({ a, b }) => <div className="flex justify-between border-b border-rule py-3"><span>{a}</span><span className="micro">{b}</span></div>;
export default async function P() { const u = await needUser(); const bs = await scopedBrands(u); const all = await Brands.find({}); const mine = new Set(bs.map(b => b.id));
  return <div><Nav user={u} active="/account" /><main className="max-w-6xl mx-auto px-6 py-10"><div className="micro">Account</div><h1 className="text-5xl font-semibold mt-2">{u.name || u.email}<span className="text-signal">.</span></h1><p className="micro mt-2">{u.email} · {u.role}</p>
    <div className="grid md:grid-cols-2 gap-14 mt-10"><section><div className="flex justify-between micro border-b border-ink pb-1"><span className="text-ink">Assigned brands</span><span>Set by an admin</span></div>{all.map(b => <Row key={b.id} a={b.name} b={mine.has(b.id) ? 'Access' : 'No access'} />)}
      <div className="flex justify-between micro border-b border-ink pb-1 mt-8"><span className="text-ink">Your access</span></div><Row a="Recipes and methods" b="Read only" /><Row a="Purchase rates and costs" b={canSeeCosts(u) ? 'Visible' : 'Hidden'} /></section>
      <section><div className="micro border-b border-ink pb-1 text-ink mb-4">Security</div><AccountForm /></section></div></main><Foot /></div>; }
