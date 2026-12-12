import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { isUuid, parseArticleInput } from "@/lib/article-input";

type Ctx = { params: Promise<{ id: string }> };
const decisionFor = { publish: "published", unpublish: "unpublished", archive: "archived" } as const;

export async function GET(request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  if (!isUuid(id)) return NextResponse.json({ error: "Invalid article ID." }, { status: 400 });
  const { data, error } = await auth.adminClient.from("articles").select("*, categories(name,slug)").eq("id", id).maybeSingle();
  if (error) return NextResponse.json({ error: "Unable to load the article." }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Article not found." }, { status: 404 });
  return NextResponse.json({ article: data });
}

// PATCH saves edits, or performs one lifecycle action: { action: "publish" | "unpublish" | "archive" }.
export async function PATCH(request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  if (!isUuid(id)) return NextResponse.json({ error: "Invalid article ID." }, { status: 400 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }

  const action = typeof body.action === "string" ? body.action : "";
  if (action) {
    if (!Object.hasOwn(decisionFor, action)) return NextResponse.json({ error: "Unknown action." }, { status: 400 });
    const { data: current } = await auth.adminClient.from("articles").select("status,published_at").eq("id", id).maybeSingle();
    if (!current) return NextResponse.json({ error: "Article not found." }, { status: 404 });
    const update: Record<string, unknown> = {};
    if (action === "publish") {
      update.status = "published";
      const when = body.published_at ? new Date(String(body.published_at)) : null;
      if (when && Number.isNaN(when.getTime())) return NextResponse.json({ error: "The publication date is not valid." }, { status: 400 });
      update.published_at = when ? when.toISOString() : (current.published_at ?? new Date().toISOString());
    } else if (action === "unpublish") update.status = "draft";
    else update.status = "archived";
    const { data, error } = await auth.adminClient.from("articles").update(update).eq("id", id).select("*").single();
    if (error) return NextResponse.json({ error: "Unable to change the article status." }, { status: 500 });
    await auth.adminClient.from("editorial_decisions").insert({
      article_id: id, decision: decisionFor[action as keyof typeof decisionFor], decided_by: auth.user.id
    });
    revalidatePath("/", "layout");
    return NextResponse.json({ article: data });
  }

  const { data: cats } = await auth.adminClient.from("categories").select("id,name");
  const parsed = parseArticleInput(body, cid => cats?.find(c => c.id === cid)?.name);
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { published_at: scheduled, ...fields } = parsed.value;
  const update: Record<string, unknown> = { ...fields };
  if (scheduled) update.published_at = scheduled;
  const { data, error } = await auth.adminClient.from("articles").update(update).eq("id", id).select("*").maybeSingle();
  if (error) {
    if (error.code === "23505") return NextResponse.json({ error: "Another article already uses this web address. Change the slug." }, { status: 409 });
    return NextResponse.json({ error: "Unable to save the article." }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "Article not found." }, { status: 404 });
  revalidatePath("/", "layout");
  return NextResponse.json({ article: data });
}

// DELETE only works when the caller types the article's exact slug, so it cannot happen by accident.
export async function DELETE(request: NextRequest, { params }: Ctx) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  if (!isUuid(id)) return NextResponse.json({ error: "Invalid article ID." }, { status: 400 });
  let body: { confirmSlug?: string } = {};
  try { body = await request.json(); } catch { /* handled below */ }
  const { data: article } = await auth.adminClient.from("articles").select("slug").eq("id", id).maybeSingle();
  if (!article) return NextResponse.json({ error: "Article not found." }, { status: 404 });
  if (body.confirmSlug !== article.slug) return NextResponse.json({ error: "Type the article's slug to confirm deletion." }, { status: 400 });
  const { error } = await auth.adminClient.from("articles").delete().eq("id", id);
  if (error) return NextResponse.json({ error: "Unable to delete the article." }, { status: 500 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
