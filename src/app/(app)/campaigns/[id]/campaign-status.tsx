"use client";

import { useTransition } from "react";
import { updateCampaignStatus } from "@/app/actions/campaigns";
import type { CampaignStatus } from "@/lib/types/database";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const STATUSES: CampaignStatus[] = ["planning", "draft", "awaiting_approval", "scheduled", "active", "paused", "completed", "cancelled"];

export function CampaignStatusSelect({ campaignId, status }: { campaignId: string; status: CampaignStatus }) {
  const [pending, startTransition] = useTransition();
  return (
    <Select value={status} disabled={pending} onValueChange={(v) => startTransition(async () => { await updateCampaignStatus(campaignId, v as CampaignStatus); })}>
      <SelectTrigger className="h-8 w-44 text-xs"><SelectValue /></SelectTrigger>
      <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s} className="text-xs capitalize">{s.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
    </Select>
  );
}
