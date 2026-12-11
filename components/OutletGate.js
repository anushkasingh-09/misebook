'use client';
import { useState, useEffect, useRef } from 'react';
import { api } from './Forms.js';
const PHOTOS = ['/img/outlet-1.jpg', '/img/outlet-2.jpg', '/img/outlet-3.jpg', '/img/outlet-4.jpg'];
// Outlet buttons shown at the top of the home page. Locked outlets ask for their 4-digit pass.
export default function OutletGate({ outlets, admin }) {
  const [sel, setSel] = useState(null), [pin, setPin] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const box = useRef(null);
  useEffect(() => { if (sel && box.current) box.current.focus(); }, [sel]);
  useEffect(() => {
    if (!sel) return;
    const esc = (e) => { if (e.key === 'Escape') setSel(null); };
    window.addEventListener('keydown', esc); return () => window.removeEventListener('keydown', esc);
  }, [sel]);
  async function unlock() {
    if (pin.length !== 4) { setErr('Enter the 4-digit pass'); return; }
    setBusy(true); setErr('');
    try { await api('/api/outlets/unlock', 'POST', { brandId: sel.id, pin }); location.reload(); } catch (e) { setErr(e.message || 'Wrong pass'); setPin(''); setBusy(false); }
  }
  async function lock(id) { await api('/api/outlets/unlock', 'DELETE', { brandId: id }); location.reload(); }
  return (<div className="mb-8">
    <div className="sec-head mb-3"><span>Your outlets</span><span>{outlets.filter(o => o.unlocked).length} of {outlets.length} open</span></div>
    <div className="outlet-grid">
      {outlets.map((o, i) => { const open = o.unlocked;
        return (<button key={o.id} onClick={() => { if (!open) { setSel(o); setPin(''); setErr(''); } }}
          className={`outlet${open ? ' is-open' : ''}`} aria-label={`${o.name} · ${open ? 'open' : 'locked, enter pass'}`}>
          <img className="outlet__media" src={PHOTOS[i % PHOTOS.length]} alt="" />
          <span className="outlet__scrim" />
          <span className={`outlet__badge${open ? ' outlet__badge--open' : ''}`}>{open ? 'Open' : 'Locked'}</span>
          <span className="outlet__body">
            <span className="outlet__name">{o.name}</span>
            <span className="outlet__state">{open ? (admin ? 'Open · admin access' : 'Unlocked for service') : 'Tap to enter the 4-digit pass'}</span>
          </span>
        </button>); })}
    </div>
    {!admin && outlets.some(o => o.unlocked) && <button className="btn btn-quiet btn-sm mt-4" onClick={() => lock()}>Lock all outlets</button>}
    {sel && <div className="dialog-backdrop" onClick={() => setSel(null)}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="unlock-title" onClick={e => e.stopPropagation()}>
        <div className="micro">Unlock outlet</div>
        <h3 id="unlock-title" className="text-2xl font-semibold mt-1 mb-5">{sel.name}</h3>
        <label className="micro auth__label" htmlFor="outlet-pass">4-digit pass</label>
        <input id="outlet-pass" ref={box} type="password" inputMode="numeric" autoComplete="off" maxLength={4} value={pin}
          onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))} onKeyDown={e => e.key === 'Enter' && unlock()}
          placeholder="••••" className="pass-input" />
        {!sel.hasPin && <p className="text-sm text-mute mt-3">No pass is set for this outlet yet. Ask an admin.</p>}
        {err && <p role="alert" className="alert-warm text-sm mt-3">{err}</p>}
        <div className="flex gap-3 mt-6"><button disabled={busy} onClick={unlock} className="btn btn-accent flex-1">{busy ? 'Opening…' : 'Unlock'}</button><button onClick={() => setSel(null)} className="btn btn-quiet">Cancel</button></div>
      </div></div>}
  </div>);
}
