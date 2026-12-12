import { getLatestArticles } from "@/lib/content";
import { buildRss, siteUrl } from "@/lib/seo";

export const revalidate = 600;

export async function GET() {
  const items = await getLatestArticles(30);
  const xml = buildRss(items.map(a => ({ slug: a.slug, title: a.title, excerpt: a.excerpt, category: a.category, author: a.author, publishedAt: a.publishedAt })), siteUrl());
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" } });
}
