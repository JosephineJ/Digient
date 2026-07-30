"use client";

import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { ChevronLeft, ChevronRight, AlertTriangle } from "lucide-react";
import { bulkUpdateLeadStatus, deleteLeads } from "@/app/actions/leads";
import { useToast } from "@/components/ui/use-toast";
import { formatDate, formatCurrency } from "@/lib/utils";
import { LEAD_STATUSES, LEAD_STATUS_LABELS } from "@/lib/constants/leads";
import type { LeadRow, LeadStatus } from "@/lib/types/database";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { LeadStatusSelect } from "@/app/(app)/leads/lead-status-select";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function LeadsTable({
  rows, total, page, pageSize, canEdit, canDelete, brandMap,
}: {
  rows: LeadRow[]; total: number; page: number; pageSize: number; canEdit: boolean; canDelete: boolean;
  brandMap: Record<string, { name: string; accent_color: string }>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, startTransition] = useTransition();
  const { toast } = useToast();

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(rows.map((r) => r.id)));
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function goToPage(p: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(p));
    router.push(`${pathname}?${params.toString()}`);
  }

  function bulkStatus(status: LeadStatus) {
    startTransition(async () => {
      const result = await bulkUpdateLeadStatus(Array.from(selected), status);
      if (result.error) toast({ title: "Bulk update failed", description: result.error, variant: "destructive" });
      else {
        toast({ title: `Updated ${selected.size} lead(s)`, variant: "success" });
        setSelected(new Set());
      }
    });
  }

  function bulkDelete() {
    if (!confirm(`Delete ${selected.size} lead(s)? This can be restored by an admin from the database if needed.`)) return;
    startTransition(async () => {
      const result = await deleteLeads(Array.from(selected));
      if (result.error) toast({ title: "Delete failed", description: result.error, variant: "destructive" });
      else {
        toast({ title: `Deleted ${selected.size} lead(s)`, variant: "success" });
        setSelected(new Set());
      }
    });
  }

  if (rows.length === 0) {
    return <EmptyState icon={AlertTriangle} title="No leads match these filters" description="Try clearing filters or sync a data source from Integrations." />;
  }

  return (
    <div className="space-y-2">
      {selected.size > 0 && canEdit && (
        <div className="flex items-center gap-2 rounded-md border border-border bg-secondary px-3 py-2 text-xs">
          <span className="font-medium">{selected.size} selected</span>
          <Select onValueChange={(v) => bulkStatus(v as LeadStatus)} disabled={pending}>
            <SelectTrigger className="h-7 w-40 text-xs"><SelectValue placeholder="Set status..." /></SelectTrigger>
            <SelectContent>
              {LEAD_STATUSES.map((s) => <SelectItem key={s} value={s} className="text-xs">{LEAD_STATUS_LABELS[s]}</SelectItem>)}
            </SelectContent>
          </Select>
          {canDelete && (
            <Button variant="destructive" size="sm" className="h-7 text-xs" onClick={bulkDelete} disabled={pending}>
              Delete
            </Button>
          )}
          <Button variant="ghost" size="sm" className="ml-auto h-7 text-xs" onClick={() => setSelected(new Set())}>
            Clear selection
          </Button>
        </div>
      )}

      <div className="rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              {canEdit && <TableHead className="w-8"><Checkbox checked={allSelected} onCheckedChange={toggleAll} /></TableHead>}
              <TableHead>Lead</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Brand</TableHead>
              <TableHead>Country</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Est. value</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Follow-up</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((lead) => (
              <TableRow key={lead.id}>
                {canEdit && <TableCell><Checkbox checked={selected.has(lead.id)} onCheckedChange={() => toggleOne(lead.id)} /></TableCell>}
                <TableCell>
                  <Link href={`/leads/${lead.id}`} className="font-medium text-primary hover:underline">
                    {lead.full_name || lead.email || "Unnamed lead"}
                  </Link>
                  <div className="text-[11px] text-muted-foreground">{lead.email}</div>
                </TableCell>
                <TableCell className="text-muted-foreground">{lead.company || "-"}</TableCell>
                <TableCell>
                  {brandMap[lead.brand_id] && (
                    <span className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: brandMap[lead.brand_id].accent_color }} />
                      {brandMap[lead.brand_id].name}
                    </span>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">{lead.country || "-"}</TableCell>
                <TableCell className="text-muted-foreground">{lead.lead_source || "-"}</TableCell>
                <TableCell><LeadStatusSelect leadId={lead.id} status={lead.status} canEdit={canEdit} /></TableCell>
                <TableCell><Badge variant="outline" className="capitalize">{lead.priority}</Badge></TableCell>
                <TableCell className="text-muted-foreground">{lead.estimated_deal_value ? formatCurrency(lead.estimated_deal_value, lead.currency ?? "USD") : "-"}</TableCell>
                <TableCell className="text-muted-foreground">{formatDate(lead.date_created)}</TableCell>
                <TableCell className="text-muted-foreground">{lead.next_follow_up_date ? formatDate(lead.next_follow_up_date) : "-"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Showing {page * pageSize + 1}-{Math.min((page + 1) * pageSize, total)} of {total.toLocaleString()} leads
        </span>
        <div className="flex items-center gap-1">
          <Button variant="secondary" size="icon" className="h-7 w-7" disabled={page === 0} onClick={() => goToPage(page - 1)}>
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <span>Page {page + 1} of {totalPages}</span>
          <Button variant="secondary" size="icon" className="h-7 w-7" disabled={page + 1 >= totalPages} onClick={() => goToPage(page + 1)}>
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
