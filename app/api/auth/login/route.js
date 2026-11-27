import { NextResponse } from 'next/server';
import { json } from '../../../../lib/api.js';
import { Users } from '../../../../lib/repo.js';
import { verify, startSession, rateLimit, rateReset, audit, clientIp } from '../../../../lib/auth.js';
async function attempt(email, password) {
  const e = String(email).trim().toLowerCase(), key = `login:${clientIp()}:${e}`;
  const rl = await rateLimit(key);
  if (rl && rl.blocked) return { ok: false, status: 429, error: 'Too many attempts. Try again later.' };
  const u = await Users.one({ email: e });
  if (!u || !u.active || !(await verify(String(password), u.passwordHash))) { await audit('login_failed', { email: e }); return { ok: false, status: 401, error: 'Email or password is incorrect.' }; }
  await rateReset(key); await startSession(u); await audit('login', { email: e, userId: u.id });
  return { ok: true };
}
export async function POST(req) {
  const isForm = (req.headers.get('content-type') || '').includes('form');
  const body = isForm ? Object.fromEntries(await req.formData().catch(() => new FormData())) : await req.json().catch(() => ({}));
  const r = await attempt(body.email ?? '', body.password ?? '');
  if (!isForm) return r.ok ? json({ ok: true }) : json({ error: r.error }, r.status);
  // No-JS path: works even before the page's scripts finish loading on a slow connection.
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  const proto = req.headers.get('x-forwarded-proto') || (/^(localhost|127\.)/.test(host || '') ? 'http' : 'https');
  return NextResponse.redirect(new URL(r.ok ? '/' : '/login?error=1', `${proto}://${host}`), 303);
}
