import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/app/login/login-form";
import { getCurrentUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) redirect("/");

  const { redirectTo } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-nav-bg px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
            MC
          </div>
          <h1 className="text-lg font-semibold text-nav-foreground">Marketing Command Centre</h1>
          <p className="mt-1 text-sm text-nav-muted">Sign in to manage leads, content, and campaigns across every brand.</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-card p-6 shadow-xl">
          {isSupabaseConfigured ? (
            <LoginForm redirectTo={redirectTo} />
          ) : (
            <div className="text-sm text-muted-foreground">
              <p className="font-medium text-foreground">Supabase is not configured yet.</p>
              <p className="mt-2">
                Set <code className="rounded bg-secondary px-1 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code className="rounded bg-secondary px-1 py-0.5">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in your{" "}
                <code className="rounded bg-secondary px-1 py-0.5">.env.local</code>, then run the migrations in{" "}
                <code className="rounded bg-secondary px-1 py-0.5">supabase/migrations</code>. See{" "}
                <code className="rounded bg-secondary px-1 py-0.5">docs/SUPABASE_SETUP.md</code>.
              </p>
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-nav-muted">
          No account yet? <Link href="/signup" className="text-nav-foreground underline underline-offset-2">Create one</Link> — new
          accounts start as Viewer until an admin grants more access.
        </p>
      </div>
    </div>
  );
}
