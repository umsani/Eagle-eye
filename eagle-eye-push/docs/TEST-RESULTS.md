# Test results

See **AUDIT-REPORT.md** for the full final audit (staging-style tests, defects found and fixed, manual actions, readiness assessment). Summary below.

Run on the final code in the build environment. Commands: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

| Check | Result |
|---|---|
| TypeScript | clean |
| Lint | 0 errors, 0 warnings |
| Staging-style API audit (real PostgreSQL + PostgREST) | 73 of 73 pass |
| Browser audit (admin flows, upload, review, mobile, installability) | 33 of 33 pass |
| Unit tests | 17 of 17 pass (article validation, upload type detection, submissions, spam field, drafts from submissions, RSS/JSON-LD escaping, search text, bundled SVG files) |
| Production build | passes, 24 pages |
| `npm audit` | 0 vulnerabilities |
| Database | `eagle-eye-supabase-setup.sql` ran 3 times without errors on a scratch PostgreSQL 16 with Supabase stand-ins; policy tests, search tests and the submission-to-draft SQL all gave expected results |
| Public pages vs. a stand-in database | database article shown, sample stories hidden, custom SEO title and canonical link, 404 for missing article, only published and not-future articles requested, HTML in text shown as text |
| Public form | validation, spam field, 11th valid request in an hour blocked (429), only valid submissions stored, oversized request refused (413) |
| SEO | robots.txt, sitemap.xml, feed.xml, NewsArticle structured data and canonical links verified with a configured site address |
| Accessibility | automated axe scan (WCAG 2.0/2.1 A and AA plus best practices): 15 pages x light/dark x desktop/mobile = 60 scans, 0 violations. Admin pages need sign-in and were not scanned. |
| Theme / mobile | toggle works and persists; menu opens in both themes; no sideways scrolling on checked pages |
| PWA | service worker registers; caches only public static files; offline page appears when the server is down |

## Not tested
- A real Supabase project and a real Netlify deployment (use the first-run check in `INSTALL-AND-DEPLOY.md`).
- The admin screens in a signed-in browser session, and image upload to real storage.
- Installing the app on physical phones; screen reader use beyond automated checks.
