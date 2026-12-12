-- ============================================================================
-- Eagle Eye: complete Supabase setup. Paste into Supabase -> SQL Editor -> Run.
-- Safe to run more than once. Does not delete any data.
-- Replace YOUR-ADMIN-EMAIL in the last block, after creating that user in
-- Authentication -> Users. No password belongs in this file.
-- ============================================================================

-- PART 1 of 4: base tables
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

-- PART 2 of 4: publishing system, roles, media storage and security rules
-- Eagle Eye 0002: publishing CMS, editorial workflow, media and admin roles.
-- Safe to re-run. Non-destructive: no tables are dropped and no rows are deleted.
-- Apply AFTER 0001_initial.sql (Supabase dashboard -> SQL Editor).

-- 1. Administrators ---------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'editor' check (role in ('owner','editor')),
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;

-- Authorization helpers stay in a non-exposed schema and run with a fixed search path.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admin_users where user_id = (select auth.uid())) $$;

create or replace function private.is_owner() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admin_users where user_id = (select auth.uid()) and role = 'owner') $$;

revoke all on function private.is_admin() from public, anon;
revoke all on function private.is_owner() from public, anon;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.is_owner() to authenticated;

drop policy if exists "Admins read own record" on public.admin_users;
create policy "Admins read own record" on public.admin_users for select to authenticated
  using (user_id = auth.uid() or private.is_owner());
drop policy if exists "Owners manage admins" on public.admin_users;
create policy "Owners manage admins" on public.admin_users for all to authenticated
  using (private.is_owner()) with check (private.is_owner());

-- 2. Categories and tags ----------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text unique not null,
  description text,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text unique not null,
  created_at timestamptz not null default now()
);
alter table public.categories enable row level security;
alter table public.tags enable row level security;

drop policy if exists "Public reads visible categories" on public.categories;
create policy "Public reads visible categories" on public.categories for select using (is_visible);
drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories for all to authenticated
  using (private.is_admin()) with check (private.is_admin());
drop policy if exists "Public reads tags" on public.tags;
create policy "Public reads tags" on public.tags for select using (true);
drop policy if exists "Admins manage tags" on public.tags;
create policy "Admins manage tags" on public.tags for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

insert into public.categories (slug, name, sort_order) values
  ('world-news','World News',1),('politics','Politics',2),('education','Education',3),
  ('technology','Technology',4),('business','Business',5),('opinions','Opinions',6),('videos','Videos',7)
on conflict (slug) do nothing;

-- 3. Articles (extends the table from 0001) ---------------------------------
alter table public.articles
  add column if not exists category_id uuid references public.categories(id) on delete set null,
  add column if not exists cover_image_url text,
  add column if not exists cover_image_alt text,
  add column if not exists seo_title text,
  add column if not exists seo_description text,
  add column if not exists is_featured boolean not null default false,
  add column if not exists featured_rank int,
  add column if not exists reading_minutes int,
  add column if not exists author_id uuid references auth.users(id) on delete set null,
  add column if not exists submission_id uuid references public.submissions(id) on delete set null;

-- Link existing rows to categories by name (only where not yet linked).
update public.articles a set category_id = c.id
  from public.categories c where a.category_id is null and lower(a.category) = lower(c.name);

create index if not exists articles_published_idx on public.articles (status, published_at desc);
create index if not exists articles_category_idx on public.articles (category_id);
create index if not exists articles_search_idx on public.articles using gin (
  to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(excerpt,'') || ' ' || coalesce(body::text,'')));

create or replace function public.articles_before_write() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if new.status = 'published' and new.published_at is null then new.published_at := now(); end if;
  return new;
end $$;
drop trigger if exists articles_before_write on public.articles;
create trigger articles_before_write before insert or update on public.articles
  for each row execute function public.articles_before_write();

-- Visitors only ever see published articles whose publication time has arrived.
-- (Scheduling = status 'published' with a future published_at.)
drop policy if exists "Public can read published articles" on public.articles;
create policy "Public can read published articles" on public.articles for select
  using (status = 'published' and published_at <= now());
drop policy if exists "Admins manage articles" on public.articles;
create policy "Admins manage articles" on public.articles for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create table if not exists public.article_tags (
  article_id uuid not null references public.articles(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (article_id, tag_id)
);
alter table public.article_tags enable row level security;
drop policy if exists "Public reads tags of published articles" on public.article_tags;
create policy "Public reads tags of published articles" on public.article_tags for select
  using (exists (select 1 from public.articles a where a.id = article_id
                 and a.status = 'published' and a.published_at <= now()));
drop policy if exists "Admins manage article tags" on public.article_tags;
create policy "Admins manage article tags" on public.article_tags for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

-- 4. Reader submissions and editorial decisions -----------------------------
alter table public.submissions
  add column if not exists reviewed_by uuid references auth.users(id) on delete set null,
  add column if not exists converted_article_id uuid references public.articles(id) on delete set null;
alter table public.submissions drop constraint if exists submissions_status_check;
alter table public.submissions add constraint submissions_status_check
  check (status in ('pending','approved','rejected','needs_revision'));

-- Visitors cannot read or write submissions directly: the server inserts them with the service key.
drop policy if exists "Admins manage submissions" on public.submissions;
create policy "Admins manage submissions" on public.submissions for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create table if not exists public.editorial_decisions (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid references public.submissions(id) on delete set null,
  article_id uuid references public.articles(id) on delete set null,
  decision text not null check (decision in
    ('approved','rejected','revision_requested','published','unpublished','archived')),
  note text,
  decided_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.editorial_decisions enable row level security;
-- Append-only log: admins may read and add entries, nobody may edit or delete them.
drop policy if exists "Admins read decisions" on public.editorial_decisions;
create policy "Admins read decisions" on public.editorial_decisions for select to authenticated using (private.is_admin());
drop policy if exists "Admins add decisions" on public.editorial_decisions;
create policy "Admins add decisions" on public.editorial_decisions for insert to authenticated with check (private.is_admin());

-- 5. Media library and site settings ----------------------------------------
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  storage_path text unique not null,
  public_url text not null,
  alt_text text,
  mime_type text not null check (mime_type in ('image/jpeg','image/png','image/webp','image/avif')),
  size_bytes int not null check (size_bytes > 0 and size_bytes <= 5242880),
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.media enable row level security;
drop policy if exists "Admins manage media" on public.media;
create policy "Admins manage media" on public.media for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
drop policy if exists "Public reads public settings" on public.site_settings;
create policy "Public reads public settings" on public.site_settings for select using (is_public);
drop policy if exists "Admins manage settings" on public.site_settings;
create policy "Admins manage settings" on public.site_settings for all to authenticated
  using (private.is_admin()) with check (private.is_admin());
insert into public.site_settings (key, value, is_public) values
  ('site', '{"name":"Eagle Eye","tagline":"See Beyond the Headlines"}', true),
  ('homepage', '{"featured_limit":3,"latest_limit":9}', true)
on conflict (key) do nothing;

-- 6. Image storage: public read, admin-only write, images up to 5 MB ---------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('article-media','article-media', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/avif'];

drop policy if exists "Public reads article media" on storage.objects;
create policy "Public reads article media" on storage.objects for select using (bucket_id = 'article-media');
drop policy if exists "Admins upload article media" on storage.objects;
create policy "Admins upload article media" on storage.objects for insert to authenticated
  with check (bucket_id = 'article-media' and private.is_admin());
drop policy if exists "Admins update article media" on storage.objects;
create policy "Admins update article media" on storage.objects for update to authenticated
  using (bucket_id = 'article-media' and private.is_admin());
drop policy if exists "Admins delete article media" on storage.objects;
create policy "Admins delete article media" on storage.objects for delete to authenticated
  using (bucket_id = 'article-media' and private.is_admin());

-- 7. Table privileges (RLS above still decides which rows are visible) --------
grant usage on schema public to anon, authenticated, service_role;
grant usage on schema private to authenticated;
grant select on public.articles, public.categories, public.tags, public.article_tags, public.site_settings to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
-- Server-only elevated client uses the secret/service key; it must never be exposed to browsers.
grant select, insert, update, delete on
  public.admin_users, public.article_tags, public.articles, public.categories,
  public.editorial_decisions, public.media, public.site_settings, public.submissions, public.tags
to service_role;
-- Visitors get NO access to submissions, decisions, media or admin_users.
revoke all on public.submissions, public.editorial_decisions, public.media, public.admin_users from anon;
grant select on public.articles, public.categories, public.tags, public.article_tags, public.site_settings to authenticated;

-- PART 3 of 4: public search
-- Eagle Eye 0003: public article search. Safe to re-run; changes no data.
-- Runs as the caller (security invoker), so Row Level Security still applies: visitors can only
-- ever find published articles whose publication time has arrived.
-- Eagle Eye 0003: public article search. Safe to re-run; changes no data.
-- SECURITY INVOKER preserves RLS; the empty search_path prevents object-shadowing.
create or replace function public.search_articles(search_text text, max_results int default 20)
returns setof public.articles
language sql stable security invoker set search_path = '' as $$
  select a.*
  from public.articles as a
  where a.status = 'published'
    and a.published_at <= now()
    and length(btrim(coalesce(search_text, ''))) >= 2
    and (
      to_tsvector('simple', coalesce(a.title, '') || ' ' || coalesce(a.excerpt, '') || ' ' || coalesce(a.body::text, ''))
        @@ websearch_to_tsquery('simple', left(coalesce(search_text, ''), 100))
      or position(lower(btrim(left(coalesce(search_text, ''), 100))) in lower(a.title)) > 0
    )
  order by
    (position(lower(btrim(left(coalesce(search_text, ''), 100))) in lower(a.title)) > 0) desc,
    ts_rank(
      to_tsvector('simple', coalesce(a.title, '') || ' ' || coalesce(a.excerpt, '') || ' ' || coalesce(a.body::text, '')),
      websearch_to_tsquery('simple', left(coalesce(search_text, ''), 100))
    ) desc,
    a.published_at desc
  limit least(greatest(coalesce(max_results, 20), 1), 50);
$$;

revoke all on function public.search_articles(text, int) from public, anon, authenticated, service_role;
grant execute on function public.search_articles(text, int) to anon, authenticated, service_role;

-- PART 4 of 4: make yourself the owner (run AFTER creating your user in Authentication -> Users)
insert into public.admin_users (user_id, email, role)
select id, email, 'owner' from auth.users where lower(email) = lower('YOUR-ADMIN-EMAIL')
on conflict (user_id) do nothing;
-- Check it worked: this should return one row with role = owner.
select email, role from public.admin_users;
