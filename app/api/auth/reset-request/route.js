import crypto from 'node:crypto';
import { json } from '../../../../lib/api.js';
import { Users, ResetTokens } from '../../../../lib/repo.js';
import { sha, rateLimit, audit, clientIp } from '../../../../lib/auth.js';
async function sendMail(to, link) {
  if (process.env.RESEND_API_KEY && process.env.MAIL_FROM) {
    await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ from: process.env.MAIL_FROM, to, subject: 'Reset your MiseBook password', text: `Use this link within 30 minutes to set a new password:\n${link}\n\nIf you did not ask for this, ignore this email.` }) });
  } else console.info('[mail not configured] password reset link generated for', to); // link is never logged
}
export async function POST(req) {
  const { email = '' } = await req.json().catch(() => ({})); const e = String(email).trim().toLowerCase();
  const rl = await rateLimit(`reset:${clientIp()}`, { max: 5, windowSec: 900 });
  const neutral = json({ ok: true, message: 'If that email has an account, a reset link is on its way.' });
  if (rl && rl.blocked) return neutral;
  const u = e ? await Users.one({ email: e }) : null;
  if (u && u.active) {
    const raw = crypto.randomBytes(32).toString('base64url');
    await ResetTokens.insert({ userId: u.id, tokenHash: sha(raw), expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString() });
    const base = process.env.APP_URL || `https://${req.headers.get('host')}`;
    await sendMail(u.email, `${base}/reset?token=${raw}`); await audit('reset_requested', { userId: u.id, email: e });
  }
  return neutral; // same response whether or not the account exists
}
