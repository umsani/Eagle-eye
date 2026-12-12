# Database migrations

For a **new, empty** Supabase project, run these files in order in SQL Editor:

1. `0001_initial.sql`
2. `0002_cms.sql`
3. `0003_search.sql`

For the already configured Eagle Eye project (`xhiyjqnijvkabkucnizy`), do **not** replay the old setup script or migrations blindly. First inspect the live schema, policies, function definitions and grants. If the live schema matches the application and `search_articles` is absent, use `0004_runtime_access_and_search.sql` after confirming the nine named tables exist. It grants the server-only `service_role` only the DML rights the application needs and installs the RLS-respecting search RPC.

Also confirm the Supabase Data API is enabled and the `public` schema remains exposed; do not expose the `private` schema. The public-read grants are included in the migration, while RLS continues to limit visible rows.

The private authorization helpers (`private.is_admin()` and `private.is_owner()`) must remain in the non-exposed `private` schema with an empty search path. Do not recreate public `SECURITY DEFINER` helper functions.

## First owner on a new installation

1. Create the owner account in Supabase Authentication -> Users. Choose the password there.
2. Run this once, replacing the email with the owner account's email:

```sql
insert into public.admin_users (user_id, email, role)
select id, email, 'owner' from auth.users where lower(email) = lower('YOUR-ADMIN-EMAIL')
on conflict (user_id) do update set email = excluded.email, role = 'owner';
```
