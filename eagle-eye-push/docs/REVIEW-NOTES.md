# Integration review notes — 11 December 2026

This package was reviewed against the uploaded source ZIP, consolidated SQL and QA harness. The following compatibility and security updates were made after the earlier recorded QA run:

- Added Netlify deployment configuration and replaced old hosting-provider deployment instructions and privacy-policy hosting reference.
- Confirmed the lockfile already resolves to patched Next.js `15.5.29`, React/React DOM `19.3.1`, and Supabase JS `2.120.0`; raised the declared minimum versions and Node requirement to match the lockfile (Node 22).
- Added support for Supabase's current publishable/secret API keys while retaining legacy anon/service-role environment-variable fallbacks.
- Changed the submission limiter to prefer Netlify's trusted `x-nf-client-connection-ip` header.
- Hardened fresh-install authorization helpers by keeping `private.is_admin()` and `private.is_owner()` in the non-exposed `private` schema with an empty function search path.
- Hardened the search RPC as `SECURITY INVOKER`, fixed its search path, and capped null/invalid result limits.
- Added a narrowly scoped migration to grant the server-only role the table privileges used by the website and install the search RPC without replacing the live private authorization helpers.

## Verification limits

The uploaded audit report records tests against a scratch PostgreSQL/PostgREST environment and browser stand-ins, not the user's actual Supabase or Netlify deployment. The updated files in this review package have not yet been rerun through the full automated test/build suite because dependency installation could not complete: the npm registry DNS lookup failed in this environment. The lockfile already pins patched package versions, but a clean install and build must still be verified before production. Do not treat this review ZIP as a completed live deployment.

The Supabase project metadata endpoint confirms project `xhiyjqnijvkabkucnizy` is `ACTIVE_HEALTHY`, but database inspection tools returned PostgreSQL password-authentication failures. Therefore, the live schema, grants, RLS policies and functions could not be re-read, and no SQL was applied to the live project.

## Product requirement discrepancy

The earlier feature summary specified five submissions per hour per connection. The uploaded code and its audit report now implement ten valid submissions per hour. This review retained ten because the audit notes that mobile-network users can share an IP address; confirm the intended limit before launch.

## Before production

1. Restore the Supabase database-tool connection and inspect the live schema/grants.
2. Apply `supabase/migrations/0004_runtime_access_and_search.sql` only after confirming the nine expected tables and current private helper functions.
3. Add the environment variables to Netlify; keep `SUPABASE_SECRET_KEY` server-only.
4. Deploy and test login, article publishing, storage uploads, submissions, search, sitemap, RSS, and RLS boundaries against the real services.
5. Review legal pages for jurisdiction, contact details and legal accuracy; perform a manual screen-reader review.
