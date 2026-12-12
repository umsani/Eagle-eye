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
