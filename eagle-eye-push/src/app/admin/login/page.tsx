import type { Metadata } from "next";
import AdminLogin from "@/components/AdminLogin";
export const metadata: Metadata = { title: "Admin sign in" };
export default function AdminLoginPage() {
  return <div className="admin-shell"><div className="admin-login-card">
    <span className="eyebrow">EAGLE EYE / EDITORIAL</span>
    <h1>Administrator sign in</h1>
    <p>Access is restricted to authorized editorial administrators.</p>
    <AdminLogin/>
  </div></div>;
}
