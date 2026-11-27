import { notFound } from 'next/navigation';
import { needAdmin } from '../../../../lib/guard.js';
import { Ingredients, Dishes } from '../../../../lib/repo.js';
import Nav from '../../../../components/Nav.js'; import { Page, Head } from '../../../../components/Ui.js'; import { Foot, Crumbs } from '../../../../components/Shell.js'; import { IngredientEditor } from '../../../../components/Forms.js';
export const dynamic = 'force-dynamic';
export default async function P({ params }) { const u = await needAdmin(); const i = await Ingredients.get(params.id); if (!i) notFound();
  const used = (await Dishes.find({})).filter(d => (d.lines || []).some(l => (l.name || '').toLowerCase() === i.name.toLowerCase()));
  return <div><Nav user={u} active="/admin/ingredients" /><Page eyebrow={i.section || 'Ingredient'} title={i.name} sub="Rate basis must be confirmed before costs appear"><Crumbs items={[{ href: '/admin/ingredients', label: '← Ingredients' }]} />
    <div className="grid md:grid-cols-2 gap-14"><section><Head left="Purchase and yield" right="Admin only" /><div className="mt-4"><IngredientEditor ing={{ id: i.id, purchaseUnit: i.purchaseUnit, packSize: i.packSize, rate: i.rate, yieldPct: i.yieldPct, basis: i.basis }} /></div></section>
      <section><Head left="Used in" right={`${used.length} dishes`} /><ul>{used.map(d => <li key={d.id} className="border-b border-rule"><a href={`/admin/dishes/${d.id}`} className="flex justify-between py-3 hover:bg-white"><span>{d.name}</span><span className="micro">{d.status}</span></a></li>)}</ul>{!used.length && <p className="text-mute mt-3">Not used in any dish yet.</p>}
        <div className="mt-8"><Head left="Conversions" right="Exact only" /><p className="text-sm text-mute mt-3">Only exact unit conversions are applied (for example g and kg, ml and l). Cross-family conversions such as cups to grams are never guessed.</p></div></section></div></Page><Foot note={i.isSample ? 'Sample data' : ''} /></div>; }
