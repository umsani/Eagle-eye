export type ArticleInput = {
  title: string; slug: string; excerpt: string; body: string[]; category_id: string | null;
  author_name: string; cover_image_url: string | null; cover_image_alt: string | null;
  seo_title: string | null; seo_description: string | null; is_featured: boolean;
  published_at?: string | null; reading_minutes: number; category: string;
};

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: string) => uuid.test(value);

export function slugify(text: string) {
  return text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90);
}

const clean = (value: unknown, max: number) => String(value ?? "").replace(/\u0000/g, "").trim().slice(0, max);

function safeImageUrl(value: unknown): string | null {
  const text = clean(value, 600);
  if (!text) return null;
  if (text.startsWith("/images/")) return text;
  try {
    const url = new URL(text);
    const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin : "";
    // Only images from this site's own storage are accepted, never arbitrary outside links.
    if (url.protocol === "https:" && supabase && url.origin === supabase && url.pathname.includes("/storage/v1/object/public/article-media/")) return url.toString();
  } catch { /* fall through */ }
  return "invalid";
}

// Validates admin input on the server. Article text is stored as plain paragraphs and always
// rendered as text, never as HTML, which removes the main route for script injection.
export function parseArticleInput(raw: unknown, categoryName: (id: string) => string | undefined):
  { value: ArticleInput } | { error: string } {
  if (!raw || typeof raw !== "object") return { error: "Invalid request body." };
  const b = raw as Record<string, unknown>;
  const title = clean(b.title, 200);
  if (title.length < 3) return { error: "Add a headline of at least 3 characters." };
  const slug = clean(b.slug, 120) ? slugify(String(b.slug)) : slugify(title);
  if (!slug) return { error: "The web address could not be created from the headline. Enter a slug." };
  const excerpt = clean(b.excerpt, 400);
  if (excerpt.length < 10) return { error: "Add a summary of at least 10 characters." };
  const paragraphs = (Array.isArray(b.body) ? b.body : String(b.body ?? "").split(/\n{2,}/))
    .map(p => clean(p, 8000)).filter(Boolean);
  if (paragraphs.length === 0) return { error: "Add the article text." };
  if (paragraphs.join(" ").length > 60000) return { error: "The article is too long (60,000 character limit)." };
  const categoryId = clean(b.category_id, 40);
  if (!categoryId || !isUuid(categoryId)) return { error: "Choose a category." };
  const catName = categoryName(categoryId);
  if (!catName) return { error: "That category does not exist." };
  const author = clean(b.author_name, 100) || "Eagle Eye Editorial";
  const cover = safeImageUrl(b.cover_image_url);
  if (cover === "invalid") return { error: "The cover image must be uploaded through the media uploader." };
  let publishedAt: string | null | undefined;
  if (b.published_at) {
    const date = new Date(String(b.published_at));
    if (Number.isNaN(date.getTime())) return { error: "The publication date is not valid." };
    publishedAt = date.toISOString();
  }
  const words = paragraphs.join(" ").split(/\s+/).length;
  return { value: {
    title, slug, excerpt, body: paragraphs, category_id: categoryId, category: catName, author_name: author,
    cover_image_url: cover, cover_image_alt: clean(b.cover_image_alt, 200) || null,
    seo_title: clean(b.seo_title, 70) || null, seo_description: clean(b.seo_description, 170) || null,
    is_featured: b.is_featured === true, published_at: publishedAt,
    reading_minutes: Math.max(1, Math.round(words / 220))
  } };
}
