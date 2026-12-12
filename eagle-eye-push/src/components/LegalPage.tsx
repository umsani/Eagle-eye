export default function LegalPage({ eyebrow, title, intro, updated = "December 2026", children }:
  { eyebrow: string; title: string; intro: string; updated?: string; children: React.ReactNode }) {
  return <div className="page-wrap narrow">
    <div className="page-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{intro}</p><p className="legal-updated">Last updated: {updated}</p></div>
    <div className="prose">{children}</div>
  </div>;
}
