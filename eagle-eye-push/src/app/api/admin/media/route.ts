import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/admin-auth";
import { rateLimited } from "@/lib/rate-limit";
import { sniffImage as sniff } from "@/lib/image-sniff";

// Keep uploads conservatively capped at 4 MB; larger files should use direct-to-storage uploads.
const MAX_BYTES = 4 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  if (rateLimited(`upload:${auth.user.id}`, 20, 60_000)) return NextResponse.json({ error: "Too many uploads. Wait a minute and try again." }, { status: 429 });
  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: "Invalid upload." }, { status: 400 }); }
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  if (file.size === 0 || file.size > MAX_BYTES) return NextResponse.json({ error: "Images must be under 4 MB." }, { status: 413 });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniff(bytes);
  if (!kind) return NextResponse.json({ error: "Only JPG, PNG, WebP or AVIF images are allowed." }, { status: 415 });

  const path = `${new Date().getUTCFullYear()}/${randomUUID()}.${kind.ext}`;
  const { error: uploadError } = await auth.adminClient.storage.from("article-media")
    .upload(path, bytes, { contentType: kind.mime, upsert: false, cacheControl: "31536000" });
  if (uploadError) return NextResponse.json({ error: "Unable to store the image." }, { status: 500 });
  const { data: pub } = auth.adminClient.storage.from("article-media").getPublicUrl(path);
  const alt = String(form.get("alt") ?? "").trim().slice(0, 200) || null;
  const { error: rowError } = await auth.adminClient.from("media").insert({
    storage_path: path, public_url: pub.publicUrl, alt_text: alt, mime_type: kind.mime, size_bytes: file.size, uploaded_by: auth.user.id
  });
  if (rowError) {
    await auth.adminClient.storage.from("article-media").remove([path]);
    return NextResponse.json({ error: "Unable to record the image." }, { status: 500 });
  }
  return NextResponse.json({ url: pub.publicUrl, path }, { status: 201 });
}
