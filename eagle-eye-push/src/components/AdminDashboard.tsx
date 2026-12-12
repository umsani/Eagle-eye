"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Clock3, FileText, MessageSquareWarning, RefreshCw, X } from "lucide-react";
import { adminFetch, SessionExpired } from "@/lib/admin-fetch";

type Status = "pending" | "approved" | "rejected" | "needs_revision";
type Submission = {
  id: string; contributor_name: string; contributor_email: string; submission_type: string; title: string; content: string;
  source_url: string | null; status: Status; editor_notes: string | null; converted_article_id: string | null; created_at: string;
};
const names: Record<string, string> = { pending: "Pending", approved: "Approved", rejected: "Rejected", needs_revision: "Needs revision", all: "All" };

export default function AdminDashboard({ onOpenArticles }: { onOpenArticles?: () => void }) {
  const router = useRouter();
  const [items, setItems] = useState<Submission[]>([]);
  const [filter, setFilter] = useState("pending");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  const fail = useCallback((err: unknown) => {
    if (err instanceof SessionExpired) { router.replace("/admin/login"); return; }
    setError(err instanceof Error ? err.message : "Something went wrong.");
  }, [router]);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const data = await adminFetch(`/api/admin/submissions?status=${filter}`);
      const list: Submission[] = data.submissions ?? [];
      setItems(list);
      setNotes(Object.fromEntries(list.map(s => [s.id, s.editor_notes ?? ""])));
    } catch (err) { fail(err); } finally { setLoading(false); }
  }, [filter, fail]);
  useEffect(() => { void load(); }, [load]);

  async function decide(id: string, status: "approved" | "rejected" | "needs_revision") {
    setBusyId(id); setError(""); setNotice("");
    try {
      await adminFetch(`/api/admin/submissions/${id}`, { method: "PATCH", body: JSON.stringify({ status, editor_notes: notes[id] ?? "" }) });
      setNotice(status === "approved" ? "Marked approved. Nothing is published until you create and publish an article." : status === "rejected" ? "Submission rejected." : "Marked as needing revision. Contact the contributor yourself: no email is sent automatically.");
      await load();
    } catch (err) { fail(err); } finally { setBusyId(""); }
  }
  async function saveNotes(id: string) {
    setBusyId(id); setError(""); setNotice("");
    try { await adminFetch(`/api/admin/submissions/${id}`, { method: "PATCH", body: JSON.stringify({ editor_notes: notes[id] ?? "" }) }); setNotice("Notes saved."); }
    catch (err) { fail(err); } finally { setBusyId(""); }
  }
  async function toDraft(id: string) {
    setBusyId(id); setError(""); setNotice("");
    try {
      await adminFetch(`/api/admin/submissions/${id}/convert`, { method: "POST" });
      setNotice("Draft created. Open the Articles tab to edit, preview and publish it.");
      await load();
    } catch (err) { fail(err); } finally { setBusyId(""); }
  }

  return <div>
    <div className="admin-toolbar">
      <div className="filter-tabs">{["pending", "needs_revision", "approved", "rejected", "all"].map(s => <button key={s} className={filter === s ? "active" : ""} onClick={() => setFilter(s)}>{names[s]}</button>)}</div>
      <button className="refresh-button" onClick={() => void load()}><RefreshCw size={15}/> Refresh</button>
    </div>
    {error && <p className="form-error admin-alert" role="alert">{error}</p>}{notice && <p className="form-status admin-alert" role="status">{notice} {notice.startsWith("Draft") && onOpenArticles && <button className="text-link" onClick={onOpenArticles}>Open Articles</button>}</p>}
    {loading ? <div className="empty-state">Loading submissions…</div> : items.length === 0 ? <div className="empty-state"><Clock3/><h2>No submissions in this view</h2><p>New reader contributions appear here for review.</p></div> :
      <div className="submission-list">{items.map(item => <article className="submission-card" key={item.id}>
        <div className="submission-heading"><div><span className="eyebrow">{item.submission_type}</span><h2>{item.title}</h2></div><span className={`status-pill ${item.status}`}>{names[item.status]}</span></div>
        <div className="submission-meta">{item.contributor_name} · {item.contributor_email} · {new Date(item.created_at).toLocaleString()}</div>
        <p className="submission-content">{item.content}</p>
        {item.source_url && <a className="source-link" href={item.source_url} target="_blank" rel="noreferrer noopener">Open original source ↗</a>}
        <label className="notes-field">Internal editor notes <span className="optional">(never shown to the public)</span>
          <textarea rows={2} maxLength={2000} value={notes[item.id] ?? ""} onChange={e => setNotes(n => ({ ...n, [item.id]: e.target.value }))} /></label>
        <div className="submission-actions">
          <button disabled={busyId === item.id} className="button button-dark" onClick={() => void decide(item.id, "approved")}><Check size={15}/> Approve</button>
          <button disabled={busyId === item.id} className="button button-outline" onClick={() => void decide(item.id, "needs_revision")}><MessageSquareWarning size={15}/> Request revision</button>
          <button disabled={busyId === item.id} className="button button-danger" onClick={() => void decide(item.id, "rejected")}><X size={15}/> Reject</button>
          <button disabled={busyId === item.id} className="button button-outline" onClick={() => void saveNotes(item.id)}>Save notes</button>
          {item.converted_article_id ? <span className="optional">Draft article created</span> :
            item.status !== "rejected" && <button disabled={busyId === item.id} className="button button-outline" onClick={() => void toDraft(item.id)}><FileText size={15}/> Create draft article</button>}
        </div>
      </article>)}</div>}
    <p className="admin-footnote">Approving records an editorial decision only. A reader contribution becomes public only after you turn it into an article, edit it and publish it.</p>
  </div>;
}
