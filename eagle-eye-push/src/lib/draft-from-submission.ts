import { slugify } from "@/lib/article-input";

type Sub = { title: string; content: string; contributor_name: string; submission_type: string; source_url: string | null };

// Which desk a contribution most likely belongs to. The editor can change it before publishing.
export function categorySlugFor(type: string) {
  switch (type) {
    case "Opinion": return "opinions";
    case "Educational content": return "education";
    case "Video link": return "videos";
    default: return "world-news";
  }
}

export function buildDraft(s: Sub, categoryId: string, categoryName: string) {
  const paragraphs = s.content.split(/\n{2,}/).map(p => p.trim()).filter(Boolean);
  const body = [...paragraphs];
  if (s.source_url) body.push(`Original source: ${s.source_url}`);
  body.push(`Contributed by ${s.contributor_name}. Reviewed and edited by Eagle Eye.`);
  const flat = paragraphs.join(" ").replace(/\s+/g, " ");
  const excerpt = flat.length > 280 ? `${flat.slice(0, 277).trimEnd()}…` : flat;
  const words = body.join(" ").split(/\s+/).length;
  return {
    title: s.title, slug: slugify(s.title) || "contribution", excerpt, body, category_id: categoryId, category: categoryName,
    author_name: s.contributor_name, status: "draft" as const, reading_minutes: Math.max(1, Math.round(words / 220))
  };
}
