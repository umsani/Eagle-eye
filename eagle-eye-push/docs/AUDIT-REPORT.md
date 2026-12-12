# Eagle Eye - final QA and deployment-readiness audit

Date: December 2026. Scope: everything in this repository plus `eagle-eye-supabase-setup.sql`.
No new features were added. Only defects found by testing were fixed (listed below).

## 1. What was tested, and how real the test environment was

| Layer | In the audit | Same as your real setup? |
|---|---|---|
| Database | Real PostgreSQL 16 running your exact setup SQL (run 3 times, plus once more inside the suite) | Same engine and same SQL. Not your Supabase project. |
| API layer | Real PostgREST 12.2.3 (the component Supabase uses), reached over HTTPS through a gateway, with real JWTs | Same component and rules (RLS evaluated per request). Supabase's own gateway and settings were not present. |
| Sign-in | Stand-in that issues and verifies HS256 JWTs | **Not real Supabase Auth.** Cookie/token details, email rules and password policy are untested. |
| Image storage | Stand-in that accepts uploads only with the server key and serves public files | **Not real Supabase Storage.** Bucket policies, real file serving and CDN behaviour are untested. |
| Website | The production build (`next build` + `next start`) | Same code. Not running on Netlify's platform. |
| Browser | Real Chromium: admin sign-in, writing, uploading, publishing, reviewing, mobile layout, install check | Same front-end code. |

**Everything below "passed" passed locally. Nothing has been verified against your actual Supabase or Netlify projects.**

## 2. Results

| Suite | Passed | Failed |
|---|---|---|
| 1. Database setup and Row Level Security (over HTTP) | 19 | 0 |
| 2. Admin authentication and access control | 6 | 0 |
| 3. Article publishing workflow | 13 | 0 |
| 4. Submission -> review -> publication workflow | 15 | 0 |
| 5. Image upload and storage integration (stand-in) | 8 | 0 |
| 6. Public site, search, SEO files, PWA files, headers | 12 | 0 |
| Browser: sign-in, writing, upload, publish, edit, unpublish, archive, delete, review, sign-out, mobile, installability, JS errors | 33 | 0 |
| Unit tests (`npm test`) | 17 | 0 |
| Accessibility scan (axe, 60 page-views, both themes, desktop and phone) | 0 violations | 0 |
| `npm audit` | 0 vulnerabilities | - |
| Type check / lint / production build | clean / 0 problems / passes | - |

Highlights verified: visitors cannot read or change anything except published articles; non-admins and removed admins are refused immediately; every admin route requires sign-in plus an administrator record; drafts, scheduled, archived and unpublished articles are never public; submissions never publish automatically; fake, oversized and script-bearing uploads are refused; the server-only key never reaches browser files; the service worker stores no pages; Chrome reported no installability errors.

## 3. Defects found and fixed during the audit

1. **Spam limiter could lock out real contributors.** Every attempt, including typing mistakes, counted toward 5 per hour per connection. Shared mobile-network addresses would block ordinary people. Now only valid submissions count, and the allowance is 10 per hour.
2. **"Save draft" on an already-published article actually changed the live page.** The button is now hidden for published articles; "Save changes live" is the only save.
3. **Admin statistics cards used a full row each on phones.** Now two per row.
4. (Earlier in the project, already fixed) malformed sample images; low-contrast text; mobile menu icon invisible in dark mode; service worker cached private pages; `.env.example` was git-ignored; vulnerable bundled PostCSS; 4 MB conservative upload limit.

## 4. Remaining technical problems (none block a staging deployment)

1. **Unverified on real services** (see section 1): Supabase Auth, Storage and the SQL editor's permissions, Netlify build and runtime.
2. A signed-in non-administrator who opens `/admin` sees an empty dashboard with a "not authorized" message. No data leaks; it is just untidy.
3. Spam limit is per server instance (not global) and there is no CAPTCHA.
4. No automatic email to contributors; no admin screens for categories, settings or administrators (SQL snippets are in `ADMIN-SETUP.md`).
5. Uploads are capped at 4 MB.
6. Legal pages are drafts needing legal review. Admin screens have not had a screen-reader test.
7. No monitoring or error reporting is configured.

## 5. Actions only you can do (staging first, then production)

**Use a Netlify Deploy Preview for the first deployment.** A separate Supabase staging project is optional; do not create one if it would cause unwanted cost. For the existing Eagle Eye project (`xhiyjqnijvkabkucnizy`), do not rerun the consolidated setup SQL. First verify the live schema, RLS, grants, storage policies and private helper functions. Apply `supabase/migrations/0004_runtime_access_and_search.sql` only after confirming the nine expected tables and that the migration is needed.

1. Supabase: confirm the nine application tables have RLS enabled; Storage has the public `article-media` bucket; Storage policies include public read and admin-only write; the `private` schema is not exposed through the Data API.
2. Supabase Authentication: the owner account already exists and has the `owner` role. Verify it; **turn off public sign-ups** if only manually created editors should access the admin; set a minimum password length of 12 or more; set Site URL to the deployed Netlify URL.
3. Netlify: add all required environment variables for both Builds and Functions before the first deploy; keep `SUPABASE_SECRET_KEY` server-only; deploy and confirm the build log ends without errors.
4. Run the first-run check in `INSTALL-AND-DEPLOY.md` on the live address: sign in, upload a real 1-3 MB photo, publish, view on a phone, search, submit a test contribution, create a draft from it, delete the test content.
5. On a phone: Android Chrome "Install app"; iPhone Safari "Add to Home Screen"; switch to airplane mode and open the app.
6. Confirm you cannot reach admin data signed out: open `/api/admin/articles` in a private window; it must show "Sign in is required."
7. Have the legal pages reviewed; set `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_CONTACT_EMAIL`; connect your domain.
8. Turn on Supabase backups for your plan; keep the secret/service-role key only in Netlify; rotate it if it is ever shown anywhere.
9. Run `npm audit` before each release.

## 6. Assessment

**Prepared for a staging deployment, but not yet verified as production-ready.** The code, database rules and workflows behave correctly in every test I could run (about 120 automated checks plus accessibility and security scans), and I found and fixed the real defects those tests exposed. But the three services that matter most in production (Supabase Auth, Supabase Storage and Netlify) were stand-ins or absent, so I cannot honestly certify production readiness. Treat it as **production-ready once steps 1-6 above pass on your staging and then production projects, and the legal pages are reviewed.**
