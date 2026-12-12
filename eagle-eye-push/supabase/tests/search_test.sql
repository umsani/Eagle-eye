\set ON_ERROR_STOP 0
insert into public.articles(slug,title,excerpt,body,category,author_name,status,published_at) values
 ('s1','Climate summit reaches deal','Leaders agree on emissions','["Delegates in Geneva agreed a framework."]','World News','a','published', now()-interval '1 day'),
 ('s2','Quiet markets','Stocks flat','["Nothing about the summit here except the word summit."]','Business','a','published', now()-interval '2 day'),
 ('s3','Secret draft about climate','hidden','["climate climate"]','World News','a','draft', null),
 ('s4','Future climate story','later','["climate"]','World News','a','published', now()+interval '3 day'),
 ('s5','Archived climate piece','old','["climate"]','World News','a','archived', now()-interval '9 day');
set role anon;
select 'anon: climate -> only live published (expect s1)' t, string_agg(slug, ',') r from public.search_articles('climate');
select 'anon: body-text match "Geneva" (expect s1)' t, string_agg(slug, ',') r from public.search_articles('Geneva');
select 'anon: title-first ranking "summit" (expect s1 then s2)' t, string_agg(slug, ',' order by ord) r from (select slug, row_number() over () ord from public.search_articles('summit')) x;
select 'anon: partial title "Quiet mar" (expect s2)' t, string_agg(slug, ',') r from public.search_articles('Quiet mar');
select 'anon: 1-char query -> nothing' t, count(*)::text r from public.search_articles('a');
select 'anon: SQL-ish input is harmless -> nothing' t, count(*)::text r from public.search_articles($$'; drop table public.articles; --$$);
select 'anon: wildcard chars not special' t, count(*)::text r from public.search_articles('%%');
select 'anon: huge limit capped (<=50)' t, count(*)::text r from public.search_articles('climate', 100000);
reset role;
select 'articles table still intact' t, count(*)::text r from public.articles;
