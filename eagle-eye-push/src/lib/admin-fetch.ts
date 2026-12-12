"use client";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";

export class SessionExpired extends Error {}

// Calls an admin API route with the signed-in editor's session token.
export async function adminFetch(path: string, init: RequestInit = {}) {
  const supabase = createSupabaseBrowserClient();
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) throw new SessionExpired("Please sign in again.");
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${data.session.access_token}`);
  if (typeof init.body === "string") headers.set("Content-Type", "application/json");
  const response = await fetch(path, { ...init, headers });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(json.error || "The request failed.");
  return json;
}
