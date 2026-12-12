// Public customer-care/editorial contact. A Netlify environment variable can override this default.
export function contactEmail(): string | null {
  const v = (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "echooff125@gmail.com").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? v : null;
}
