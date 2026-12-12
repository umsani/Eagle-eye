import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { requireAdmin } from "@/lib/admin-auth";
import { isUuid } from "@/lib/article-input";
import { buildDraft, categorySlugFor } from "@/lib/draft-from-submission";

// Turns a reader submission into a DRAFT article for the editor to rewrite, check and publish.
// It never publishes anything by itself.
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  if (!isUuid(id)) return NextResponse.json({ error: "Invalid submission ID." }, { status: 400 });
  const { data: sub } = await auth.adminClient.from("submissions").select("*").eq("id", id).maybeSingle();
  if (!sub) return NextResponse.json({ error: "Submission not found." }, { status: 404 });
  if (sub.converted_article_id) return NextResponse.json({ error: "A draft was already created from this submission.", article_id: sub.converted_article_id }, { status: 409 });

  const { data: cats } = await auth.adminClient.from("categories").select("id,name,slug").order("sort_order");
  const cat = cats?.find(c => c.slug === categorySlugFor(sub.submission_type)) ?? cats?.[0];
  if (!cat) return NextResponse.json({ error: "Create a category first." }, { status: 400 });

  const draft = buildDraft(sub, cat.id, cat.name);
  let article = null, lastError = null;
  for (let attempt = 0; attempt < 3 && !article; attempt++) {
    const slug = attempt === 0 ? draft.slug : `${draft.slug.slice(0, 80)}-${randomBytes(2).toString("hex")}`;
    const res = await auth.adminClient.from("articles").insert({ ...draft, slug, author_id: auth.user.id, submission_id: id }).select("id,slug").single();
    if (res.error?.code === "23505") { lastError = res.error; continue; }
    if (res.error) { lastError = res.error; break; }
    article = res.data;
  }
  if (!article) return NextResponse.json({ error: lastError ? "Unable to create the draft." : "Unable to create the draft." }, { status: 500 });

  await auth.adminClient.from("submissions").update({
    status: "approved", converted_article_id: article.id, reviewed_at: new Date().toISOString(), reviewed_by: auth.user.id
  }).eq("id", id);
  await auth.adminClient.from("editorial_decisions").insert({
    submission_id: id, article_id: article.id, decision: "approved", note: "Draft article created from this submission.", decided_by: auth.user.id
  });
  return NextResponse.json({ article }, { status: 201 });
}
