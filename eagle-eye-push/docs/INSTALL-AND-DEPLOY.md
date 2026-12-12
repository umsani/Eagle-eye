# Install and deploy Eagle Eye on Netlify

## Requirements

- Node.js 22 (Node 20+ is supported by the package)
- The existing Eagle Eye Supabase project
- A Git repository connected to Netlify

## 1. Existing Supabase project

Project: `xhiyjqnijvkabkucnizy` (EU West / Ireland). The CMS schema, seven categories, `article-media` bucket, RLS policies and owner account were configured previously. Do not paste the consolidated setup SQL into this existing project again. It contains older public helper definitions and can overwrite the hardened `private.is_admin()` / `private.is_owner()` design if it is not the hardened copy.

The application needs a public Supabase URL and publishable key, plus a server-only secret key. Prefer the new key names:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY` (server only)

Legacy fallbacks remain supported: `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. Never place the secret/service-role key in a `NEXT_PUBLIC_` variable, frontend code, Git or chat.

Before SQL changes, inspect live table columns, grants, RLS policies, storage policies and function definitions. If the schema matches and the search RPC is absent, review `supabase/migrations/0004_runtime_access_and_search.sql`. This migration is additive and leaves the hardened private admin helpers untouched.

## 2. Netlify

Netlify's current Next.js adapter automatically supports Next.js 15 App Router, SSR, Route Handlers, ISR and `next/image`; no manually pinned plugin is required.

1. Push the contents of this folder to GitHub or another Git provider.
2. In Netlify select **Add new project → Import an existing project**.
3. Connect the repository. If this app lives in an `eagle-eye/` subfolder, set Base directory to `eagle-eye`; if the app files are at repository root, leave Base directory blank.
4. Build command: `npm run build`. Leave Publish directory unset so Netlify's Next.js adapter configures it.
5. Set Node.js 22. The repository includes `.nvmrc` and `netlify.toml`.
6. Add these environment variables before deploying:

| Name | Value | Scope |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xhiyjqnijvkabkucnizy.supabase.co` | Builds + Functions |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key from Supabase | Builds + Functions |
| `SUPABASE_SECRET_KEY` | Secret key from Supabase | Builds + Functions; server only |
| `NEXT_PUBLIC_SITE_URL` | Actual canonical site URL, e.g. `https://your-site.netlify.app` | Builds + Functions |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Optional public email | Builds + Functions |

Use the legacy key variables only if the new key types are not available. Keep the secret key in Netlify's environment-variable manager, never in the repository.

7. Deploy. Every environment-variable change requires a new deployment.

## 3. Supabase Auth URL configuration

In Supabase **Authentication → URL Configuration**, set Site URL to the exact primary Netlify URL. If you add a custom domain later, update `NEXT_PUBLIC_SITE_URL`, the Auth Site URL and any redirect allow-list entries, then redeploy.

## 4. First-run verification

1. Visit `/admin/login` and sign in with the existing owner account.
2. Verify signed-out `/api/admin/stats` returns `401`.
3. Create a draft, upload a real JPG/PNG/WebP/AVIF image under 4 MB, preview and publish.
4. Confirm the story appears on the home page and `/article/<slug>`.
5. Open `/sitemap.xml`, `/robots.txt`, `/feed.xml` and `/search?q=<word>`.
6. Submit a contribution, review it in the admin, convert it to a draft, edit and publish manually.
7. Confirm no draft, scheduled or archived story is public.
8. Test theme switching, mobile layout, PWA installation and offline page.

Do not announce the site as production-ready until the real Supabase and Netlify checks pass and the legal pages have been reviewed.
