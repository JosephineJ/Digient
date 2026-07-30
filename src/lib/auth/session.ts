import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { can, type Permission, type AppRole } from "@/lib/constants/roles";
import { isSupabaseConfigured } from "@/lib/env";
import type { UserProfileRow } from "@/lib/types/database";

export interface CurrentUser {
  id: string;
  email: string;
  profile: UserProfileRow;
}

/** Returns the signed-in user + app profile, or null. Never redirects. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase.from("user_profiles").select("*").eq("id", user.id).single();

  if (!profile) return null;

  return { id: user.id, email: user.email ?? profile.email, profile };
}

/** Redirects to /login when unauthenticated. Use at the top of protected pages/layouts. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requirePermission(permission: Permission): Promise<CurrentUser> {
  const user = await requireUser();
  if (!can(user.profile.role, permission)) {
    redirect("/?error=permission_denied");
  }
  return user;
}

export function roleOf(user: CurrentUser | null): AppRole | null {
  return user?.profile.role ?? null;
}
