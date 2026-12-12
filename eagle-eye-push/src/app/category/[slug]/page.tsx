import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleCard from "@/components/ArticleCard";
import { getCategories, getLatestArticles } from "@/lib/content";

export const revalidate = 60;
export function generateStaticParams() { return []; }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = (await getCategories()).find(c => c.slug === slug);
  return { title: category?.name ?? "Category", alternates: { canonical: `/category/${slug}` } };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = (await getCategories()).find(c => c.slug === slug);
  if (!category) notFound();
  const items = await getLatestArticles(30, slug);
  return <div className="page-wrap"><div className="page-intro"><span className="eyebrow">EAGLE EYE / TOPICS</span><h1>{category.name}</h1><p>Reporting, perspectives and ideas from the {category.name.toLowerCase()} desk.</p></div>
    {items.length ? <div className="article-grid">{items.map(a => <ArticleCard key={a.slug} article={a} headingLevel={2}/>)}</div> : <div className="empty-state"><h2>More stories are on the way.</h2><p>This desk is being prepared. Check back soon for reviewed and published content.</p></div>}
  </div>;
}
