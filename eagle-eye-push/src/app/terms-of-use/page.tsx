import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms of use", alternates: { canonical: "/terms-of-use" } };

export default function TermsOfUse() {
  return <LegalPage eyebrow="THE RULES" title="Terms of use" intro="Please read these terms before using Eagle Eye or sending us a contribution.">
    <h2>Reading</h2>
    <p>Reading Eagle Eye is free. You may share links to our articles. You may not copy substantial parts of our content elsewhere without permission, apart from brief quotation with clear credit and a link.</p>
    <h2>Contributions</h2>
    <ul>
      <li>Submitting a contribution does not guarantee publication. Every submission is reviewed and may be edited, returned for revision, declined or removed.</li>
      <li>You confirm that you wrote the contribution or have the right to submit it, and that it is submitted in good faith.</li>
      <li>You keep ownership of your work. By submitting it you give Eagle Eye a non-exclusive permission to edit, publish and display it on the site and in related feeds and sharing previews.</li>
      <li>You must follow the <Link href="/community-guidelines">community contribution guidelines</Link> and the <Link href="/copyright-and-attribution">copyright and attribution policy</Link>.</li>
    </ul>
    <h2>Accuracy and opinions</h2>
    <p>We work to publish accurate material, but we cannot guarantee that every statement is complete or error-free. Opinion pieces express the views of their authors, not necessarily of Eagle Eye. Nothing on the site is professional legal, medical or financial advice.</p>
    <h2>Acceptable use</h2>
    <p>Do not attempt to break into, overload or interfere with the site, its administration area or its database, and do not use automated tools to submit spam.</p>
    <h2>Links to other sites</h2>
    <p>We link to outside sources. We do not control them and are not responsible for their content.</p>
    <h2>Changes</h2>
    <p>We may update these terms. The date at the top shows when they last changed. Continuing to use the site means you accept the current version.</p>
    <p>Questions? See the <Link href="/contact">contact page</Link>.</p>
  </LegalPage>;
}
