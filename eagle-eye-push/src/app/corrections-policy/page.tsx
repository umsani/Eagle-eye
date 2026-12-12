import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Corrections policy", alternates: { canonical: "/corrections-policy" } };

export default function CorrectionsPolicy() {
  return <LegalPage eyebrow="OUR STANDARDS" title="Corrections policy" intro="We aim to be accurate, and to fix mistakes openly when we are not.">
    <h2>Reporting an error</h2>
    <p>If you believe something we published is wrong, tell us through the <Link href="/contribute">contribution form</Link> using the “Correction or tip” type. Please include the article address, the sentence in question and, where possible, a source showing the correct information.</p>
    <h2>How we handle it</h2>
    <ul>
      <li>An editor reviews the report and checks it against reliable sources.</li>
      <li>If the article contains a material error, we correct it and add a visible note saying what changed and when.</li>
      <li>Small typing and style fixes may be made without a note.</li>
      <li>If an article cannot be corrected responsibly, we may unpublish it.</li>
    </ul>
    <h2>Opinion and analysis</h2>
    <p>Opinions are the views of their authors. Factual claims inside opinion pieces are held to the same standard as news.</p>
    <h2>Response times</h2>
    <p>Eagle Eye is independently run. We will review reports as quickly as we reasonably can but cannot promise a fixed response time.</p>
  </LegalPage>;
}
