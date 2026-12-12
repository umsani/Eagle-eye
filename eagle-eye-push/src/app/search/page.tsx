import type { Metadata } from "next";
import { Search } from "lucide-react";
import ArticleCard from "@/components/ArticleCard";
import { searchArticles } from "@/lib/content";
import { cleanSearchQuery } from "@/lib/seo";

export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };
export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { q } = await searchParams;
  const query = cleanSearchQuery(Array.isArray(q) ? q[0] : q);
  const results = query.length >= 2 ? await searchArticles(query) : [];
  return <div className="page-wrap">
    <div className="page-intro"><span className="eyebrow">EAGLE EYE / SEARCH</span><h1>Search</h1>
      <form action="/search" method="get" role="search" className="search-form">
        <label htmlFor="q" className="sr-only">Search stories</label>
        <input id="q" name="q" type="search" defaultValue={query} maxLength={100} placeholder="Search headlines and stories" autoComplete="off" />
        <button className="button button-dark" type="submit"><Search size={15}/> Search</button>
      </form>
    </div>
    {query.length >= 2 && <p className="search-count" role="status">{results.length} {results.length === 1 ? "result" : "results"} for “{query}”</p>}
    {results.length > 0 ? <div className="article-grid">{results.map(a => <ArticleCard key={a.slug} article={a} headingLevel={2}/>)}</div>
      : query.length >= 2 ? <div className="empty-state"><h2>No stories found.</h2><p>Try different words, or browse the topic desks from the menu.</p></div>
      : <div className="empty-state"><p>Type at least two characters to search.</p></div>}
  </div>;
}
