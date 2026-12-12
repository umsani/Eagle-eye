-- Eagle Eye initial database schema.
-- Run in Supabase SQL Editor. Keep service-role keys server-side only.
create extension if not exists pgcrypto;

create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  contributor_name text not null,
  contributor_email text not null,
  submission_type text not null check (submission_type in
    ('News summary','Article','Opinion','Educational content','Video link','Correction or tip')),
  title text not null,
  content text not null,
  source_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  editor_notes text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

alter table public.submissions enable row level security;
-- No public SELECT/UPDATE/DELETE policies: submissions are written by the server
-- using SUPABASE_SERVICE_ROLE_KEY, which must never be exposed to the browser.
-- Add authenticated admin policies only after configuring and verifying admin roles.

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text not null,
  body jsonb not null default '[]'::jsonb,
  category text not null,
  author_name text not null,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.articles enable row level security;
drop policy if exists "Public can read published articles" on public.articles;
create policy "Public can read published articles" on public.articles
  for select using (status = 'published');
-- Admin write policies are intentionally omitted until secure role-based auth is implemented.
