import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

const allowed = new Set(["pending", "approved", "rejected", "needs_revision", "all"]);

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const status = request.nextUrl.searchParams.get("status") ?? "pending";
  if (!allowed.has(status)) return NextResponse.json({ error: "Unknown status filter." }, { status: 400 });
  let query = auth.adminClient.from("submissions").select("*").order("created_at", { ascending: false }).limit(100);
  if (status !== "all") query = query.eq("status", status);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: "Unable to retrieve submissions." }, { status: 500 });
  return NextResponse.json({ submissions: data ?? [] });
}
