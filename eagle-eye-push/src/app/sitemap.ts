import type { MetadataRoute } from "next";
import { getCategories, getSitemapEntries } from "@/lib/content";
import { siteUrl } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [cats, arts] = await Promise.all([getCategories(), getSitemapEntries()]);
  const fixed = ["", "/about", "/contribute", "/contact", "/editorial-policy", "/corrections-policy", "/community-guidelines", "/copyright-and-attribution", "/privacy-policy", "/terms-of-use"].map(p => ({ url: `${base}${p}`, changeFrequency: "daily" as const, priority: p === "" ? 1 : 0.5 }));
  return [
    ...fixed,
    ...cats.map(c => ({ url: `${base}/category/${c.slug}`, changeFrequency: "daily" as const, priority: 0.7 })),
    ...arts.map(a => ({ url: `${base}/article/${a.slug}`, lastModified: a.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 }))
  ];
}
