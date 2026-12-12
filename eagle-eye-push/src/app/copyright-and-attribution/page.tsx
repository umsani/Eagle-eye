import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Copyright and attribution", alternates: { canonical: "/copyright-and-attribution" } };

export default function CopyrightPolicy() {
  return <LegalPage eyebrow="OWNERSHIP" title="Copyright and attribution" intro="How we treat other people's work, and how to ask us to remove yours.">
    <h2>Our approach</h2>
    <p>We aim to respect the rights of writers, photographers and publishers. We link to original sources, credit them clearly and keep quotations short.</p>
    <h2>Contributors</h2>
    <p>Only submit text, images and video links that you created or have permission to share. Contributors are credited by the name they provide. Do not submit images you do not have the right to use.</p>
    <h2>Images</h2>
    <p>Featured images on Eagle Eye are uploaded by our editors, who are responsible for having the right to use them.</p>
    <h2>Asking us to remove or credit your work</h2>
    <p>If you believe material on Eagle Eye uses your work without permission, send us a message through the <Link href="/contact">contact page</Link> with:</p>
    <ul>
      <li>the address of the page and a description of your work;</li>
      <li>how you can show you own it, such as a link to the original;</li>
      <li>what you would like us to do, for example remove it or add credit;</li>
      <li>your name and contact details.</li>
    </ul>
    <p>We will review requests promptly and in good faith. Where appropriate we will remove the material or add credit.</p>
  </LegalPage>;
}
