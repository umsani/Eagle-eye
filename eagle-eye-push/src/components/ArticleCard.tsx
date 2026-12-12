import Image from "next/image";
import Link from "next/link";
import type { Article } from "@/lib/articles";
export default function ArticleCard({ article, compact = false, headingLevel = 3 }: { article: Article; compact?: boolean; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return <article className={`article-card ${compact ? "compact" : ""}`}>
    <Link href={`/article/${article.slug}`} className="article-image" aria-hidden="true" tabIndex={-1}><Image src={article.image} alt={article.imageAlt ?? ""} width={800} height={450} sizes="(max-width: 700px) 100vw, 600px" unoptimized={article.image.endsWith(".svg")} /></Link>
    <div className="article-copy">
      <Link className="eyebrow" href={`/category/${article.categorySlug ?? article.category.toLowerCase().replaceAll(" ", "-")}`}>{article.category}</Link>
      <Heading><Link href={`/article/${article.slug}`}>{article.title}</Link></Heading>
      <p>{article.excerpt}</p>
      <div className="article-meta">{article.author} <span>·</span> {article.date} <span>·</span> {article.readTime}</div>
    </div>
  </article>;
}
