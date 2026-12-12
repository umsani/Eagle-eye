import Image from "next/image";
import Link from "next/link";
export type ArticleViewProps = {
  title: string; excerpt: string; author: string; dateLabel: string; readTime: string;
  category: string; categorySlug?: string; image?: string | null; imageAlt?: string | null; body: string[];
};

// Shared reading layout. Text is rendered as plain text by React, so article content cannot inject HTML or scripts.
export default function ArticleView(a: ArticleViewProps) {
  return <article className="article-page">
    {a.categorySlug ? <Link href={`/category/${a.categorySlug}`} className="eyebrow">← {a.category}</Link> : <span className="eyebrow">{a.category}</span>}
    <h1>{a.title}</h1>
    <p className="article-deck">{a.excerpt}</p>
    <div className="article-meta article-byline">{a.author} <span>·</span> {a.dateLabel} <span>·</span> {a.readTime}</div>
    {a.image && <Image className="article-hero-image" src={a.image} alt={a.imageAlt ?? ""} width={1200} height={675} priority sizes="(max-width: 840px) 100vw, 800px" unoptimized={a.image.endsWith(".svg") || a.image.startsWith("blob:")} />}
    <div className="article-body">{a.body.map((p, i) => <p key={i}>{p}</p>)}</div>
  </article>;
}
