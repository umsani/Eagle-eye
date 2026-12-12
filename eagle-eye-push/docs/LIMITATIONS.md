# Remaining limitations

1. **Not yet run against your real Supabase and Netlify.** Follow the first-run check and report anything unexpected.
2. **No email to contributors.** "Request revision" is recorded inside the dashboard; contact the person yourself. Automatic email needs a provider you choose.
3. **No screens yet for** categories, site settings, homepage layout and administrator management. They work through SQL (see `ADMIN-SETUP.md`). Featuring a story is a checkbox on the article.
4. **Uploads are limited to 4 MB** by the application’s conservative 4 MB upload cap. Larger files would need direct-to-storage uploads.
5. **Rate limits are per server instance**, not global.
6. **No comments**, no reader accounts, no newsletter.
7. **Legal pages are drafts** based on what the site does. They need review by a qualified lawyer, plus your jurisdiction and contact details, before launch.
8. **Admin screens were not scanned for accessibility**, and no testing was done with real screen readers.
9. **Search** uses simple word matching (no spelling correction or other languages).
10. Sample stories appear only when Supabase is not connected, and are labelled as demonstration content.
