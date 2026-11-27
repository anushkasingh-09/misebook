import { json } from '../../../../lib/api.js';
import { Users, ResetTokens, query } from '../../../../lib/repo.js';
import { sha, hash, passwordOk, audit, rateLimit, clientIp } from '../../../../lib/auth.js';
export async function POST(req) {
  const { token = '', password = '' } = await req.json().catch(() => ({}));
  const rl = await rateLimit(`resetc:${clientIp()}`, { max: 10, windowSec: 900 }); if (rl && rl.blocked) return json({ error: 'Too many attempts. Try later.' }, 429);
  if (!passwordOk(password)) return json({ error: 'Password must be at least 10 characters.' }, 400);
  const t = await ResetTokens.one({ tokenHash: sha(String(token)) });
  if (!t || t.used || new Date(t.expiresAt) < new Date()) return json({ error: 'This reset link is invalid or has expired.' }, 400);
  await ResetTokens.update(t.id, { used: true }); await Users.update(t.userId, { passwordHash: await hash(password) });
  await query('update reset_tokens set used = true where user_id = $1', [t.userId]); await audit('password_reset', { userId: t.userId });
  return json({ ok: true });
}
