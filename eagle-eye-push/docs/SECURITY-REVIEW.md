# Security review (December 2026)

Checked in this repository. Items marked "not tested live" need confirming on your own Supabase and Netlify.

| Area | Result |
|---|---|
| Admin access | Every admin API route verifies the sign-in token **and** an `admin_users` row on the server. Without sign-in all admin routes returned 401 (tested). Admin pages send `no-store` and `noindex`. |
| Database rules (RLS) | Tested on a scratch PostgreSQL: visitors see only live published articles, categories and public settings; blocked from submissions, admin records, media and the decision log; cannot write anything. Editors cannot add admins; the decision log cannot be edited or deleted. Scripts: `supabase/tests`. Not tested live on Supabase. |
| Secrets | Build test with a fake service key: it appeared in **0** browser files. Only server code reads it. `.env*` files are git-ignored; `.env.example` holds placeholders only. No password exists anywhere in the project. |
| Input validation | Article, submission and upload input is validated on the server (lengths, types, slug format, ids, dates). Article text is stored and shown as plain text, never HTML. Cover images must come from your own storage. |
| XSS | React escapes all text; JSON-LD and RSS are escaped; tests cover HTML in titles, text, RSS and structured data. |
| Uploads | Admin only; real file type read from the file contents (JPG, PNG, WebP, AVIF); 4 MB conservative application limit; random file names; failed records remove the stored file. |
| Public form | Hidden spam field, 10 valid submissions per hour per connection, 60 KB request cap (413 above that), source link required for news and video, submissions never auto-publish. |
| CSRF | Admin API uses a bearer token in a header (not cookies), so cross-site form posts cannot act as the admin. |
| Headers | HSTS, nosniff, frame denial, strict referrer policy, restricted browser features, and a CSP limiting framing, base URL, form targets and plugins. Script-source rules are left open because Next.js needs inline scripts. |
| Service worker | Verified in a real browser: it stores only public static files and the offline page, never pages, `/admin` or `/api`. With the server stopped, an unvisited page showed the offline page. |
| Dependencies | `npm audit`: 0 vulnerabilities (Next's bundled PostCSS is overridden to a patched version; see `package.json` overrides). Re-run `npm audit` before each release. |
| Rate limiting | In server memory, per instance. Slows bursts but is not a strict global limit. Use a shared store (for example Upstash Redis) if you need one. |

## Recommended before launch
- Turn on email confirmation settings and a strong password policy in Supabase Authentication.
- Add a CAPTCHA (for example Cloudflare Turnstile) if spam appears.
- Back up the database (Supabase scheduled backups) and rotate keys if one is ever exposed.
