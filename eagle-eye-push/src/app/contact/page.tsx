import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { contactEmail } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  const email = contactEmail();
  return <LegalPage eyebrow="GET IN TOUCH" title="Contact Eagle Eye" intro="How to reach the editorial team.">
    <h2>Send a story, opinion or tip</h2>
    <p>Use the <Link href="/contribute">contribution form</Link>. Every submission is read by an editor before anything is published.</p>
    <h2>Report an error</h2>
    <p>Choose “Correction or tip” on the <Link href="/contribute">contribution form</Link> and include the article address and what is wrong. Our process is described in the <Link href="/corrections-policy">corrections policy</Link>.</p>
    <h2>Copyright or removal requests</h2>
    <p>See <Link href="/copyright-and-attribution">Copyright and attribution</Link> for what to include in a request.</p>
    <h2>General enquiries</h2>
    {email ? <p>Email <a href={`mailto:${email}`}>{email}</a>.</p> : <p>A public email address has not been published yet. Until then, please use the contribution form above.</p>}
    <p>We read every message but cannot promise an individual reply to each.</p>
  </LegalPage>;
}
