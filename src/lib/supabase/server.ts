import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/types/database";
import { env } from "@/lib/env";

/** Server client bound to the current request's cookies. Respects RLS via the anon key. */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(env.supabaseUrl, env.supabaseAnonKey, {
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
          // Called from a Server Component without a mutable cookie jar; the
          // middleware will refresh the session on the next request instead.
        }
      },
    },
  });
}

/**
 * Service-role client for privileged server-only operations (data source sync,
 * seed scripts, admin actions). Bypasses RLS — never import this from client code
 * and never return its results directly to the browser without filtering.
 */
export function createServiceRoleClient() {
  return createServerClient<Database>(env.supabaseUrl, env.supabaseServiceRoleKey || env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return [];
      },
      setAll() {
        /* no-op: service role client is not tied to a browser session */
      },
    },
  });
}
