"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2 } from "lucide-react";
import { createSocialPost, type SocialBrief } from "@/app/actions/social-studio";
import { useToast } from "@/components/ui/use-toast";
import { SOCIAL_PLATFORMS, SOCIAL_POST_TYPES, TONES } from "@/lib/constants/content";
import type { BrandRow } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

export function CreateSocialDialog({ brands, defaultOpen }: { brands: BrandRow[]; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const [form, setForm] = useState<SocialBrief>({
    brand_id: brands[0]?.id ?? "", platform: "linkedin", objective: "", post_type: SOCIAL_POST_TYPES[0],
    topic: "", audience: "", country: "", tone: "", cta: "", keywords: "", link: "", creative_format: "",
  });

  async function submit() {
    if (!form.topic || !form.brand_id) return;
    setLoading(true);
    const brand = brands.find((b) => b.id === form.brand_id);
    const result = await createSocialPost(form, brand?.name ?? "Brand");
    setLoading(false);
    if (result.error) toast({ title: "Generation issue", description: result.error, variant: "destructive" });
    setOpen(false);
    if (result.id) router.push(`/social-studio/${result.id}`);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="h-3.5 w-3.5" /> New post</Button></DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader><DialogTitle>Social media brief</DialogTitle></DialogHeader>
        <div className="grid max-h-[65vh] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
          <div className="space-y-1 sm:col-span-2"><Label>Topic</Label><Input value={form.topic} onChange={(e) => setForm((f) => ({ ...f, topic: e.target.value }))} /></div>
          <div className="space-y-1">
            <Label>Brand</Label>
            <Select value={form.brand_id} onValueChange={(v) => setForm((f) => ({ ...f, brand_id: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{brands.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Platform</Label>
            <Select value={form.platform} onValueChange={(v) => setForm((f) => ({ ...f, platform: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{SOCIAL_PLATFORMS.map((p) => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Post type</Label>
            <Select value={form.post_type} onValueChange={(v) => setForm((f) => ({ ...f, post_type: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{SOCIAL_POST_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Tone</Label>
            <Select value={form.tone} onValueChange={(v) => setForm((f) => ({ ...f, tone: v }))}>
              <SelectTrigger><SelectValue placeholder="Select tone" /></SelectTrigger>
              <SelectContent>{TONES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>Audience</Label><Input value={form.audience} onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Country</Label><Input value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} /></div>
          <div className="space-y-1"><Label>CTA</Label><Input value={form.cta} onChange={(e) => setForm((f) => ({ ...f, cta: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Keywords</Label><Input value={form.keywords} onChange={(e) => setForm((f) => ({ ...f, keywords: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Link</Label><Input value={form.link} onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Creative format</Label><Input value={form.creative_format} onChange={(e) => setForm((f) => ({ ...f, creative_format: e.target.value }))} placeholder="Single image, carousel, video..." /></div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={loading || !form.topic}>{loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Generate post</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
