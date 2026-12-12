import type { Metadata } from "next";
import AdminShell from "@/components/AdminShell";
export const metadata: Metadata = { title: "Editorial dashboard" };
export default function AdminPage() { return <AdminShell/>; }
