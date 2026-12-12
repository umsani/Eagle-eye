"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, FilePlus2, ImageUp, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { adminFetch, SessionExpired } from "@/lib/admin-fetch";
import { slugify } from "@/lib/article-input";
import ArticleView from "@/components/ArticleView";

type Category = { id: string; name: string; slug: string };
type Article = {
  id: string; slug: string; title: string; excerpt: string; body: string[]; category_id: string | null;
  author_name: string; status: "draft" | "published" | "archived"; published_at: string | null; updated_at: string;
  cover_image_url: string | null; cover_image_alt: string | null; seo_title: string | null;
  seo_description: string | null; is_featured: boolean; categories?: { name: string } | null;
};
type Form = {
  id?: string; title: string; slug: string; excerpt: string; body: string; category_id: string; author_name: string;
  cover_image_url: string; cover_image_alt: string; seo_title: string; seo_description: string;
  is_featured: boolean; publish_at: string; status: Article["status"];
};
const blank: Form = { title: "", slug: "", excerpt: "", body: "", category_id: "", author_name: "Eagle Eye Editorial",
  cover_image_url: "", cover_image_alt: "", seo_title: "", seo_description: "", is_featured: false, publish_at: "", status: "draft" };

const toLocalInput = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const fromArticle = (a: Article): Form => ({
  id: a.id, title: a.title, slug: a.slug, excerpt: a.excerpt, body: a.body.join("\n\n"), category_id: a.category_id ?? "",
  author_name: a.author_name, cover_image_url: a.cover_image_url ?? "", cover_image_alt: a.cover_image_alt ?? "",
  seo_title: a.seo_title ?? "", seo_description: a.seo_description ?? "", is_featured: a.is_featured,
  publish_at: toLocalInput(a.published_at), status: a.status
});
const label = (a: { status: string; published_at: string | null }) =>
  a.status === "published" && a.published_at && new Date(a.published_at) > new Date() ? "scheduled" : a.status;

export default function AdminArticles() {
  const router = useRouter();
  const [list, setList] = useState<Article[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState<Form | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [preview, setPreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirmDelete, setConfirmDelete] = useState("");

  const fail = useCallback((err: unknown) => {
    if (err instanceof SessionExpired) { router.replace("/admin/login"); return; }
    setError(err instanceof Error ? err.message : "Something went wrong.");
  }, [router]);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [a, c] = await Promise.all([adminFetch(`/api/admin/articles?status=${filter}`), adminFetch("/api/admin/categories")]);
      setList(a.articles ?? []); setCats(c.categories ?? []);
    } catch (err) { fail(err); } finally { setLoading(false); }
  }, [filter, fail]);
  useEffect(() => { void load(); }, [load]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm(f => f ? { ...f, [key]: value } : f);
  const payload = (f: Form) => ({ ...f, body: f.body, published_at: f.publish_at ? new Date(f.publish_at).toISOString() : undefined });

  async function save(): Promise<Article | null> {
    if (!form) return null;
    setBusy(true); setError(""); setNotice("");
    try {
      const res = form.id
        ? await adminFetch(`/api/admin/articles/${form.id}`, { method: "PATCH", body: JSON.stringify(payload(form)) })
        : await adminFetch("/api/admin/articles", { method: "POST", body: JSON.stringify(payload(form)) });
      setForm(fromArticle(res.article)); setSlugTouched(true);
      return res.article as Article;
    } catch (err) { fail(err); return null; } finally { setBusy(false); }
  }
  async function saveDraft() { if (await save()) { setNotice("Saved."); void load(); } }
  async function act(action: "publish" | "unpublish" | "archive") {
    const saved = await save(); if (!saved) return;
    setBusy(true); setError("");
    try {
      const res = await adminFetch(`/api/admin/articles/${saved.id}`, { method: "PATCH", body: JSON.stringify({ action, published_at: form?.publish_at ? new Date(form.publish_at).toISOString() : undefined }) });
      setForm(fromArticle(res.article));
      setNotice(action === "publish" ? "Published." : action === "unpublish" ? "Moved back to drafts." : "Archived.");
      void load();
    } catch (err) { fail(err); } finally { setBusy(false); }
  }
  async function remove() {
    if (!form?.id) return;
    setBusy(true); setError("");
    try {
      await adminFetch(`/api/admin/articles/${form.id}`, { method: "DELETE", body: JSON.stringify({ confirmSlug: confirmDelete }) });
      setForm(null); setConfirmDelete(""); setNotice("Article deleted."); void load();
    } catch (err) { fail(err); } finally { setBusy(false); }
  }
  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy(true); setError("");
    try {
      const data = new FormData(); data.append("file", file); data.append("alt", form?.cover_image_alt ?? "");
      const res = await adminFetch("/api/admin/media", { method: "POST", body: data });
      set("cover_image_url", res.url);
    } catch (err) { fail(err); } finally { setBusy(false); }
  }

  if (form) {
    const catName = cats.find(c => c.id === form.category_id)?.name ?? "Category";
    const words = form.body.trim() ? form.body.trim().split(/\s+/).length : 0;
    return <div>
      <div className="admin-toolbar">
        <button className="button button-outline" onClick={() => { setForm(null); setPreview(false); setError(""); setNotice(""); }}>← All articles</button>
        <div className="filter-tabs"><button className={!preview ? "active" : ""} onClick={() => setPreview(false)}><Pencil size={13}/> Edit</button><button className={preview ? "active" : ""} onClick={() => setPreview(true)}><Eye size={13}/> Preview</button></div>
      </div>
      {error && <p className="form-error admin-alert" role="alert">{error}</p>}{notice && <p className="form-status admin-alert" role="status">{notice}</p>}
      {preview ? <div className="preview-frame"><ArticleView title={form.title || "Untitled"} excerpt={form.excerpt} author={form.author_name}
        dateLabel={form.publish_at ? new Date(form.publish_at).toLocaleDateString() : "Not yet published"} readTime={`${Math.max(1, Math.round(words / 220))} min read`}
        category={catName} image={form.cover_image_url} imageAlt={form.cover_image_alt} body={form.body.split(/\n{2,}/).map(p => p.trim()).filter(Boolean)} /></div> :
      <form className="contribution-form editor-form" onSubmit={e => { e.preventDefault(); void saveDraft(); }}>
        <label>Headline<input required maxLength={200} value={form.title} onChange={e => { set("title", e.target.value); if (!slugTouched) set("slug", slugify(e.target.value)); }} /></label>
        <label>Web address (slug)<input required value={form.slug} onChange={e => { setSlugTouched(true); set("slug", slugify(e.target.value)); }} /><span className="optional">/article/{form.slug || "…"}</span></label>
        <label>Summary<textarea required rows={3} maxLength={400} value={form.excerpt} onChange={e => set("excerpt", e.target.value)} /><span className="optional">{form.excerpt.length}/400</span></label>
        <label>Article text<textarea required rows={16} value={form.body} onChange={e => set("body", e.target.value)} /><span className="optional">Separate paragraphs with a blank line. {words} words. Plain text only.</span></label>
        <div className="form-row">
          <label>Category<select required value={form.category_id} onChange={e => set("category_id", e.target.value)}><option value="">Choose…</option>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label>Author name<input maxLength={100} value={form.author_name} onChange={e => set("author_name", e.target.value)} /></label>
        </div>
        <fieldset className="editor-fieldset"><legend>Featured image</legend>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {form.cover_image_url && <img className="cover-thumb" src={form.cover_image_url} alt={form.cover_image_alt || "Featured image preview"} />}
          <label className="button button-outline upload-button"><ImageUp size={15}/> {form.cover_image_url ? "Replace image" : "Upload image"}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={e => void upload(e.target.files?.[0])} /></label>
          <span className="optional">JPG, PNG, WebP or AVIF, up to 4 MB.</span>
          <label>Describe the image for readers who cannot see it<input maxLength={200} value={form.cover_image_alt} onChange={e => set("cover_image_alt", e.target.value)} /></label>
        </fieldset>
        <fieldset className="editor-fieldset"><legend>Search appearance</legend>
          <label>SEO title <span className="optional">(optional, up to 70)</span><input maxLength={70} value={form.seo_title} onChange={e => set("seo_title", e.target.value)} /></label>
          <label>SEO description <span className="optional">(optional, up to 170)</span><textarea rows={2} maxLength={170} value={form.seo_description} onChange={e => set("seo_description", e.target.value)} /></label>
        </fieldset>
        <label className="consent"><input type="checkbox" checked={form.is_featured} onChange={e => set("is_featured", e.target.checked)} /> Feature this story on the homepage</label>
        <label>Publish date and time <span className="optional">(leave empty to publish immediately; a future time schedules it)</span><input type="datetime-local" value={form.publish_at} onChange={e => set("publish_at", e.target.value)} /></label>
        <div className="submission-actions">
          {form.status !== "published" && <button type="submit" className="button button-outline" disabled={busy}>Save draft</button>}
          {form.status !== "published" && <button type="button" className="button button-dark" disabled={busy} onClick={() => void act("publish")}>{form.publish_at && new Date(form.publish_at) > new Date() ? "Schedule" : "Publish"}</button>}
          {form.status === "published" && <><button type="button" className="button button-dark" disabled={busy} onClick={() => void act("publish")}>Save changes live</button><button type="button" className="button button-outline" disabled={busy} onClick={() => void act("unpublish")}>Unpublish</button></>}
          {form.id && form.status !== "archived" && <button type="button" className="button button-outline" disabled={busy} onClick={() => void act("archive")}>Archive</button>}
        </div>
        {form.id && <fieldset className="editor-fieldset danger-zone"><legend>Delete article</legend>
          <label>Type <strong>{form.slug}</strong> to confirm<input value={confirmDelete} onChange={e => setConfirmDelete(e.target.value)} autoComplete="off" /></label>
          <button type="button" className="button button-danger" disabled={busy || confirmDelete !== form.slug} onClick={() => void remove()}><Trash2 size={15}/> Delete permanently</button>
        </fieldset>}
      </form>}
    </div>;
  }

  return <div>
    <div className="admin-toolbar">
      <div className="filter-tabs">{["all", "draft", "published", "archived"].map(s => <button key={s} className={filter === s ? "active" : ""} onClick={() => setFilter(s)}>{s[0].toUpperCase() + s.slice(1)}</button>)}</div>
      <div className="filter-tabs"><button className="refresh-button" onClick={() => void load()}><RefreshCw size={15}/> Refresh</button><button className="button button-dark" onClick={() => { setForm({ ...blank, category_id: cats[0]?.id ?? "" }); setSlugTouched(false); setPreview(false); setNotice(""); }}><FilePlus2 size={15}/> New article</button></div>
    </div>
    {error && <p className="form-error admin-alert" role="alert">{error}</p>}{notice && <p className="form-status admin-alert" role="status">{notice}</p>}
    {loading ? <div className="empty-state">Loading articles…</div> : list.length === 0 ? <div className="empty-state"><h2>No articles in this view</h2><p>Choose New article to write your first story.</p></div> :
      <div className="submission-list">{list.map(a => <article className="submission-card" key={a.id}>
        <div className="submission-heading"><div><span className="eyebrow">{a.categories?.name ?? "No category"}</span><h2>{a.title}</h2></div><span className={`status-pill ${label(a)}`}>{label(a)}</span></div>
        <div className="submission-meta">{a.author_name} · updated {new Date(a.updated_at).toLocaleString()}{a.is_featured ? " · featured" : ""}</div>
        <div className="submission-actions"><button className="button button-outline" onClick={() => { setForm(fromArticle(a)); setSlugTouched(true); setPreview(false); setNotice(""); }}><Pencil size={15}/> Edit</button></div>
      </article>)}</div>}
  </div>;
}
