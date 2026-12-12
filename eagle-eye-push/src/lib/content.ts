import { createClient } from "@supabase/supabase-js";
import { articles as sampleArticles, categories as sampleCategories, categorySlug, type Article } from "@/lib/articles";

// Public reading uses the anon key only. Row Level Security guarantees that visitors can
// see published articles and nothing else. When Supabase is not configured (for example a
// first local run) the site falls back to the clearly-labelled sample stories.
export type Category = { name: string; slug: string };
type Row = {
  slug: string; title: string; excerpt: string; body: unknown; author_name: string; published_at: string | null; updated_at: string | null;
  cover_image_url: string | null; cover_image_alt: string | null; seo_title: string | null; seo_description: string | null;
  is_featured: boolean; reading_minutes: number | null; category: string; categories: { name: string; slug: string } | null;
};

function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("YOUR_PROJECT")) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
export const usingSamples = () => db() === null;

const formatDate = (iso: string | null) => iso
  ? new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : "";

function toArticle(r: Row): Article {
  const name = r.categories?.name ?? r.category;
  return {
    slug: r.slug, category: name, categorySlug: r.categories?.slug ?? categorySlug(name), title: r.title, excerpt: r.excerpt,
    author: r.author_name, date: formatDate(r.published_at), readTime: `${r.reading_minutes ?? 1} min read`,
    image: r.cover_image_url || "/images/world.svg", imageAlt: r.cover_image_alt ?? "", featured: r.is_featured,
    body: Array.isArray(r.body) ? r.body.map(String) : [], seoTitle: r.seo_title ?? undefined,
    seoDescription: r.seo_description ?? undefined, publishedAt: r.published_at ?? undefined, updatedAt: r.updated_at ?? undefined
  };
}

const COLUMNS = "slug,title,excerpt,body,author_name,published_at,updated_at,cover_image_url,cover_image_alt,seo_title,seo_description,is_featured,reading_minutes,category,categories(name,slug)";

export async function getCategories(): Promise<Category[]> {
  const client = db();
  if (!client) return sampleCategories.map(name => ({ name, slug: categorySlug(name) }));
  const { data, error } = await client.from("categories").select("name,slug").eq("is_visible", true).order("sort_order");
  if (error || !data?.length) return sampleCategories.map(name => ({ name, slug: categorySlug(name) }));
  return data;
}

export async function getLatestArticles(limit = 12, category?: string): Promise<Article[]> {
  const client = db();
  if (!client) {
    const all = category ? sampleArticles.filter(a => categorySlug(a.category) === category) : sampleArticles;
    return all.slice(0, limit).map(a => ({ ...a, categorySlug: categorySlug(a.category) }));
  }
  let q = client.from("articles").select(COLUMNS).eq("status", "published").lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false }).limit(limit);
  if (category) {
    const { data: cat } = await client.from("categories").select("id").eq("slug", category).maybeSingle();
    if (!cat) return [];
    q = q.eq("category_id", cat.id);
  }
  const { data, error } = await q;
  if (error || !data) return [];
  return (data as unknown as Row[]).map(toArticle);
}

export async function getFeaturedArticles(limit = 3): Promise<Article[]> {
  const client = db();
  if (!client) return sampleArticles.filter(a => a.featured).slice(0, limit);
  const { data, error } = await client.from("articles").select(COLUMNS).eq("status", "published")
    .lte("published_at", new Date().toISOString()).eq("is_featured", true)
    .order("featured_rank", { ascending: true, nullsFirst: false }).order("published_at", { ascending: false }).limit(limit);
  if (error || !data) return [];
  return (data as unknown as Row[]).map(toArticle);
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const client = db();
  if (!client) return sampleArticles.find(a => a.slug === slug) ?? null;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return null;
  const { data } = await client.from("articles").select(COLUMNS).eq("slug", slug).eq("status", "published")
    .lte("published_at", new Date().toISOString()).maybeSingle();
  return data ? toArticle(data as unknown as Row) : null;
}

export async function getRelated(article: Article, limit = 3): Promise<Article[]> {
  const items = await getLatestArticles(limit + 1, article.categorySlug ?? categorySlug(article.category));
  return items.filter(a => a.slug !== article.slug).slice(0, limit);
}

export async function searchArticles(q: string, limit = 20): Promise<Article[]> {
  if (q.length < 2) return [];
  const client = db();
  if (!client) {
    const needle = q.toLowerCase();
    return sampleArticles.filter(a => `${a.title} ${a.excerpt} ${a.body.join(" ")}`.toLowerCase().includes(needle)).slice(0, limit);
  }
  const { data, error } = await client.rpc("search_articles", { search_text: q, max_results: limit });
  if (error || !data) return [];
  const { data: cats } = await client.from("categories").select("id,name,slug");
  return (data as unknown as (Row & { category_id: string | null })[]).map(r => {
    const c = cats?.find(x => x.id === r.category_id);
    return toArticle({ ...r, categories: c ? { name: c.name, slug: c.slug } : null });
  });
}

export async function getSitemapEntries(): Promise<{ slug: string; updatedAt?: string }[]> {
  const client = db();
  if (!client) return sampleArticles.map(a => ({ slug: a.slug }));
  const { data } = await client.from("articles").select("slug,updated_at").eq("status", "published")
    .lte("published_at", new Date().toISOString()).order("published_at", { ascending: false }).limit(1000);
  return (data ?? []).map(r => ({ slug: r.slug, updatedAt: r.updated_at ?? undefined }));
}
