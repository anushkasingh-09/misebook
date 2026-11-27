import { z } from 'zod';
import { route, json, httpError } from '../../../../../lib/api.js';
import { ImportLogs } from '../../../../../lib/repo.js';
import { commitPlan } from '../../../../../lib/importer.js';
import { audit } from '../../../../../lib/auth.js';
export const POST = route(async (req, { user }) => {
  const d = z.object({ importId: z.string().uuid(), decisions: z.record(z.enum(['skip', 'new', 'update'])).default({}) }).parse(await req.json());
  const log = await ImportLogs.get(d.importId); if (!log || log.status !== 'preview') throw httpError(400, 'Run a dry run first (this preview was already committed or does not exist).');
  const res = await commitPlan(log.payload, { brandId: log.brandId, userId: user.id, decisions: d.decisions, importId: log.id });
  await audit('import_commit', { userId: user.id, meta: { id: log.id } }); return json({ report: res, flagged: log.flagged });
}, { role: 'admin' });
