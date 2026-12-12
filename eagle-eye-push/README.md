# Eagle Eye — See Beyond the Headlines

Independent news and ideas platform. Next.js 15 (App Router), TypeScript and Supabase. Hosted on Netlify; independent of any AI website builder.

## Project layout

- `src/` — Next.js website and API routes
- `supabase/migrations/` — database migrations
- `eagle-eye-supabase-setup.sql` — consolidated setup for a new project (not for blind reapplication to the already-configured project)
- `docs/` — installation, security and QA notes

## 1. Supabase

The existing Eagle Eye project is `xhiyjqnijvkabkucnizy` (EU West / Ireland). Its CMS tables, seven categories, media bucket, RLS policies and owner account were already created. **Do not run the entire setup SQL against that live project again.** The supplied consolidated SQL used to define public `SECURITY DEFINER` helper functions; the current live project instead has hardened helpers in the non-exposed `private` schema. Keep those private helpers.

The website uses these variables:

| Variable | Where it is used |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server; Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Browser and server auth client; public key protected by RLS |
| `SUPABASE_SECRET_KEY` | Server only; privileged API operations |
| `NEXT_PUBLIC_SITE_URL` | Canonical public website address, sitemap, RSS and sharing |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Public customer-care email; defaults to `echooff125@gmail.com` |

For compatibility, the code also accepts legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. Prefer the new publishable/secret key pair when available. Never prefix a secret with `NEXT_PUBLIC_`, commit it, or put it in browser code.

The app's server-side editorial APIs use the secret/service key only after checking the Supabase Auth token and the `admin_users` record. The public reading client uses the publishable key and relies on RLS.

### Existing-project migration

Before applying SQL, inspect the live schema and grants. If the nine application tables exist and the search RPC is missing, review `supabase/migrations/0004_runtime_access_and_search.sql`. It is designed for the already-configured Eagle Eye schema, preserves `private.is_admin()` and `private.is_owner()`, grants the server-only role the required table privileges, and installs the RLS-respecting search RPC. Do not run it until the live database connection and schema have been verified.

## 2. Netlify deployment

Netlify supports Next.js App Router, Route Handlers, SSR, ISR and `next/image` through its automatically configured OpenNext adapter. Do not add a static SPA redirect or manually pin the adapter.

1. Push the contents of this `eagle-eye` folder to a Git repository.
2. In Netlify choose **Add new project → Import an existing project** and connect that repository.
3. If the repository contains this project inside an `eagle-eye/` subfolder, set **Base directory** to `eagle-eye`. If the project files are at repository root, leave Base directory blank.
4. Build command: `npm run build`. Netlify detects Next.js; no publish directory needs to be set manually.
5. Use Node.js 22 (also specified in `.nvmrc` and `netlify.toml`).
6. Add the environment variables below before the first build. Set all five variables for both Builds and Functions/runtime availability. The `NEXT_PUBLIC_` values are browser-visible; the secret key is not.
7. Deploy, then test the live URL.

| Netlify environment variable | Value | Exposure |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xhiyjqnijvkabkucnizy.supabase.co` | Public; Builds + Functions |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key | Public; Builds + Functions |
| `SUPABASE_SECRET_KEY` | Supabase secret key | **Server only; Builds + Functions** |
| `NEXT_PUBLIC_SITE_URL` | Actual canonical URL, e.g. `https://your-site.netlify.app` | Public; Builds + Functions |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Customer-care contact; defaults to `echooff125@gmail.com` | Public; Builds + Functions |

If your project only has the legacy keys, use `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` instead. The server key must remain secret. Do not send it in chat or commit it to GitHub.

After adding or changing environment variables, trigger a fresh Netlify deploy. `NEXT_PUBLIC_` values are bundled at build time.

### Supabase Auth URL settings

In Supabase **Authentication → URL Configuration**, set **Site URL** to the exact deployed Netlify address. Add the production domain to Redirect URLs if you later enable flows that redirect back to the site. Keep public sign-ups disabled if only the owner/editor accounts should access the admin.

## 3. First live checks

1. Open `/admin/login` and sign in with the already-created owner account.
2. Open `/api/admin/stats`; signed out it must return `401`, and signed in through the admin app it must return counts.
3. Create a draft, add a cover image, preview, publish, and confirm it appears publicly.
4. Open `/sitemap.xml`, `/robots.txt`, `/feed.xml` and `/search?q=...`.
5. Submit a test contribution at `/contribute`; confirm it appears in Reader submissions. Approve it, create a draft, edit and publish it manually. Delete test content afterwards.
6. Test on a phone, switch light/dark theme, install the PWA and check the offline page.
7. Verify that drafts, scheduled stories and admin data are not visible to signed-out visitors.

## Features

- Public reading without registration; seven editorial categories.
- Admin login, article editor, draft/preview/publish/schedule/unpublish/archive/delete.
- Admin-only media upload, image sniffing and 4 MB upload cap.
- Reader submissions with hidden spam trap, source-link validation for news/video, review notes, approve/revision/reject and draft conversion. The current code allows **10 valid submissions per hour per connection**; this differs from the earlier 5/hour product note and should be confirmed before launch.
- Search across headlines and story text; headline matches ranked first.
- Sitemap, robots.txt, RSS, canonical links, Open Graph and NewsArticle structured data.
- Light/dark theme, responsive layout, keyboard focus and reduced-motion support.
- Installable PWA with offline page; private pages and API responses are not cached.
- Legal and policy pages are plain-language drafts and require qualified legal review before launch.

## Limitations

- Not yet verified against the real Supabase project or a live Netlify deployment.
- No automatic contributor email; revision requests must be followed up manually.
- No admin screens for categories, site settings or administrator management.
- Submission rate limiting is in-memory per server instance, not global.
- No comments, reader accounts or newsletter.
- Legal pages need jurisdiction, contact details and qualified review.
- Admin pages still need a manual screen-reader review.

## Local development

```sh
npm ci
cp .env.example .env.local   # fill in your own values; never commit this file
npm run dev
npm run typecheck && npm run lint && npm test && npm run build
```
