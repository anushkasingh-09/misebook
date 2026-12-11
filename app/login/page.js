'use client';
import { useState } from 'react';
export default function Login() {
  const [err, setErr] = useState(typeof window !== 'undefined' && location.search.includes('error') ? 'Email or password is incorrect.' : ''), [busy, setBusy] = useState(false);
  async function submit(ev) { ev.preventDefault(); setBusy(true); setErr('');
    const f = new FormData(ev.target);
    const r = await fetch('/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: f.get('email'), password: f.get('password') }) });
    if (r.ok) location.href = '/'; else { setErr((await r.json()).error || 'Sign in failed'); setBusy(false); } }
  return (<main className="auth">
    <section className="auth__media">
      <img src="/img/login-hero.jpg" alt="A laid restaurant table" />
      <div className="auth__scrim" />
      <div className="auth__brand">MiseBook<span>.</span></div>
      <div className="auth__copy">
        <h1>The book every kitchen cooks from.</h1>
        <p>Every dish, sub-recipe and ingredient, exactly as the kitchen writes it. Search once, cook from one source.</p>
      </div>
    </section>
    <section className="auth__panel">
      <form method="post" action="/api/auth/login" onSubmit={submit} className="auth__card neu">
        <div className="micro">Sign in</div>
        <h2 className="mt-1 mb-7">Welcome back</h2>
        <label className="micro auth__label" htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoCapitalize="none" autoCorrect="off" autoComplete="username" required className="mb-5" />
        <label className="micro auth__label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoCapitalize="none" autoComplete="current-password" required className="mb-5" />
        {err && <p role="alert" className="alert-warm text-sm mb-5">{err === 'Email or password is incorrect.' ? "That email and password don't match. Try again or reset your password." : err}</p>}
        <button disabled={busy} className="btn btn-accent btn-lg w-full">{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="text-sm text-mute mt-6 flex justify-between items-center"><span>Forgot your password?</span> <a href="/reset" className="text-signal font-medium">Reset it</a></p>
        <p className="mt-8" style={{ fontSize: '12.5px', color: 'var(--ink-3)', lineHeight: 1.5 }}>Accounts are created by your admin. This sign-in is for chefs and admins only.</p>
      </form>
    </section>
  </main>);
}
