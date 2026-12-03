-- MiseBook schema (Supabase / Postgres). All access goes through the server with a privileged connection;
-- RLS is enabled with no policies, so the public anon key can read nothing.

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text,
  password_hash text not null,
  role text not null default 'chef' check (role in ('chef','admin')),
  brand_ids uuid[] not null default '{}',          -- chefs see nothing until a brand is assigned
  can_see_costs boolean not null default false,
  active boolean not null default true,
  is_sample boolean not null default false,
  last_seen timestamptz,
  resume jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists brands (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique, logo text, accent text, is_sample boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references brands(id) on delete cascade,
  name text not null, "order" int not null default 0, kind text not null default 'food', is_sample boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists ingredients (
  id uuid primary key default gen_random_uuid(),
  name text not null, name_key text not null, section text, purchase_unit text,
  pack_size numeric, rate numeric, yield_pct numeric,                 -- blank stays null, never zero
  basis text not null default 'unconfirmed' check (basis in ('unconfirmed','per_pack','per_unit')),
  flags text[] not null default '{}', raw_errors jsonb not null default '[]', source jsonb, is_sample boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists ingredients_key on ingredients(name_key);
create table if not exists sub_recipes (
  id uuid primary key default gen_random_uuid(),
  name text not null, name_key text not null, brand_id uuid references brands(id) on delete cascade,
  category text, kind text, lines jsonb not null default '[]', steps jsonb not null default '[]', method_text text[] not null default '{}',
  status text not null default 'published', source jsonb, is_sample boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists dishes (
  id uuid primary key default gen_random_uuid(),
  name text not null, name_key text not null, brand_id uuid not null references brands(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  status text not null default 'draft' check (status in ('draft','published')),
  lines jsonb not null default '[]', steps jsonb not null default '[]', plating jsonb not null default '{}', photos jsonb not null default '[]',
  cost_rate jsonb, sale_rate jsonb, cost_pct jsonb,                  -- source-provided values, kept apart from computed costs
  flags text[] not null default '{}', source jsonb, is_sample boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists dishes_brand on dishes(brand_id, status);
create table if not exists chef_tests (
  id uuid primary key default gen_random_uuid(),
  dish_id uuid not null unique references dishes(id) on delete cascade,
  status text not null default 'pending' check (status in ('enriched','pending','blocked')), blocked_reason text,
  method text[] not null default '{}', refinement_notes text, plating jsonb not null default '{}', is_sample boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists import_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null, brand_id uuid references brands(id) on delete set null,
  sheet_id text, tab text, kind text, file text, status text not null default 'preview',
  counts jsonb, flagged jsonb not null default '[]', decisions jsonb, payload jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists review_items (
  id uuid primary key default gen_random_uuid(),
  type text not null, brand_id uuid references brands(id) on delete cascade, title text, detail text, ref jsonb, import_id uuid,
  state text not null default 'open', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists reset_tokens (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references users(id) on delete cascade,
  token_hash text not null, expires_at timestamptz not null, used boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(), type text not null, email text, user_id uuid, ip text, meta jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists rate_limits (
  id uuid primary key default gen_random_uuid(), key text not null unique, count int not null default 0,
  window_start timestamptz, lock_until timestamptz, strikes int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
alter table users enable row level security; alter table brands enable row level security; alter table categories enable row level security;
alter table ingredients enable row level security; alter table sub_recipes enable row level security; alter table dishes enable row level security;
alter table chef_tests enable row level security; alter table import_logs enable row level security; alter table review_items enable row level security;
alter table reset_tokens enable row level security; alter table audit_logs enable row level security; alter table rate_limits enable row level security;

alter table sub_recipes add column if not exists yield_qty numeric;
alter table sub_recipes add column if not exists yield_unit text;

-- Outlet pass: each brand/outlet unlocks with a 4-digit pass (bcrypt hash). Null = no pass set, chefs stay locked out.
alter table brands add column if not exists pin_hash text;
