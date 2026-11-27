import { notFound } from 'next/navigation';
import { needUser } from '../../../lib/guard.js';
import { getDishFor } from '../../../lib/scope.js';
import { ChefTests } from '../../../lib/repo.js';
import Service from './Service.js';
export const dynamic = 'force-dynamic';
export default async function Page({ params }) {
  const u = await needUser(); const d = await getDishFor(u, params.id).catch(() => null); if (!d) notFound();
  const ct = await ChefTests.one({ dishId: d.id }); const fromTest = !(d.steps || []).length && ct && ct.status === 'enriched';
  const steps = fromTest ? ct.method.map((text) => ({ text })) : d.steps || [];
  return <Service start={u.resume?.dishId === d.id ? u.resume.step : 0} dish={{ id: d.id, name: d.name, lines: d.lines || [], steps }} source={fromTest ? 'Chef-test method' : null} />;
}
