import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { data, error } = await auth.adminClient.from("categories").select("id,slug,name").order("sort_order");
  if (error) return NextResponse.json({ error: "Unable to load categories." }, { status: 500 });
  return NextResponse.json({ categories: data ?? [] });
}
