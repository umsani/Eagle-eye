"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import AdminDashboard from "@/components/AdminDashboard";
import AdminArticles from "@/components/AdminArticles";
import { adminFetch } from "@/lib/admin-fetch";

type Stats = { published: number | null; scheduled: number | null; drafts: number | null; archived: number | null; pending: number | null; revision: number | null; submissionsTotal: number | null };

export default function AdminShell() {
  const router = useRouter();
  const [tab, setTab] = useState<"articles" | "submissions">("articles");
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => { adminFetch("/api/admin/stats").then(setStats).catch(() => setStats(null)); }, [tab]);
  const cards: [string, number | null | undefined][] = [["Published", stats?.published], ["Scheduled", stats?.scheduled], ["Drafts", stats?.drafts], ["Awaiting review", stats?.pending], ["Needs revision", stats?.revision], ["All submissions", stats?.submissionsTotal]];
  async function signOut() {
    await createSupabaseBrowserClient().auth.signOut();
    router.replace("/admin/login"); router.refresh();
  }
  return <div className="admin-page">
    <div className="admin-top">
      <div><span className="eyebrow">EAGLE EYE / CONTROL ROOM</span><h1>Editorial dashboard</h1><p>Write, review and publish.</p></div>
      <button className="button button-outline" onClick={signOut}><LogOut size={15}/> Sign out</button>
    </div>
    <div className="admin-stats" aria-label="Publishing statistics">{cards.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value ?? "–"}</strong></div>)}</div>
    <div className="filter-tabs admin-tabs" role="tablist">
      <button role="tab" aria-selected={tab === "articles"} className={tab === "articles" ? "active" : ""} onClick={() => setTab("articles")}>Articles</button>
      <button role="tab" aria-selected={tab === "submissions"} className={tab === "submissions" ? "active" : ""} onClick={() => setTab("submissions")}>Reader submissions</button>
    </div>
    {tab === "articles" ? <AdminArticles/> : <AdminDashboard onOpenArticles={() => setTab("articles")}/>}
  </div>;
}
