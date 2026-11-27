'use client';
import { useState } from 'react';
export default function Reset() {
  const token = typeof window !== 'undefined' ? new URLSearchParams(location.search).get('token') : null;
  const [msg, setMsg] = useState(''), [done, setDone] = useState(false);
  async function go(ev) { ev.preventDefault(); const f = new FormData(ev.target); setMsg('');
    const r = await fetch(token ? '/api/auth/reset-confirm' : '/api/auth/reset-request', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(token ? { token, password: f.get('password') } : { email: f.get('email') }) });
    const j = await r.json(); if (r.ok) { setDone(true); setMsg(token ? 'Password updated. You can sign in now.' : j.message); } else setMsg(j.error); }
  return (<main className="min-h-screen grid md:grid-cols-2"><section className="bg-dark text-white p-10 md:p-16 flex flex-col justify-between"><div className="flex justify-between"><a href="/login" className="text-xl font-semibold">MiseBook<span className="text-signal">.</span></a><span className="micro text-white/50">Group recipe platform</span></div>
    <div><div className="micro text-white/50 mb-4">Recipe · Ingredient · Import</div><h1 className="text-5xl md:text-6xl font-semibold leading-[1.02] tracking-tight">The book every kitchen cooks from<span className="text-signal">.</span></h1></div><img src="/img/login.jpg" alt="Illustrative kitchen photo" className="w-full max-w-md opacity-90" /></section>
    <section className="flex items-center p-10 md:p-16"><form onSubmit={go} className="w-full max-w-sm"><h2 className="text-3xl font-semibold mb-2">{token ? 'Set a new password' : 'Reset your password'}</h2>
    <p className="text-sm text-mute mb-8">{token ? 'Choose a new password of at least 10 characters.' : "We'll email a reset link. Accounts are created by your admin."}</p>
    {!done && <><label className="micro block mb-1">{token ? 'New password' : 'Email'}</label>{token ? <input name="password" type="password" minLength={10} required className="w-full border-b border-rule bg-transparent py-2 mb-6 outline-none" /> : <input name="email" type="email" required className="w-full border-b border-rule bg-transparent py-2 mb-6 outline-none" />}<button className="w-full bg-signal text-white py-3 font-medium">{token ? 'Update password' : 'Send reset link'}</button></>}
    {msg && <p role="status" className="mt-6 bg-[#fbe9e4] border-l-2 border-signal px-4 py-3 text-sm">{msg}</p>}<a href="/login" className="block mt-6 text-sm">← Back to sign in</a></form></section></main>);
}
