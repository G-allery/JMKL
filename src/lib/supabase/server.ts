import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseEnv, isSupabaseConfigured } from "./config";

export async function createSupabaseServerClient() {
  if (!isSupabaseConfigured()) return null;
  const cookieStore = await cookies();
  const { url, anonKey } = getSupabaseEnv();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component; cookie writes happen in proxy/Route Handlers
        }
      },
    },
  });
}

export async function requireAdminUser() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: false as const, status: 503, error: "Supabase is not configured." };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false as const, status: 401, error: "Authentication required." };
  }

  const { data: adminRow, error: roleError } = await supabase
    .from("admin_users")
    .select("user_id, email")
    .eq("user_id", user.id)
    .maybeSingle();

  if (roleError || !adminRow) {
    return {
      ok: false as const,
      status: 403,
      error: "This account is not authorized as an administrator.",
    };
  }

  return { ok: true as const, supabase, user };
}
