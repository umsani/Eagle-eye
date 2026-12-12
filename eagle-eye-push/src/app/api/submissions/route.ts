import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { parseSubmission } from "@/lib/submission-input";
import { rateLimited } from "@/lib/rate-limit";

export async function POST(request: Request) {
  // Netlify provides this trusted client-IP header. The forwarded header is a local/other-host fallback.
  const ip = request.headers.get("x-nf-client-connection-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  // Read the body as text first so an oversized request is refused before it is parsed.
  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > 60_000) return NextResponse.json({ error: "That submission is too large." }, { status: 413 });
    body = JSON.parse(text);
  } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const parsed = parseSubmission(body);
  if ("spam" in parsed) return NextResponse.json({ ok: true }); // looks successful to bots, nothing is stored
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  // Only valid submissions use up the allowance, so typing mistakes never lock someone out. Many readers share one
  // mobile-network address, so the limit is generous: it stops floods, not ordinary contributors.
  if (rateLimited(`submit:${ip}`, 10, 60 * 60 * 1000))
    return NextResponse.json({ error: "Too many submissions from this connection. Please try again later." }, { status: 429 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ error: "The submission service is not connected yet. Configure Supabase using the setup guide." }, { status: 503 });
  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await supabase.from("submissions").insert({ ...parsed.value, status: "pending" });
  if (error) return NextResponse.json({ error: "We could not save your contribution. Please try again later." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
