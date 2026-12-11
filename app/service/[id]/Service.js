'use client';
import { useState } from 'react';
const csrf = () => (document.cookie.match(/mb_csrf=([^;]+)/) || [])[1] || '';
const remember = (id, step) => fetch('/api/resume', { method: 'PUT', headers: { 'content-type': 'application/json', 'x-csrf-token': csrf() }, body: JSON.stringify({ dishId: id, step }) }).catch(() => {});
const words = (t) => t.toLowerCase();
export default function Service({ dish, source, start = 0 }) {
  const n = dish.steps.length; const [i, setI] = useState(Math.min(start, Math.max(n - 1, 0)));
  const go = (k) => { setI(k); remember(dish.id, k); };
  const shell = (inner) => (
    <main className="service">
      <img className="service__media" src="/img/service-bg.jpg" alt="" />
      <div className="service__scrim" />
      {inner}
    </main>);
  if (!n) return shell(<div className="service__inner">
    <div className="flex justify-between items-center"><a href={`/dish/${dish.id}`} className="micro-d">← Exit</a><span className="micro-d">Service mode</span></div>
    <div className="flex-1 flex flex-col justify-center"><h1 className="service__step">{dish.name}</h1>
      <p className="mt-4" style={{ color: 'rgba(255,255,255,.82)' }}>Method not yet added, so there are no steps to cook from.</p></div>
    <a href={`/dish/${dish.id}`} className="btn btn-dark btn-lg w-full">Back to the dish</a>
  </div>);
  const text = dish.steps[i].text; const uses = dish.lines.filter(l => words(text).includes(words(l.name).split(',')[0].split(' ').slice(-1)[0])).slice(0, 4);
  const showUses = uses.length ? uses : [];
  return shell(<div className="service__inner">
    <div className="flex justify-between items-center gap-4">
      <span className="micro-d">{dish.name}{source ? ' · ' + source : ''}</span>
      <a href={`/dish/${dish.id}`} className="btn btn-dark btn-sm">Exit</a>
    </div>
    <div className="progress">{dish.steps.map((_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</div>
    <div className="flex-1 flex flex-col justify-center relative py-10">
      <div className="absolute right-0 top-0 select-none" style={{ fontSize: '10rem', lineHeight: 1, fontWeight: 600, color: 'rgba(255,255,255,.06)' }}>{String(i + 1).padStart(2, '0')}</div>
      <div className="micro-d mb-4 relative">Step {i + 1} of {n}</div>
      <p className="service__step relative">{text}</p>
      {showUses.length > 0 && <div className="relative mt-10 pt-5" style={{ borderTop: '1px solid rgba(255,255,255,.18)' }}>
        <div className="micro-d mb-3">This step uses</div>
        <div className="flex flex-wrap gap-8">{showUses.map((l, k) => (
          <div key={k} className="panel-inset" style={{ background: 'rgba(255,255,255,.06)', boxShadow: 'inset 3px 3px 10px rgba(0,0,0,.45), inset -2px -2px 8px rgba(255,255,255,.05)' }}>
            <div className="text-2xl font-mono num" style={{ color: '#fff' }}>{l.qty ?? '—'} <span className="micro-d" style={{ color: 'rgba(255,255,255,.75)' }}>{l.unit || ''}</span></div>
            <div className="micro-d mt-1">{l.name}</div>
          </div>))}</div>
      </div>}
    </div>
    <div className="micro-d mb-4">{i + 1 < n ? 'Next: ' + dish.steps[i + 1].text.slice(0, 60) : 'Last step'}</div>
    <div className="grid grid-cols-2 gap-3">
      <button disabled={i === 0} onClick={() => go(i - 1)} className="btn btn-dark btn-lg disabled:opacity-30">Back</button>
      <button onClick={() => (i + 1 < n ? go(i + 1) : (location.href = `/dish/${dish.id}`))} className="btn btn-accent btn-lg">{i + 1 < n ? 'Next step' : 'Done'}</button>
    </div>
  </div>);
}
