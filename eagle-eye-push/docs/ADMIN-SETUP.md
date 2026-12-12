# Administrator setup

Access to `/admin` needs two things: a Supabase sign-in **and** a row in the `admin_users` table. Having an account alone is not enough.

## First owner
Follow steps 3 and 4 of `INSTALL-AND-DEPLOY.md`. Choose a long, unique password; use a password manager; turn on a second factor in your email account.

## Add an editor (owner only, in Supabase SQL Editor)
1. Authentication -> Users -> Add user (the editor chooses their own password).
2. Run:
```sql
insert into public.admin_users (user_id, email, role)
select id, email, 'editor' from auth.users where lower(email) = lower('EDITOR-EMAIL')
on conflict (user_id) do nothing;
```
Roles: `owner` can also manage administrators in the database; `editor` can manage articles, submissions, media and categories data.

## Remove an editor
```sql
delete from public.admin_users where lower(email) = lower('EDITOR-EMAIL');
```
Then disable or delete the user under Authentication -> Users.

## Manage categories and site settings (no screen yet, use SQL)
```sql
insert into public.categories (slug, name, sort_order) values ('health', 'Health', 8);   -- add
update public.categories set is_visible = false where slug = 'videos';                    -- hide
update public.site_settings set value = '{"featured_limit":3,"latest_limit":9}' where key = 'homepage';
```
Slugs use lowercase letters, numbers and hyphens only.

## Daily workflow
Articles tab: New article -> Save draft -> Preview -> Publish (or set a future time to schedule). Reader submissions tab: read, add private notes, Approve / Request revision / Reject, or **Create draft article** then edit and publish it from the Articles tab. Approving a submission never publishes anything.

## Lost access
Reset the password in Supabase (Authentication -> Users). If the owner row is missing, run the owner snippet again.
