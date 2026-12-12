# Database policy tests

`rls_test.sql` checks what visitors, signed-in readers, editors and owners can and cannot do.
It runs against a scratch PostgreSQL database, never your live Supabase project:

1. `createdb eagle_test`
2. `psql eagle_test -f supabase/tests/supabase_stubs.sql`  (stand-ins for Supabase's auth and storage)
3. `psql eagle_test -f supabase/migrations/0001_initial.sql -f supabase/migrations/0002_cms.sql`
4. `psql eagle_test -f supabase/tests/rls_test.sql`

Every line labelled "cannot" or "blocked" must show `err:42501` or `ok:0`.
