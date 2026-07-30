"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2 } from "lucide-react";
import { createCampaign, type CampaignInput } from "@/app/actions/campaigns";
import { useToast } from "@/components/ui/use-toast";
import type { BrandRow } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

export function CreateCampaignDialog({ brands, defaultOpen }: { brands: BrandRow[]; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const [form, setForm] = useState<CampaignInput>({
    brand_id: brands[0]?.id ?? "", name: "", objective: "", target_audience: "", geography: "",
    start_date: "", end_date: "", budget: "", channels: "", key_message: "", cta: "", landing_page: "",
  });

  async function submit() {
    if (!form.name || !form.brand_id) return;
    setLoading(true);
    const result = await createCampaign(form);
    setLoading(false);
    if (result.error) {
      toast({ title: "Could not create campaign", description: result.error, variant: "destructive" });
      return;
    }
    setOpen(false);
    if (result.id) router.push(`/campaigns/${result.id}`);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="h-3.5 w-3.5" /> New campaign</Button></DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader><DialogTitle>New campaign</DialogTitle></DialogHeader>
        <div className="grid max-h-[65vh] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
          <div className="space-y-1 sm:col-span-2"><Label>Campaign name</Label><Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} /></div>
          <div className="space-y-1">
            <Label>Brand</Label>
            <Select value={form.brand_id} onValueChange={(v) => setForm((f) => ({ ...f, brand_id: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{brands.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>Objective</Label><Input value={form.objective} onChange={(e) => setForm((f) => ({ ...f, objective: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Target audience</Label><Input value={form.target_audience} onChange={(e) => setForm((f) => ({ ...f, target_audience: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Geography</Label><Input value={form.geography} onChange={(e) => setForm((f) => ({ ...f, geography: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Start date</Label><Input type="date" value={form.start_date} onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))} /></div>
          <div className="space-y-1"><Label>End date</Label><Input type="date" value={form.end_date} onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Budget (USD)</Label><Input type="number" value={form.budget} onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))} /></div>
          <div className="space-y-1 sm:col-span-2"><Label>Channels (comma-separated)</Label><Input value={form.channels} onChange={(e) => setForm((f) => ({ ...f, channels: e.target.value }))} placeholder="LinkedIn, Google Ads, Email" /></div>
          <div className="space-y-1 sm:col-span-2"><Label>Key message</Label><Textarea value={form.key_message} onChange={(e) => setForm((f) => ({ ...f, key_message: e.target.value }))} /></div>
          <div className="space-y-1"><Label>CTA</Label><Input value={form.cta} onChange={(e) => setForm((f) => ({ ...f, cta: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Landing page</Label><Input value={form.landing_page} onChange={(e) => setForm((f) => ({ ...f, landing_page: e.target.value }))} /></div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={loading || !form.name}>{loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Create campaign</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
