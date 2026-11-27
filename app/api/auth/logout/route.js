import { json } from '../../../../lib/api.js';
import { endSession } from '../../../../lib/auth.js';
export async function POST() { endSession(); return json({ ok: true }); }
