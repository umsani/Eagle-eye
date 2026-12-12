import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { isUuid } from "@/lib/article-input";

const decisions = { approved: "approved", rejected: "rejected", needs_revision: "revision_requested" } as const;

// Records an editorial decision and/or internal notes. Nothing here publishes anything.
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  if (!isUuid(id)) return NextResponse.json({ error: "Invalid submission ID." }, { status: 400 });
  let body: { status?: string; editor_notes?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const status = body.status;
  if (status !== undefined && !Object.hasOwn(decisions, status)) return NextResponse.json({ error: "Status must be approved, rejected or needs_revision." }, { status: 400 });
  const notes = body.editor_notes === undefined ? undefined : String(body.editor_notes).replace(/\u0000/g, "").trim().slice(0, 2000);
  if (status === undefined && notes === undefined) return NextResponse.json({ error: "Nothing to update." }, { status: 400 });

  const { data: current } = await auth.adminClient.from("submissions").select("status").eq("id", id).maybeSingle();
  if (!current) return NextResponse.json({ error: "Submission not found." }, { status: 404 });
  const update: Record<string, unknown> = {};
  if (notes !== undefined) update.editor_notes = notes || null;
  if (status !== undefined) { update.status = status; update.reviewed_at = new Date().toISOString(); update.reviewed_by = auth.user.id; }
  const { data, error } = await auth.adminClient.from("submissions").update(update).eq("id", id).select("*").single();
  if (error) return NextResponse.json({ error: "Unable to update this submission." }, { status: 500 });
  if (status !== undefined && status !== current.status) {
    await auth.adminClient.from("editorial_decisions").insert({
      submission_id: id, decision: decisions[status as keyof typeof decisions], note: notes || null, decided_by: auth.user.id
    });
  }
  return NextResponse.json({ submission: data });
}
