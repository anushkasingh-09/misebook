'use client';
import { useState } from 'react';
export default function Login() {
  const [err, setErr] = useState(typeof window !== 'undefined' && location.search.includes('error') ? 'Email or password is incorrect.' : ''), [busy, setBusy] = useState(false);
  async function submit(ev) { ev.preventDefault(); setBusy(true); setErr('');
    const f = new FormData(ev.target);
    const r = await fetch('/api/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: f.get('email'), password: f.get('password') }) });
    if (r.ok) location.href = '/'; else { setErr((await r.json()).error || 'Sign in failed'); setBusy(false); } }
  return (<main className="min-h-screen grid md:grid-cols-2">
    <section className="bg-dark text-white p-10 md:p-16 flex flex-col justify-between">
      <div className="text-xl font-semibold">MiseBook<span className="text-signal">.</span></div>
      <div><h1 className="text-5xl md:text-6xl font-semibold leading-[1.02] tracking-tight">The book every kitchen cooks from<span className="text-signal">.</span></h1>
        <p className="mt-6 text-white/60 max-w-md">Every dish, sub-recipe and ingredient, exactly as the kitchen writes it. Search once, cook from one source.</p></div>
      <img src="/img/login.jpg" alt="Illustrative kitchen photo" className="w-full max-w-md opacity-90"/>
    </section>
    <section className="flex items-center p-10 md:p-16"><form method="post" action="/api/auth/login" onSubmit={submit} className="w-full max-w-sm">
      <div className="micro mb-3">Sign in</div><h2 className="text-3xl font-semibold mb-8">Welcome back</h2>
      <label className="micro block mb-1">Email</label><input name="email" type="email" autoCapitalize="none" autoCorrect="off" autoComplete="username" required className="w-full border-b border-rule bg-transparent py-2 mb-6 outline-none focus:border-ink"/>
      <label className="micro block mb-1">Password</label><input name="password" type="password" autoCapitalize="none" autoComplete="current-password" required className="w-full border-b border-rule bg-transparent py-2 mb-6 outline-none focus:border-ink"/>
      {err && <p role="alert" className="bg-[#FBE9E2] text-signal text-sm px-3 py-2 mb-5">{err === 'Email or password is incorrect.' ? "That email and password don't match. Try again or reset your password." : err}</p>}
      <button disabled={busy} className="w-full bg-signal text-white py-3 font-medium">{busy ? 'Signing in…' : 'Sign in'}</button>
      <p className="text-sm text-mute mt-6 flex justify-between"><span>Forgot your password?</span> <a href="/reset" className="text-signal">Reset it</a></p><p className="micro mt-10">Accounts are created by your admin. This sign-in is for chefs and admins only.</p>
    </form></section></main>);
}
