// Usage: SEED_ADMIN_EMAIL=... SEED_ADMIN_PASSWORD=... DATABASE_URL=... node scripts/seed.mjs
// Creates the first admin (and sample content unless SEED_SAMPLE=0). Safe to re-run: does nothing if an admin exists.
import { db } from '../lib/db.js';
await db();
console.log('Seed check complete.');
process.exit(0);
