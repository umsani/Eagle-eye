\set ON_ERROR_STOP 0
create temp table results(name text, pass boolean);
grant all on results to anon, authenticated;
insert into auth.users(id,email) values
 ('00000000-0000-0000-0000-00000000000a','owner@x.test'),
 ('00000000-0000-0000-0000-00000000000b','reader@x.test'),
 ('00000000-0000-0000-0000-00000000000c','editor@x.test');
insert into public.admin_users values
 ('00000000-0000-0000-0000-00000000000a','owner@x.test','owner',now()),
 ('00000000-0000-0000-0000-00000000000c','editor@x.test','editor',now());
insert into public.articles(slug,title,excerpt,category,author_name,status,published_at) values
 ('pub','Pub','e','World News','a','published', now() - interval '1 day'),
 ('draft','Draft','e','World News','a','draft', null),
 ('future','Future','e','World News','a','published', now() + interval '1 day'),
 ('arch','Arch','e','World News','a','archived', now() - interval '2 day');
insert into public.submissions(contributor_name,contributor_email,submission_type,title,content) values('n','n@x.test','Article','t','c');

create or replace function public.try_sql(q text) returns text language plpgsql as $$
declare n int; begin execute q; get diagnostics n = row_count; return 'ok:'||n;
exception when others then return 'err:'||sqlstate; end $$;
grant execute on function public.try_sql(text) to anon, authenticated;
create or replace function public.cnt(q text) returns text language plpgsql as $$
declare n int; begin execute 'select count(*) from ('||q||') s' into n; return 'n:'||n;
exception when others then return 'err:'||sqlstate; end $$;
grant execute on function public.cnt(text) to anon, authenticated;

\echo ---- anon
set role anon;
select 'anon sees only the 1 live published article' t, public.cnt('select 1 from public.articles') r;
select 'anon sees 7 categories' t, public.cnt('select 1 from public.categories') r;
select 'anon can read public settings only (2)' t, public.cnt('select 1 from public.site_settings') r;
select 'anon blocked from submissions' t, public.cnt('select 1 from public.submissions') r;
select 'anon blocked from admin_users' t, public.cnt('select 1 from public.admin_users') r;
select 'anon blocked from media' t, public.cnt('select 1 from public.media') r;
select 'anon blocked from decisions' t, public.cnt('select 1 from public.editorial_decisions') r;
select 'anon cannot insert article' t, public.try_sql($$insert into public.articles(slug,title,excerpt,category,author_name) values('x','x','x','x','x')$$) r;
select 'anon cannot insert submission directly' t, public.try_sql($$insert into public.submissions(contributor_name,contributor_email,submission_type,title,content) values('a','a','Article','t','c')$$) r;
select 'anon cannot update article' t, public.try_sql($$update public.articles set title='hack'$$) r;
select 'anon cannot delete article' t, public.try_sql($$delete from public.articles$$) r;
reset role;

\echo ---- signed-in reader (not admin)
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000b',false);
set role authenticated;
select 'reader sees only the 1 live article' t, public.cnt('select 1 from public.articles') r;
select 'reader cannot see submissions (0 rows)' t, public.cnt('select 1 from public.submissions') r;
select 'reader cannot insert article' t, public.try_sql($$insert into public.articles(slug,title,excerpt,category,author_name) values('x','x','x','x','x')$$) r;
select 'reader cannot update article (0 rows)' t, public.try_sql($$update public.articles set title='hack'$$) r;
select 'reader cannot delete article (0 rows)' t, public.try_sql($$delete from public.articles$$) r;
select 'reader cannot make self admin' t, public.try_sql($$insert into public.admin_users(user_id,email,role) values('00000000-0000-0000-0000-00000000000b','reader@x.test','owner')$$) r;
select 'reader cannot upload to storage' t, public.try_sql($$insert into storage.objects(bucket_id,name) values('article-media','a.png')$$) r;
select 'reader cannot write decisions' t, public.try_sql($$insert into public.editorial_decisions(decision) values('approved')$$) r;
reset role;

\echo ---- editor admin
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000c',false);
set role authenticated;
select 'editor sees all 4 articles' t, public.cnt('select 1 from public.articles') r;
select 'editor sees submissions (1)' t, public.cnt('select 1 from public.submissions') r;
select 'editor can insert draft article' t, public.try_sql($$insert into public.articles(slug,title,excerpt,category,author_name) values('new','n','e','World News','a')$$) r;
select 'editor can publish article (published_at auto-set)' t, public.try_sql($$update public.articles set status='published' where slug='draft'$$) r;
select 'editor can upload to storage' t, public.try_sql($$insert into storage.objects(bucket_id,name) values('article-media','a.png')$$) r;
select 'editor can log a decision' t, public.try_sql($$insert into public.editorial_decisions(decision,note) values('approved','ok')$$) r;
select 'decision log cannot be edited (0 rows)' t, public.try_sql($$update public.editorial_decisions set note='changed'$$) r;
select 'decision log cannot be deleted (0 rows)' t, public.try_sql($$delete from public.editorial_decisions$$) r;
select 'editor cannot add admins' t, public.try_sql($$insert into public.admin_users(user_id,email,role) values('00000000-0000-0000-0000-00000000000b','reader@x.test','editor')$$) r;
select 'bad slug rejected' t, public.try_sql($$insert into public.categories(slug,name) values('Bad Slug','Bad')$$) r;
reset role;

\echo ---- owner
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000a',false);
set role authenticated;
select 'owner can add admins' t, public.try_sql($$insert into public.admin_users(user_id,email,role) values('00000000-0000-0000-0000-00000000000b','reader@x.test','editor')$$) r;
reset role;
\echo ---- trigger check
select slug, status, published_at is not null as has_pub_date from public.articles where slug='draft';
