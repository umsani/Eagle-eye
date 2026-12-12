\set ON_ERROR_STOP 1
insert into auth.users(id,email) values ('00000000-0000-0000-0000-0000000000aa','ed@x.test') on conflict do nothing;
insert into public.submissions(id,contributor_name,contributor_email,submission_type,title,content,source_url)
 values ('11111111-1111-4111-8111-111111111111','Aisha','a@example.com','Opinion','Why local news matters','Body text that is long enough to count here.','https://example.com/a');
-- exactly what /convert inserts
insert into public.articles(title,slug,excerpt,body,category_id,category,author_name,status,reading_minutes,author_id,submission_id)
 select 'Why local news matters','why-local-news-matters','Body text...', '["Body text.","Original source: https://example.com/a","Contributed by Aisha. Reviewed and edited by Eagle Eye."]'::jsonb, id, name, 'Aisha','draft',1,'00000000-0000-0000-0000-0000000000aa','11111111-1111-4111-8111-111111111111' from public.categories where slug='opinions';
-- same slug twice must collide (route retries with a suffix)
do $$ begin
  begin insert into public.articles(title,slug,excerpt,body,category,author_name) values('t','why-local-news-matters','e','[]','x','a'); raise exception 'duplicate slug was accepted';
  exception when unique_violation then raise notice 'duplicate slug correctly rejected (23505)'; end;
end $$;
update public.submissions set status='approved', converted_article_id=(select id from public.articles where slug='why-local-news-matters'), reviewed_at=now(), reviewed_by='00000000-0000-0000-0000-0000000000aa' where id='11111111-1111-4111-8111-111111111111';
update public.submissions set status='needs_revision', editor_notes='Please add a second source.' where id='11111111-1111-4111-8111-111111111111';
insert into public.editorial_decisions(submission_id,decision,note,decided_by) values ('11111111-1111-4111-8111-111111111111','revision_requested','Please add a second source.','00000000-0000-0000-0000-0000000000aa');
select a.status as article_status, a.category, jsonb_array_length(a.body) as paragraphs, s.status as submission_status, s.converted_article_id is not null as linked from public.articles a join public.submissions s on s.id=a.submission_id;
-- the draft must stay invisible to visitors
set role anon; select count(*) as visible_to_visitors from public.articles where slug='why-local-news-matters';
