import { createClient } from "@supabase/supabase-js";
import { NextRequest } from "next/server";

// Every admin API route calls this first. A visitor needs (1) a valid Supabase session token and
// (2) a row in public.admin_users. The service key stays on the server and is never sent to the browser.
export async function requireAdmin(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return { error: "Sign in is required.", status: 401 as const };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serverKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !publishableKey || !serverKey) {
    return { error: "Admin access is not configured on the server.", status: 503 as const };
  }

  const authClient = createClient(url, publishableKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data.user) return { error: "Your session is invalid or expired.", status: 401 as const };

  const adminClient = createClient(url, serverKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: admin, error: adminError } = await adminClient
    .from("admin_users").select("role").eq("user_id", data.user.id).maybeSingle();
  if (adminError) return { error: "Admin access is not set up yet. Apply the database migrations.", status: 503 as const };
  if (!admin) return { error: "This account is not authorized to access the editorial dashboard.", status: 403 as const };

  return { user: data.user, role: admin.role as "owner" | "editor", adminClient };
}
