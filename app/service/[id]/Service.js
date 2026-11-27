'use client';
import { useState } from 'react';
const csrf = () => (document.cookie.match(/mb_csrf=([^;]+)/) || [])[1] || '';
const remember = (id, step) => fetch('/api/resume', { method: 'PUT', headers: { 'content-type': 'application/json', 'x-csrf-token': csrf() }, body: JSON.stringify({ dishId: id, step }) }).catch(() => {});
const words = (t) => t.toLowerCase();
export default function Service({ dish, source, start = 0 }) {
  const n = dish.steps.length; const [i, setI] = useState(Math.min(start, Math.max(n - 1, 0)));
  const go = (k) => { setI(k); remember(dish.id, k); };
  if (!n) return <main className="min-h-screen bg-dark text-white p-10"><a href={`/dish/${dish.id}`} className="micro text-white/60">← Exit</a><h1 className="text-4xl mt-10">{dish.name}</h1><p className="text-white/60 mt-4">Method not yet added, so there are no steps to cook from.</p></main>;
  const text = dish.steps[i].text; const uses = dish.lines.filter(l => words(text).includes(words(l.name).split(',')[0].split(' ').slice(-1)[0])).slice(0, 4);
  const showUses = uses.length ? uses : [];
  return (<main className="min-h-screen bg-dark text-white px-6 md:px-14 py-6 flex flex-col max-w-3xl mx-auto">
    <div className="flex justify-between micro text-white/60"><span>{dish.name}{source ? ' · ' + source : ''}</span><a href={`/dish/${dish.id}`}>Exit</a></div>
    <div className="flex items-center gap-1 mt-4">{dish.steps.map((_, k) => <i key={k} className={`h-0.5 flex-1 ${k <= i ? 'bg-signal' : 'bg-white/20'}`} />)}</div>
    <div className="flex-1 flex flex-col justify-center relative py-10"><div className="absolute right-0 top-4 text-[11rem] font-semibold text-white/[.07] leading-none select-none">{String(i + 1).padStart(2, '0')}</div>
      <div className="micro text-white/50 mb-4 relative">Step {i + 1} of {n}</div>
      <p className="relative text-3xl md:text-5xl font-semibold leading-tight">{text}</p>
      {showUses.length > 0 && <div className="relative mt-12 border-t border-white/20 pt-4"><div className="micro text-white/50 mb-3">This step uses</div><div className="flex flex-wrap gap-10">{showUses.map((l, k) => <div key={k}><div className="text-3xl font-mono num">{l.qty ?? '—'} <span className="text-base text-white/60">{l.unit || ''}</span></div><div className="micro text-white/50 mt-1">{l.name}</div></div>)}</div></div>}</div>
    <div className="micro text-white/50 mb-4">{i + 1 < n ? 'Next: ' + dish.steps[i + 1].text.slice(0, 60) : 'Last step'}</div>
    <div className="grid grid-cols-2 gap-3"><button disabled={i === 0} onClick={() => go(i - 1)} className="border border-white/25 py-4 disabled:opacity-30">Back</button>
      <button onClick={() => (i + 1 < n ? go(i + 1) : (location.href = `/dish/${dish.id}`))} className="bg-signal py-4 font-medium">{i + 1 < n ? 'Next' : 'Done'}</button></div></main>);
}
