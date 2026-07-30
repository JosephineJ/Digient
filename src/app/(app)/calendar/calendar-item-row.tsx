"use client";

import { useTransition } from "react";
import { updateCalendarItemStatus, deleteCalendarItem } from "@/app/actions/calendar";
import { formatDate } from "@/lib/utils";
import type { ContentCalendarRow } from "@/lib/types/database";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

const STATUS_OPTIONS = ["planned", "in_progress", "in_review", "scheduled", "published"];

export function CalendarItemRow({ item, brandName, brandColor, overdue }: { item: ContentCalendarRow; brandName?: string; brandColor?: string; overdue: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-3 rounded-md border border-border px-3 py-2 text-sm">
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: brandColor ?? "#999" }} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{item.title}</p>
        <p className="text-xs text-muted-foreground">
          {brandName} · {item.item_type.replace(/_/g, " ")}{item.platform ? ` · ${item.platform}` : ""}
        </p>
      </div>
      <span className="text-xs text-muted-foreground">{formatDate(item.publish_date)}</span>
      {overdue && <Badge variant="destructive">Overdue</Badge>}
      <select
        value={item.status}
        disabled={pending}
        onChange={(e) => startTransition(async () => { await updateCalendarItemStatus(item.id, e.target.value); })}
        className="h-7 rounded-md border border-input bg-card px-1.5 text-xs"
      >
        {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
      </select>
      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => startTransition(async () => { await deleteCalendarItem(item.id); })}>
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
