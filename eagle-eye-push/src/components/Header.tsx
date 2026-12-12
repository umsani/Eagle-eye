import Link from "next/link";
import { Eye, Menu, Search } from "lucide-react";
import { getCategories } from "@/lib/content";
import ThemeToggle from "@/components/ThemeToggle";

export default async function Header() {
  const categories = await getCategories();
  return <header className="site-header">
    <div className="header-inner">
      <Link href="/" className="brand">
        <span className="brand-mark" aria-hidden="true"><Eye size={23}/></span>
        <span><strong>EAGLE EYE</strong><small>SEE BEYOND THE HEADLINES</small></span>
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        <Link href="/">Home</Link>
        {categories.slice(0,5).map(c => <Link key={c.slug} href={`/category/${c.slug}`}>{c.name}</Link>)}
        <Link href="/search" aria-label="Search" className="nav-search"><Search size={16}/></Link>
        <ThemeToggle/>
        <Link href="/contribute" className="nav-submit">Submit a story <span>↗</span></Link>
      </nav>
      <div className="mobile-tools"><ThemeToggle/></div>
      <details className="mobile-menu">
        <summary aria-label="Open menu"><Menu/></summary>
        <div className="mobile-menu-panel">
          <Link href="/">Home</Link>
          {categories.map(c => <Link key={c.slug} href={`/category/${c.slug}`}>{c.name}</Link>)}
          <Link href="/search">Search</Link>
          <Link href="/contribute">Submit a story</Link>
        </div>
      </details>
    </div>
    <div className="category-strip">
      <div className="category-inner">{categories.map(c => <Link key={c.slug} href={`/category/${c.slug}`}>{c.name}</Link>)}</div>
    </div>
  </header>;
}
