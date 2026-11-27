# Deploying MiseBook to Netlify (Supabase database)

MiseBook is a Next.js 14 App Router app (server-rendered pages and API routes). Netlify runs it through the official Next.js runtime (`@netlify/plugin-nextjs`, configured in `netlify.toml`).

1. Push this folder to a GitHub repo. In Netlify: Add new site > Import an existing project > pick the repo. Build command `npm run build`, publish directory `.next` (already in `netlify.toml`).
2. Site settings > Environment variables:
   | Name | Value |
   |---|---|
   | `DATABASE_URL` | Supabase pooler string, port 6543 (Project Settings > Database > Connection string > Transaction pooler). Project "misebook", ap-south-1. |
   | `AUTH_SECRET` | 32+ random characters (`openssl rand -hex 32`) |
   | `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | creates the first admin on first request when none exists. Change the password after signing in. |
   | `APP_URL` | the Netlify site URL, used in password-reset links |
   | `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | optional, for Google Sheets import (paste the key with `\n` for line breaks) |
   | `RESEND_API_KEY`, `MAIL_FROM` | optional, to send password-reset emails |
   | `GOOGLE_CSE_API_KEY`, `GOOGLE_CSE_ID`, `GEMINI_API_KEY` | optional, photo search / AI plating concepts |
3. Do not set `SEED_SAMPLE` in production unless you want labeled sample data.
4. The schema is already applied to the Supabase project. For a fresh project, run `supabase/migrations/001_init.sql` in the SQL editor.
5. Sessions are cookies signed with `AUTH_SECRET`; keep the same secret across deploys or everyone is signed out.

Notes: set the Netlify function region near the database (Mumbai, ap-south-1) if your plan allows it. The `pg` pool is small (max 5) and works with the Supabase transaction pooler.
