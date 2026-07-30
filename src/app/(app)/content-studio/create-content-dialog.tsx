"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2 } from "lucide-react";
import { createContentItem, type ContentBrief } from "@/app/actions/content-studio";
import { useToast } from "@/components/ui/use-toast";
import { CONTENT_TYPES, TONES, FUNNEL_STAGES } from "@/lib/constants/content";
import type { BrandRow } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

export function CreateContentDialog({ brands, defaultOpen }: { brands: BrandRow[]; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const [form, setForm] = useState<ContentBrief>({
    brand_id: brands[0]?.id ?? "", content_type: "website_page", title: "",
    target_audience: "", objective: "", platform: "", tone: "", funnel_stage: "", country: "",
    primary_keyword: "", secondary_keywords: "", word_count: "300", cta: "", instructions: "",
  });

  async function submit() {
    if (!form.title || !form.brand_id) return;
    setLoading(true);
    const brand = brands.find((b) => b.id === form.brand_id);
    const result = await createContentItem(form, brand?.name ?? "Brand");
    setLoading(false);
    if (result.error) {
      toast({ title: "Generation issue", description: result.error, variant: "destructive" });
      if (!result.id) return;
    }
    setOpen(false);
    if (result.id) router.push(`/content-studio/${result.id}`);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><Plus className="h-3.5 w-3.5" /> New content</Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader><DialogTitle>Content brief</DialogTitle></DialogHeader>
        <div className="grid max-h-[65vh] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
          <div className="space-y-1 sm:col-span-2">
            <Label>Title</Label>
            <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. Operator Onboarding Landing Page" />
          </div>
          <div className="space-y-1">
            <Label>Brand</Label>
            <Select value={form.brand_id} onValueChange={(v) => setForm((f) => ({ ...f, brand_id: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{brands.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Content type</Label>
            <Select value={form.content_type} onValueChange={(v) => setForm((f) => ({ ...f, content_type: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{CONTENT_TYPES.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>Target audience</Label><Input value={form.target_audience} onChange={(e) => setForm((f) => ({ ...f, target_audience: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Objective</Label><Input value={form.objective} onChange={(e) => setForm((f) => ({ ...f, objective: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Platform</Label><Input value={form.platform} onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))} placeholder="Website, LinkedIn, Email..." /></div>
          <div className="space-y-1">
            <Label>Tone</Label>
            <Select value={form.tone} onValueChange={(v) => setForm((f) => ({ ...f, tone: v }))}>
              <SelectTrigger><SelectValue placeholder="Select tone" /></SelectTrigger>
              <SelectContent>{TONES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Funnel stage</Label>
            <Select value={form.funnel_stage} onValueChange={(v) => setForm((f) => ({ ...f, funnel_stage: v }))}>
              <SelectTrigger><SelectValue placeholder="Select stage" /></SelectTrigger>
              <SelectContent>{FUNNEL_STAGES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>Target country</Label><Input value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Primary keyword</Label><Input value={form.primary_keyword} onChange={(e) => setForm((f) => ({ ...f, primary_keyword: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Secondary keywords</Label><Input value={form.secondary_keywords} onChange={(e) => setForm((f) => ({ ...f, secondary_keywords: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Word count</Label><Input type="number" value={form.word_count} onChange={(e) => setForm((f) => ({ ...f, word_count: e.target.value }))} /></div>
          <div className="space-y-1"><Label>CTA</Label><Input value={form.cta} onChange={(e) => setForm((f) => ({ ...f, cta: e.target.value }))} /></div>
          <div className="space-y-1 sm:col-span-2">
            <Label>Additional instructions</Label>
            <Textarea value={form.instructions} onChange={(e) => setForm((f) => ({ ...f, instructions: e.target.value }))} />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={loading || !form.title}>
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Generate draft
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
