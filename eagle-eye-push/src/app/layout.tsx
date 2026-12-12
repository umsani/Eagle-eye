import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { siteUrl } from "@/lib/seo";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
  openGraph: { siteName: "Eagle Eye", type: "website", locale: "en_US" },
  title: { default: "Eagle Eye | See Beyond the Headlines", template: "%s | Eagle Eye" },
  description: "A personal global news and ideas publication covering world news, politics, education, technology, business and opinions.",
  applicationName: "Eagle Eye",
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/icon-192.png", sizes: "192x192", type: "image/png" }, { url: "/icon-512.png", sizes: "512x512", type: "image/png" }], apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Eagle Eye", statusBarStyle: "black-translucent" }
};
export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#101c2c" }, { media: "(prefers-color-scheme: dark)", color: "#0b1320" }], width: "device-width", initialScale: 1 };

// Runs before the page paints so a saved theme never flashes the wrong colours.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}`;

export const revalidate = 60;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head><body><a className="skip-link" href="#main">Skip to main content</a><Header/><main id="main" tabIndex={-1}>{children}</main><Footer/>
    <ServiceWorkerRegister />
  </body></html>;
}
