"use client";

import { useRef, useTransition } from "react";
import { addLeadNote } from "@/app/actions/leads";
import { formatDateTime } from "@/lib/utils";
import { useToast } from "@/components/ui/use-toast";
import type { LeadNoteRow } from "@/lib/types/database";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export function LeadNotesPanel({ leadId, notes, canEdit }: { leadId: string; notes: LeadNoteRow[]; canEdit: boolean }) {
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  return (
    <Card>
      <CardHeader><CardTitle>Notes</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {canEdit && (
          <form
            ref={formRef}
            action={(formData) => {
              const body = String(formData.get("body") ?? "").trim();
              if (!body) return;
              startTransition(async () => {
                const result = await addLeadNote(leadId, body);
                if (result.error) toast({ title: "Could not add note", description: result.error, variant: "destructive" });
                else formRef.current?.reset();
              });
            }}
            className="space-y-2"
          >
            <Textarea name="body" placeholder="Add a note..." className="min-h-16 text-sm" />
            <Button type="submit" size="sm" disabled={pending}>Add note</Button>
          </form>
        )}

        <div className="space-y-2">
          {notes.length === 0 && <p className="text-xs text-muted-foreground">No notes yet.</p>}
          {notes.map((n) => (
            <div key={n.id} className="rounded-md border border-border px-2.5 py-2 text-sm">
              <p>{n.body}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{formatDateTime(n.created_at)}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
