"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2 } from "lucide-react";
import { createBlogPost, type BlogBrief } from "@/app/actions/blog-studio";
import { useToast } from "@/components/ui/use-toast";
import type { BrandRow } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

export function CreateBlogDialog({ brands, defaultOpen }: { brands: BrandRow[]; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const [form, setForm] = useState<BlogBrief>({
    brand_id: brands[0]?.id ?? "", topic: "", primary_keyword: "", secondary_keywords: "", search_intent: "",
    target_audience: "", target_location: "", word_count_target: "900", cta: "", required_faqs: "", tone: "", objective: "",
  });

  async function submit() {
    if (!form.topic || !form.brand_id) return;
    setLoading(true);
    const brand = brands.find((b) => b.id === form.brand_id);
    const result = await createBlogPost(form, brand?.name ?? "Brand");
    setLoading(false);
    if (result.error) toast({ title: "Generation issue", description: result.error, variant: "destructive" });
    setOpen(false);
    if (result.id) router.push(`/blog-studio/${result.id}`);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="h-3.5 w-3.5" /> New blog</Button></DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader><DialogTitle>Blog brief</DialogTitle></DialogHeader>
        <div className="grid max-h-[65vh] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
          <div className="space-y-1 sm:col-span-2"><Label>Topic</Label><Input value={form.topic} onChange={(e) => setForm((f) => ({ ...f, topic: e.target.value }))} /></div>
          <div className="space-y-1">
            <Label>Brand</Label>
            <Select value={form.brand_id} onValueChange={(v) => setForm((f) => ({ ...f, brand_id: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{brands.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>Primary keyword</Label><Input value={form.primary_keyword} onChange={(e) => setForm((f) => ({ ...f, primary_keyword: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Secondary keywords</Label><Input value={form.secondary_keywords} onChange={(e) => setForm((f) => ({ ...f, secondary_keywords: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Search intent</Label><Input value={form.search_intent} onChange={(e) => setForm((f) => ({ ...f, search_intent: e.target.value }))} placeholder="Informational, commercial..." /></div>
          <div className="space-y-1"><Label>Target audience</Label><Input value={form.target_audience} onChange={(e) => setForm((f) => ({ ...f, target_audience: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Target location</Label><Input value={form.target_location} onChange={(e) => setForm((f) => ({ ...f, target_location: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Word count</Label><Input type="number" value={form.word_count_target} onChange={(e) => setForm((f) => ({ ...f, word_count_target: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Tone</Label><Input value={form.tone} onChange={(e) => setForm((f) => ({ ...f, tone: e.target.value }))} /></div>
          <div className="space-y-1"><Label>CTA</Label><Input value={form.cta} onChange={(e) => setForm((f) => ({ ...f, cta: e.target.value }))} /></div>
          <div className="space-y-1 sm:col-span-2"><Label>Required FAQs (comma-separated questions)</Label><Input value={form.required_faqs} onChange={(e) => setForm((f) => ({ ...f, required_faqs: e.target.value }))} /></div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={loading || !form.topic}>{loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Generate draft</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
