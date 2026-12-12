import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Community contribution guidelines", alternates: { canonical: "/community-guidelines" } };

export default function CommunityGuidelines() {
  return <LegalPage eyebrow="TAKE PART" title="Community contribution guidelines" intro="What we welcome, what we cannot publish, and what happens after you submit.">
    <h2>What we welcome</h2>
    <ul>
      <li>News reports and summaries that link to the original source.</li>
      <li>Original articles, opinion and analysis.</li>
      <li>Educational material and relevant video links.</li>
      <li>Community stories and corrections.</li>
    </ul>
    <h2>What we cannot publish</h2>
    <ul>
      <li>Material you did not write and do not have permission to share.</li>
      <li>False or misleading claims, or claims about named people that you cannot support.</li>
      <li>Hate, harassment or incitement to violence.</li>
      <li>Private information about other people, such as addresses, phone numbers or account details.</li>
      <li>Advertising, spam or promotional material presented as news.</li>
    </ul>
    <h2>Sources and attribution</h2>
    <p>News summaries and video links must include a link to the original source. Credit anyone whose work or information you use.</p>
    <h2>What happens next</h2>
    <p>Every submission enters a review queue and is never published automatically. An editor may approve it, ask you to revise it, or decline it. Approved pieces are edited by our team before publication, and we may change the headline, summary or text. We do not pay for contributions.</p>
    <p>Read the <Link href="/editorial-policy">editorial policy</Link>, then <Link href="/contribute">send your contribution</Link>.</p>
  </LegalPage>;
}
