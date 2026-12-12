import Link from "next/link";
export default function Footer() {
  return <footer className="footer">
    <div className="footer-inner">
      <div><Link href="/" className="footer-brand">EAGLE EYE</Link><p>Independent perspectives. Clear context.<br/>See beyond the headlines.</p></div>
      <div><h2>Explore</h2><Link href="/category/world-news">World News</Link><Link href="/category/technology">Technology</Link><Link href="/category/education">Education</Link></div>
      <div><h2>Participate</h2><Link href="/contribute">Submit content</Link><Link href="/community-guidelines">Contribution guidelines</Link><Link href="/about">About Eagle Eye</Link><Link href="/contact">Contact</Link></div>
      <div><h2>Policies</h2><Link href="/editorial-policy">Editorial policy</Link><Link href="/corrections-policy">Corrections policy</Link><Link href="/copyright-and-attribution">Copyright &amp; attribution</Link><Link href="/privacy-policy">Privacy policy</Link><Link href="/terms-of-use">Terms of use</Link><a href="/feed.xml">RSS feed</a></div>
    </div>
    <div className="copyright">© {new Date().getFullYear()} Eagle Eye. All rights reserved.</div>
  </footer>;
}
