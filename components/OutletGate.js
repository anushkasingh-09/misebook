'use client';
import { useState } from 'react';
import { api } from './Forms.js';
// Outlet buttons shown at the top of the home page. Locked outlets ask for their 4-digit pass.
export default function OutletGate({ outlets, admin }) {
  const [sel, setSel] = useState(null), [pin, setPin] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  async function unlock() {
    if (pin.length !== 4) { setErr('Enter the 4-digit pass'); return; }
    setBusy(true); setErr('');
    try { await api('/api/outlets/unlock', 'POST', { brandId: sel.id, pin }); location.reload(); } catch (e) { setErr(e.message || 'Wrong pass'); setPin(''); setBusy(false); }
  }
  async function lock(id) { await api('/api/outlets/unlock', 'DELETE', { brandId: id }); location.reload(); }
  return (<div className="mb-10"><div className="micro mb-3">Your outlets</div>
    <div className="flex flex-wrap gap-3">{outlets.map(o => { const open = o.unlocked;
      return (<button key={o.id} onClick={() => { if (!open) { setSel(o); setPin(''); setErr(''); } }} className={`px-6 py-4 border text-left min-w-[11rem] ${open ? 'border-signal bg-white' : 'border-ink hover:bg-white'}`}>
        <span className="block text-lg font-semibold">{o.name}</span><span className="micro">{open ? (admin ? 'Open (admin)' : 'Unlocked') : 'Locked · enter pass'}</span></button>); })}</div>
    {!admin && outlets.some(o => o.unlocked) && <button className="micro underline mt-3" onClick={() => lock()}>Lock all outlets</button>}
    {sel && <div role="dialog" aria-label={`Unlock ${sel.name}`} className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setSel(null)}>
      <div className="bg-paper bg-white p-8 w-80" onClick={e => e.stopPropagation()}>
        <div className="micro">Unlock outlet</div><h3 className="text-2xl font-semibold mb-4">{sel.name}</h3>
        <input autoFocus type="password" inputMode="numeric" autoComplete="off" maxLength={4} value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))} onKeyDown={e => e.key === 'Enter' && unlock()} placeholder="••••" className="w-full border-b-2 border-ink text-3xl tracking-[0.5em] text-center py-2 outline-none" />
        {!sel.hasPin && <p className="text-sm text-mute mt-3">No pass is set for this outlet yet. Ask an admin.</p>}
        {err && <p role="alert" className="text-sm text-signal mt-3">{err}</p>}
        <div className="flex gap-3 mt-6"><button disabled={busy} onClick={unlock} className="bg-signal text-white px-5 py-2">Unlock</button><button onClick={() => setSel(null)} className="text-mute">Cancel</button></div></div></div>}
  </div>);
}
