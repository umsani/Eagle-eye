import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleView from "@/components/ArticleView";
import ArticleCard from "@/components/ArticleCard";
import { getArticleBySlug, getRelated, usingSamples } from "@/lib/content";
import { jsonLdString, siteUrl } from "@/lib/seo";

export const revalidate = 60;
export function generateStaticParams() { return []; }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticleBySlug(slug);
  if (!a) return { title: "Article not found" };
  const title = a.seoTitle || a.title, description = a.seoDescription || a.excerpt;
  return { title, description, alternates: { canonical: `/article/${a.slug}` },
    openGraph: { type: "article", title, description, publishedTime: a.publishedAt, modifiedTime: a.updatedAt, authors: [a.author], images: a.image ? [a.image] : undefined },
    twitter: { card: "summary_large_image", title, description } };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getArticleBySlug(slug);
  if (!a) notFound();
  const related = await getRelated(a);
  const base = siteUrl();
  const ld = { "@context": "https://schema.org", "@type": "NewsArticle", headline: a.title, description: a.excerpt,
    mainEntityOfPage: `${base}/article/${a.slug}`, datePublished: a.publishedAt, dateModified: a.updatedAt ?? a.publishedAt,
    author: { "@type": "Person", name: a.author }, publisher: { "@type": "Organization", name: "Eagle Eye", logo: { "@type": "ImageObject", url: `${base}/icon-512.png` } },
    image: a.image ? [a.image.startsWith("http") ? a.image : `${base}${a.image}`] : undefined, articleSection: a.category };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(ld) }} />
    <ArticleView title={a.title} excerpt={a.excerpt} author={a.author} dateLabel={a.date} readTime={a.readTime}
      category={a.category} categorySlug={a.categorySlug} image={a.image} imageAlt={a.imageAlt} body={a.body} />
    {usingSamples() && <div className="article-page"><div className="editor-note"><strong>Editorial note</strong><p>This is demonstration content shown because the database is not connected yet. It is not a report of breaking news.</p></div></div>}
    {related.length > 0 && <section className="section-wrap related"><h2>More from {a.category}</h2><div className="article-grid">{related.map(r => <ArticleCard key={r.slug} article={r}/>)}</div></section>}
  </>;
}
