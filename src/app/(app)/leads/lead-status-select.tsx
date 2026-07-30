"use client";

import { useTransition } from "react";
import { updateLeadStatus } from "@/app/actions/leads";
import { useToast } from "@/components/ui/use-toast";
import { LEAD_STATUSES, LEAD_STATUS_LABELS } from "@/lib/constants/leads";
import type { LeadStatus } from "@/lib/types/database";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { LEAD_STATUS_TONE } from "@/lib/constants/leads";

export function LeadStatusSelect({ leadId, status, canEdit }: { leadId: string; status: LeadStatus; canEdit: boolean }) {
  const [pending, startTransition] = useTransition();
  const { toast } = useToast();

  if (!canEdit) {
    return <Badge variant={LEAD_STATUS_TONE[status]}>{LEAD_STATUS_LABELS[status]}</Badge>;
  }

  return (
    <Select
      value={status}
      disabled={pending}
      onValueChange={(value) =>
        startTransition(async () => {
          const result = await updateLeadStatus(leadId, value as LeadStatus);
          if (result.error) toast({ title: "Could not update status", description: result.error, variant: "destructive" });
        })
      }
    >
      <SelectTrigger className="h-7 w-[9.5rem] text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {LEAD_STATUSES.map((s) => (
          <SelectItem key={s} value={s} className="text-xs">
            {LEAD_STATUS_LABELS[s]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
