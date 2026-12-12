import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "/privacy-policy" } };

export default function PrivacyPolicy() {
  return <LegalPage eyebrow="YOUR DATA" title="Privacy policy" intro="What Eagle Eye collects, why, and the choices you have.">
    <h2>Reading the site</h2>
    <p>You do not need an account to read Eagle Eye. We do not use advertising trackers, and this version of the site does not run analytics. If that changes, this policy will be updated first.</p>
    <h2>What we collect when you contribute</h2>
    <p>When you use the <Link href="/contribute">contribution form</Link> we store the name or pen name you enter, your email address, the contribution itself and any source link you provide. Our editors use this to review your contribution and, if needed, contact you about it. We do not sell this information.</p>
    <h2>Administrators</h2>
    <p>Authorised editors sign in with an email address and password. Sign-in is handled by our database provider, Supabase.</p>
    <h2>Service providers</h2>
    <p>The website is hosted by Netlify and its data is stored with Supabase. These providers process data on our behalf and keep technical logs, such as IP addresses, to run and secure their services.</p>
    <h2>Cookies and local storage</h2>
    <p>Readers receive no tracking cookies. Your browser stores your light or dark theme choice on your own device. If you install Eagle Eye as an app, your device keeps a small set of public files so the site can show an offline page. Signed-in editors have a session stored in their browser.</p>
    <h2>Keeping and deleting your data</h2>
    <p>We keep contributions for as long as needed for editorial review and our records. You can ask us to correct or delete your contribution details through the <Link href="/contact">contact page</Link>. Published articles are part of the public record, but we will consider removal requests in good faith.</p>
    <h2>Children</h2>
    <p>Eagle Eye is a general news site and is not directed at children. Please do not submit personal information about children.</p>
    <h2>Changes</h2>
    <p>We will update this page when our practices change and show the date at the top.</p>
  </LegalPage>;
}
