"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { updateOwnProfile } from "@/app/actions/settings";
import { useToast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function ProfileForm({ fullName, jobTitle }: { fullName: string; jobTitle: string | null }) {
  const [name, setName] = useState(fullName);
  const [title, setTitle] = useState(jobTitle ?? "");
  const [pending, startTransition] = useTransition();
  const { toast } = useToast();

  return (
    <div className="space-y-3">
      <div className="space-y-1"><Label>Full name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className="space-y-1"><Label>Job title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
      <Button
        size="sm"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await updateOwnProfile({ fullName: name, jobTitle: title });
            if (result.error) toast({ title: "Could not save", description: result.error, variant: "destructive" });
            else toast({ title: "Profile updated", variant: "success" });
          })
        }
      >
        {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save
      </Button>
    </div>
  );
}
