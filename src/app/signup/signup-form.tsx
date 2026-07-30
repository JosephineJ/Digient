"use client";

import { useActionState, useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { signUp, type AuthFormState } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: AuthFormState = {};

export function SignupForm() {
  const [submitted, setSubmitted] = useState(false);
  const [state, formAction, pending] = useActionState(async (prev: AuthFormState, formData: FormData) => {
    const result = await signUp(prev, formData);
    if (!result.error) setSubmitted(true);
    return result;
  }, initialState);

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-2 py-4 text-center">
        <MailCheck className="h-8 w-8 text-success" />
        <p className="text-sm font-medium">Check your inbox</p>
        <p className="text-xs text-muted-foreground">Confirm your email, then sign in. Your account starts as Viewer.</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="fullName">Full name</Label>
        <Input id="fullName" name="fullName" required autoComplete="name" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
      </div>

      {state?.error && <p className="rounded-md bg-destructive-bg px-3 py-2 text-xs text-destructive">{state.error}</p>}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Create account
      </Button>
    </form>
  );
}
