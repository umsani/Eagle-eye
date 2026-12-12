export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  const netlify = process.env.URL;
  const raw = explicit || netlify || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export const escapeXml = (s: string) =>
  s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

type FeedItem = { slug: string; title: string; excerpt: string; category: string; author: string; publishedAt?: string };

export function buildRss(items: FeedItem[], base: string) {
  const rows = items.map(i => `    <item>
      <title>${escapeXml(i.title)}</title>
      <link>${escapeXml(`${base}/article/${i.slug}`)}</link>
      <guid isPermaLink="true">${escapeXml(`${base}/article/${i.slug}`)}</guid>
      <description>${escapeXml(i.excerpt)}</description>
      <category>${escapeXml(i.category)}</category>
      <dc:creator>${escapeXml(i.author)}</dc:creator>${i.publishedAt ? `\n      <pubDate>${new Date(i.publishedAt).toUTCString()}</pubDate>` : ""}
    </item>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Eagle Eye</title>
    <link>${escapeXml(base)}</link>
    <atom:link href="${escapeXml(`${base}/feed.xml`)}" rel="self" type="application/rss+xml" />
    <description>See Beyond the Headlines. Independent news, analysis and ideas.</description>
    <language>en</language>
${rows}
  </channel>
</rss>
`;
}

// JSON-LD goes inside a <script> tag, so "<" is escaped to stop text from closing the tag early.
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export function cleanSearchQuery(raw: unknown): string {
  return String(raw ?? "").replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 100);
}
