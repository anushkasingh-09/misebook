# MiseBook

Recipe and ingredient book for restaurant kitchens. Next.js (App Router) + Tailwind, Postgres on Supabase, JWT httpOnly sessions, bcrypt, zod, CSRF on every mutation.

## Roles
- **Chef**: read-only, only published dishes in assigned brands. Costs hidden unless granted.
- **Admin**: everything, including drafts, imports, review, chef access.

## Run locally
```
npm install
cp .env.example .env.local     # fill DATABASE_URL (Supabase pooler string) and AUTH_SECRET
npm run dev
```
Without `DATABASE_URL`, local dev uses an embedded Postgres (PGlite, `.data/`), so it works with zero setup. The schema is `supabase/migrations/001_init.sql` (applied automatically on first boot; apply it in the Supabase SQL editor for a fresh project). Row level security is on with no policies: only the server connection reads data.

## First admin
Set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` and start the app (or `node scripts/seed.mjs`). Sample content (labeled SAMPLE) is only created in development or when `SEED_SAMPLE=1`.

## Importing recipes
Admin > Imports > New import: paste a `https://docs.google.com/spreadsheets/d/<id>` link or upload an `.xlsx`.
1. Share the sheet (Viewer) with `GOOGLE_SERVICE_ACCOUNT_EMAIL` and set `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`.
2. **Dry run** shows counts, name collisions, flagged cells, sub-recipe cycles. Nothing is written.
3. Choose skip / import as new / fill blanks only for each collision (default skip), then **Import**.
4. The **report** and history list what was created, skipped and flagged.

Parsing rules (see `lib/parser.js`, tests in `tests/`): blocks are a title row, a header row (S.No / Description / Qty / Unit...), numbered lines, a Total row; Qty and Unit column order is detected per block; formula errors (#REF! etc.) are kept with their cell and never become zero; names are trimmed; empty templates import as drafts; lines match the ingredient master, then sub-recipes, else become review items; imports never overwrite existing data. A sample workbook is `tests/sample-recipes.xlsx` (synthetic).

## Costing
Costs stay off for an ingredient until an admin confirms its basis (per pack or per unit) and unit, pack size, rate and yield are all present. Only exact conversions are used (g to kg, ml to litre). A dish is costed, partial or not costed; missing inputs are listed, never assumed.

## Enrichment and photos
Chef-test method and plating are stored apart from the source recipe and labeled "added by the kitchen". Photos need admin confirmation before showing. AI plating concepts (Gemini) must be labeled AI-generated. These need `GEMINI_API_KEY` / `GOOGLE_CSE_*`, which are not set.

## Password reset
Single-use hashed token, 30 minute expiry, neutral response, rate limited. Email delivery uses Resend when `RESEND_API_KEY` and `MAIL_FROM` are set.

## Tests
`node --test tests/importer.test.mjs`

## Deploy
See `DEPLOY.md`.
