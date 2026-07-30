import Link from "next/link";
import { redirect } from "next/navigation";
import { SignupForm } from "@/app/signup/signup-form";
import { getCurrentUser } from "@/lib/auth/session";

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user) redirect("/");

  return (
    <div className="flex min-h-screen items-center justify-center bg-nav-bg px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
            MC
          </div>
          <h1 className="text-lg font-semibold text-nav-foreground">Create your account</h1>
          <p className="mt-1 text-sm text-nav-muted">You&apos;ll start as a Viewer. An admin can grant you more access afterwards.</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-card p-6 shadow-xl">
          <SignupForm />
        </div>

        <p className="mt-6 text-center text-xs text-nav-muted">
          Already have an account? <Link href="/login" className="text-nav-foreground underline underline-offset-2">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
