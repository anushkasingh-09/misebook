import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { currentUser, csrfOk, isAdmin } from './auth.js';
export const json = (data, status = 200) => NextResponse.json(data, { status });
// role: 'any' (signed-in), 'admin'. Mutations need the CSRF header. Brand scope is re-checked inside handlers via scoped queries.
export function route(handler, { role = 'any', csrf = true } = {}) {
  return async (req, ctx) => {
    try {
      const user = await currentUser();
      if (!user) return json({ error: 'Not signed in' }, 401);
      if (role === 'admin' && !isAdmin(user)) return json({ error: 'Admins only' }, 403);
      if (csrf && !['GET', 'HEAD'].includes(req.method) && !csrfOk(req)) return json({ error: 'CSRF check failed' }, 403);
      return await handler(req, { user, params: ctx?.params ?? {} });
    } catch (e) {
      if (e instanceof ZodError) return json({ error: 'Invalid input', issues: e.issues.map((i) => `${i.path.join('.')}: ${i.message}`) }, 400);
      if (e?.status) return json({ error: e.message }, e.status);
      console.error(e); return json({ error: 'Server error' }, 500);
    }
  };
}
export const httpError = (status, message) => Object.assign(new Error(message), { status });
