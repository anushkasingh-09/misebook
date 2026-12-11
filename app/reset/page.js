'use client';
import { useState } from 'react';
export default function Reset() {
  const token = typeof window !== 'undefined' ? new URLSearchParams(location.search).get('token') : null;
  const [msg, setMsg] = useState(''), [done, setDone] = useState(false);
  async function go(ev) { ev.preventDefault(); const f = new FormData(ev.target); setMsg('');
    const r = await fetch(token ? '/api/auth/reset-confirm' : '/api/auth/reset-request', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(token ? { token, password: f.get('password') } : { email: f.get('email') }) });
    const j = await r.json(); if (r.ok) { setDone(true); setMsg(token ? 'Password updated. You can sign in now.' : j.message); } else setMsg(j.error); }
  return (<main className="auth">
    <section className="auth__media">
      <img src="/img/login-hero.jpg" alt="A laid restaurant table" />
      <div className="auth__scrim" />
      <div className="auth__brand"><a href="/login" style={{ color: 'inherit', textDecoration: 'none' }}>MiseBook<span>.</span></a></div>
      <div className="auth__copy"><h1>Get back into the book.</h1><p>Reset your password and pick up where the kitchen left off.</p></div>
    </section>
    <section className="auth__panel">
      <form onSubmit={go} className="auth__card neu">
        <div className="micro">Account recovery</div>
        <h2 className="mt-1 mb-2">{token ? 'Set a new password' : 'Reset your password'}</h2>
        <p className="text-sm text-mute mb-6">{token ? 'Choose a new password of at least 10 characters.' : "We'll email a reset link. Accounts are created by your admin."}</p>
        {!done && <div>
          <label className="micro auth__label">{token ? 'New password' : 'Email'}</label>
          {token ? <input name="password" type="password" minLength={10} required className="mb-6" /> : <input name="email" type="email" required className="mb-6" />}
          <button className="btn btn-accent btn-lg w-full">{token ? 'Update password' : 'Send reset link'}</button>
        </div>}
        {msg && <p role="status" className="alert-warm text-sm mt-6">{msg}</p>}
        <a href="/login" className="btn btn-ghost mt-6">← Back to sign in</a>
      </form>
    </section>
  </main>);
}
