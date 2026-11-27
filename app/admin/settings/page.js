import { needAdmin } from '../../../lib/guard.js';
import { CONVERSIONS } from '../../../lib/units.js';
import Nav from '../../../components/Nav.js'; import { Page, Head } from '../../../components/Ui.js'; import { Foot } from '../../../components/Shell.js';
export const dynamic = 'force-dynamic';
const Row = ({ a, b }) => <div className="flex justify-between border-b border-rule py-3"><span>{a}</span><span className="micro">{b}</span></div>;
export default async function P() {
  const u = await needAdmin(); const ai = !!process.env.GEMINI_API_KEY, g = !!(process.env.GOOGLE_CSE_KEY && process.env.GOOGLE_CSE_CX), sa = !!process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL, mail = !!process.env.RESEND_API_KEY;
  return (<div><Nav user={u} active="/admin/settings" /><Page eyebrow="Settings" title="House rules" sub="Units, costing off until rate basis confirmed, integrations; dark theme is service mode only"><div className="max-w-2xl">
    <Head left="Units & conversions" /><Row a="Automatic conversions" b="Exact only: g/kg, ml/ltr" /><Row a="Source quantities" b="Stored verbatim, always shown as recorded" />
    <div className="mt-8"><Head left="Costing" /></div><div className="bg-[#fbe9e4] border-l-2 border-signal p-4 mt-3"><div className="font-semibold">Rate basis must be confirmed per ingredient</div><p className="text-sm mt-1">The sheets record rates but not whether they are per pack or per unit, and pack sizes differ by item. Costs stay off for each ingredient until its basis, pack size, rate and yield are confirmed. Blank or error cells are never treated as zero.</p><a href="/admin/ingredients" className="micro text-signal block mt-2">Set basis per ingredient →</a></div>
    <div className="mt-8"><Head left="Integrations" /></div><Row a="Google Sheets import" b={sa ? 'Configured' : 'Not configured · .xlsx upload works'} /><Row a="Google image search (reference photos)" b={g ? 'Configured' : 'Not configured'} /><Row a="AI plating concepts (Gemini)" b={ai ? 'Configured' : 'Not configured'} /><Row a="Password reset email" b={mail ? 'Configured' : 'Not configured'} /><p className="text-sm text-mute mt-2">AI image generation is for plating concepts only and always labeled. AI-drafted methods appear only as separate, labeled chef-test versions; source recipe facts are never altered.</p>
    <div className="mt-8"><Head left="Appearance" /></div><Row a="Dark mode" b="Service mode only" /><p className="text-sm text-mute mt-2">A dark admin theme is not part of this design.</p></div></Page><Foot /></div>);
}
