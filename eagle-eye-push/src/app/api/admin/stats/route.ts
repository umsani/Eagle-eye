import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

// Simple counts for the dashboard header. Uses count-only queries, so no article text is read.
export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const now = new Date().toISOString();
  const count = async (q: PromiseLike<{ count: number | null; error: unknown }>) => { const r = await q; return r.error ? null : (r.count ?? 0); };
  const a = auth.adminClient;
  const [published, scheduled, drafts, archived, pending, revision, submissionsTotal] = await Promise.all([
    count(a.from("articles").select("id", { count: "exact", head: true }).eq("status", "published").lte("published_at", now)),
    count(a.from("articles").select("id", { count: "exact", head: true }).eq("status", "published").gt("published_at", now)),
    count(a.from("articles").select("id", { count: "exact", head: true }).eq("status", "draft")),
    count(a.from("articles").select("id", { count: "exact", head: true }).eq("status", "archived")),
    count(a.from("submissions").select("id", { count: "exact", head: true }).eq("status", "pending")),
    count(a.from("submissions").select("id", { count: "exact", head: true }).eq("status", "needs_revision")),
    count(a.from("submissions").select("id", { count: "exact", head: true }))
  ]);
  return NextResponse.json({ published, scheduled, drafts, archived, pending, revision, submissionsTotal });
}
