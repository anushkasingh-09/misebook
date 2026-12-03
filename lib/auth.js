import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { Users, RateLimits, AuditLogs } from './repo.js';

const COOKIE = 'mb_session', CSRF = 'mb_csrf';
const secret = () => {
  const s = process.env.AUTH_SECRET || (process.env.NODE_ENV === 'production' ? null : 'dev-only-secret-change-me-dev-only-secret');
  if (!s || s.length < 24) throw new Error('AUTH_SECRET must be set (24+ characters)');
  return new TextEncoder().encode(s);
};
const secure = () => process.env.NODE_ENV === 'production';
export const hash = (pw) => bcrypt.hash(pw, 12);
export const verify = (pw, h) => bcrypt.compare(pw, h);
export const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
export const passwordOk = (pw) => typeof pw === 'string' && pw.length >= 10 && pw.length <= 200;

export async function startSession(user) {
  const token = await new SignJWT({ sub: user.id, role: user.role }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('7d').sign(secret());
  const c = cookies();
  c.set(COOKIE, token, { httpOnly: true, secure: secure(), sameSite: 'lax', path: '/', maxAge: 7 * 86400 });
  c.set(CSRF, crypto.randomBytes(24).toString('hex'), { httpOnly: false, secure: secure(), sameSite: 'lax', path: '/', maxAge: 7 * 86400 });
}
export function endSession() { const c = cookies(); c.delete(COOKIE); c.delete(CSRF); c.delete('mb_outlets'); }

export async function currentUser() {
  const t = cookies().get(COOKIE)?.value; if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, secret());
    const u = await Users.get(payload.sub);
    return u && u.active ? u : null;
  } catch { return null; }
}
export const isAdmin = (u) => u?.role === 'admin';
// Brand scope: admins see every brand; chefs only assigned brands (none assigned = nothing).
export const brandScope = (u, allBrandIds) => (isAdmin(u) ? allBrandIds : (u.brandIds ?? []));
export const canSeeCosts = (u) => isAdmin(u) || !!u?.canSeeCosts;

export function clientIp() { const h = headers(); return (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'local'; }
export function csrfOk(req) {
  const c = req.cookies.get(CSRF)?.value, h = req.headers.get('x-csrf-token');
  return !!c && !!h && c.length === h.length && crypto.timingSafeEqual(Buffer.from(c), Buffer.from(h));
}
export async function audit(type, { email, userId, meta } = {}) {
  await AuditLogs.insert({ type, email: email ?? null, userId: userId ?? null, ip: clientIp(), meta: meta ?? null });
}
// Rate limit with lockout backoff: `max` hits per window, then lock for 2^strikes minutes (capped at 60).
export async function rateLimit(key, { max = 5, windowSec = 900 } = {}) {
  const now = Date.now();
  let r = await RateLimits.one({ key });
  if (!r) r = await RateLimits.insert({ key, count: 0, windowStart: new Date(now).toISOString(), strikes: 0 });
  if (r.lockUntil && new Date(r.lockUntil).getTime() > now) return { ok: false, retryAfter: Math.ceil((new Date(r.lockUntil).getTime() - now) / 1000) };
  const fresh = now - new Date(r.windowStart).getTime() > windowSec * 1000;
  const count = fresh ? 1 : r.count + 1;
  if (count > max) {
    const strikes = r.strikes + 1, lock = Math.min(60, 2 ** strikes) * 60 * 1000;
    await RateLimits.update(r.id, { count: 0, strikes, lockUntil: new Date(now + lock).toISOString(), windowStart: new Date(now).toISOString() });
    return { ok: false, retryAfter: Math.ceil(lock / 1000) };
  }
  await RateLimits.update(r.id, { count, windowStart: fresh ? new Date(now).toISOString() : r.windowStart, lockUntil: null });
  return { ok: true };
}
export const rateReset = async (key) => { const r = await RateLimits.one({ key }); if (r) await RateLimits.update(r.id, { count: 0, strikes: 0, lockUntil: null }); };

// Outlet unlock: a signed cookie listing the outlets this chef has unlocked with the 4-digit pass.
const OUTLETS = 'mb_outlets';
export async function unlockedOutletIds(user) {
  const t = cookies().get(OUTLETS)?.value; if (!t || !user) return [];
  try { const { payload } = await jwtVerify(t, secret()); return payload.uid === user.id && Array.isArray(payload.ids) ? payload.ids : []; } catch { return []; }
}
export async function setUnlockedOutlets(user, ids) {
  const token = await new SignJWT({ uid: user.id, ids }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('12h').sign(secret());
  cookies().set(OUTLETS, token, { httpOnly: true, secure: secure(), sameSite: 'lax', path: '/', maxAge: 12 * 3600 });
}
