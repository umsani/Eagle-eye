import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { parseArticleInput } from "@/lib/article-input";

const statuses = new Set(["draft", "published", "archived"]);

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const status = request.nextUrl.searchParams.get("status") ?? "all";
  let query = auth.adminClient.from("articles").select("*, categories(name,slug)")
    .order("updated_at", { ascending: false }).limit(200);
  if (status !== "all") {
    if (!statuses.has(status)) return NextResponse.json({ error: "Unknown status filter." }, { status: 400 });
    query = query.eq("status", status);
  }
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: "Unable to load articles." }, { status: 500 });
  return NextResponse.json({ articles: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const { data: cats } = await auth.adminClient.from("categories").select("id,name");
  const parsed = parseArticleInput(body, id => cats?.find(c => c.id === id)?.name);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { published_at: _ignored, ...fields } = parsed.value;
  void _ignored;
  // New articles always start as drafts; publishing is a separate, logged action.
  const { data, error } = await auth.adminClient.from("articles")
    .insert({ ...fields, status: "draft", author_id: auth.user.id }).select("*").single();
  if (error) {
    if (error.code === "23505") return NextResponse.json({ error: "Another article already uses this web address. Change the slug." }, { status: 409 });
    return NextResponse.json({ error: "Unable to save the article." }, { status: 500 });
  }
  revalidatePath("/", "layout");
  return NextResponse.json({ article: data }, { status: 201 });
}
