"use client";

import { useRef, useTransition } from "react";
import { addCampaignNote } from "@/app/actions/campaigns";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export function CampaignNotes({ campaignId, notes }: { campaignId: string; notes: string | null }) {
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <div className="space-y-2">
      {notes ? <pre className="whitespace-pre-wrap rounded-md bg-secondary p-2 text-xs">{notes}</pre> : <p className="text-xs text-muted-foreground">No notes yet.</p>}
      <form
        ref={formRef}
        action={(formData) => {
          const note = String(formData.get("note") ?? "").trim();
          if (!note) return;
          startTransition(async () => {
            await addCampaignNote(campaignId, note);
            formRef.current?.reset();
          });
        }}
        className="space-y-2"
      >
        <Textarea name="note" placeholder="Add a campaign note..." className="min-h-16 text-sm" />
        <Button type="submit" size="sm" disabled={pending}>{pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Add note</Button>
      </form>
    </div>
  );
}
