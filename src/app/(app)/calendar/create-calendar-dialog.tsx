"use client";

import { useState } from "react";
import { Plus, Loader2 } from "lucide-react";
import { createCalendarItem, type CalendarItemInput } from "@/app/actions/calendar";
import { useToast } from "@/components/ui/use-toast";
import type { BrandRow, CalendarItemType } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

const ITEM_TYPES: CalendarItemType[] = ["blog", "social_post", "email", "video", "campaign", "event", "website_update", "advertisement", "newsletter"];

export function CreateCalendarDialog({ brands, defaultOpen }: { brands: BrandRow[]; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const [form, setForm] = useState<CalendarItemInput>({
    brand_id: brands[0]?.id ?? "", item_type: "blog", title: "", platform: "",
    publish_date: new Date().toISOString().slice(0, 10), due_date: "", notes: "", priority: "medium",
  });

  async function submit() {
    if (!form.title || !form.brand_id) return;
    setLoading(true);
    const result = await createCalendarItem(form);
    setLoading(false);
    if (result.error) toast({ title: "Could not create item", description: result.error, variant: "destructive" });
    else {
      toast({ title: "Added to calendar", variant: "success" });
      setOpen(false);
      setForm((f) => ({ ...f, title: "" }));
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="h-3.5 w-3.5" /> New calendar item</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Schedule content</DialogTitle></DialogHeader>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1 sm:col-span-2"><Label>Title</Label><Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} /></div>
          <div className="space-y-1">
            <Label>Brand</Label>
            <Select value={form.brand_id} onValueChange={(v) => setForm((f) => ({ ...f, brand_id: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{brands.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Type</Label>
            <Select value={form.item_type} onValueChange={(v) => setForm((f) => ({ ...f, item_type: v as CalendarItemType }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{ITEM_TYPES.map((t) => <SelectItem key={t} value={t} className="capitalize">{t.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>Platform (optional)</Label><Input value={form.platform} onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))} /></div>
          <div className="space-y-1">
            <Label>Priority</Label>
            <Select value={form.priority} onValueChange={(v) => setForm((f) => ({ ...f, priority: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{["low", "medium", "high", "urgent"].map((p) => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>Publish date</Label><Input type="date" value={form.publish_date} onChange={(e) => setForm((f) => ({ ...f, publish_date: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Due date (optional)</Label><Input type="date" value={form.due_date} onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value }))} /></div>
          <div className="space-y-1 sm:col-span-2"><Label>Notes</Label><Textarea value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} /></div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={loading || !form.title}>{loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Add to calendar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
