import Link from "next/link";
import { ArrowRight, ArrowUpRight, Globe2, Send } from "lucide-react";
import ArticleCard from "@/components/ArticleCard";
import { getCategories, getFeaturedArticles, getLatestArticles } from "@/lib/content";

export const revalidate = 60;

export default async function HomePage() {
  const [latest, featuredList, categories] = await Promise.all([getLatestArticles(9), getFeaturedArticles(1), getCategories()]);
  const lead = featuredList[0] ?? latest[0];
  const others = latest.filter(a => a.slug !== lead?.slug).slice(0, 8);
  return <>
    <section className="hero">
      <div className="hero-inner">
        <div className="hero-copy">
          <span className="kicker"><span className="live-dot"/> INDEPENDENT NEWS & IDEAS</span>
          <h1>See beyond<br/>the <em>headlines.</em></h1>
          <p>Understand the world through context, independent perspectives and stories that matter.</p>
          <div className="hero-actions"><Link href="/category/world-news" className="button button-light">Explore stories <ArrowRight size={17}/></Link><Link href="/about" className="text-link light-link">About Eagle Eye <ArrowUpRight size={16}/></Link></div>
        </div>
        <div className="hero-visual"><div className="globe-orbit orbit-one"/><div className="globe-orbit orbit-two"/><div className="globe"><Globe2 size={124} strokeWidth={0.8}/></div><span className="visual-label label-top">GLOBAL PERSPECTIVES</span><span className="visual-label label-bottom">FACTS · CONTEXT · IDEAS</span></div>
      </div>
      <div className="hero-bottom"><span>INDEPENDENT THINKING. INFORMED READERSHIP.</span><span>EST. 2026</span></div>
    </section>
    <section className="section-wrap">
      <div className="section-heading"><div><span className="eyebrow">THE LATEST</span><h2>Stories worth your attention</h2></div><Link href="/category/world-news" className="text-link">View all stories <ArrowUpRight size={16}/></Link></div>
      {lead ? <div className="featured-layout"><div className="featured-main"><ArticleCard article={lead}/></div><div className="side-stories">{others.map(a => <ArticleCard key={a.slug} article={a} compact/>)}</div></div>
        : <div className="empty-state"><h2>The first stories are on the way.</h2><p>Published reporting and analysis will appear here. Every piece is reviewed before it goes live.</p></div>}
    </section>
    <section className="topics-section"><div className="section-wrap"><span className="eyebrow">EXPLORE THE DESK</span><h2>Follow the topics that shape our world.</h2><div className="topic-grid">{categories.map((c, i) => <Link href={`/category/${c.slug}`} className="topic-tile" key={c.slug}><span>0{i + 1}</span><strong>{c.name}</strong><ArrowUpRight size={18}/></Link>)}</div></div></section>
    <section className="contribute-banner"><div><span className="eyebrow">YOUR VOICE MATTERS</span><h2>Have a story, insight or idea?</h2><p>Share your contribution with Eagle Eye. Every submission is reviewed before publication.</p></div><Link href="/contribute" className="button button-dark">Contribute to Eagle Eye <Send size={16}/></Link></section>
  </>;
}
