"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2 } from "lucide-react";
import { createVideoProject, type VideoBrief } from "@/app/actions/video-studio";
import { useToast } from "@/components/ui/use-toast";
import { VIDEO_TYPES, ASPECT_RATIOS, TONES } from "@/lib/constants/content";
import type { BrandRow } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

export function CreateVideoDialog({ brands, defaultOpen }: { brands: BrandRow[]; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(Boolean(defaultOpen));
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const [form, setForm] = useState<VideoBrief>({
    brand_id: brands[0]?.id ?? "", video_type: VIDEO_TYPES[0], aspect_ratio: "16:9",
    target_duration_seconds: "45", topic: "", audience: "", tone: "", cta: "",
  });

  async function submit() {
    if (!form.topic || !form.brand_id) return;
    setLoading(true);
    const brand = brands.find((b) => b.id === form.brand_id);
    const result = await createVideoProject(form, brand?.name ?? "Brand");
    setLoading(false);
    if (result.error) toast({ title: "Generation issue", description: result.error, variant: "destructive" });
    setOpen(false);
    if (result.id) router.push(`/video-studio/${result.id}`);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="h-3.5 w-3.5" /> New video</Button></DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader><DialogTitle>Video brief</DialogTitle></DialogHeader>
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
            <Label>Video type</Label>
            <Select value={form.video_type} onValueChange={(v) => setForm((f) => ({ ...f, video_type: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{VIDEO_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Aspect ratio</Label>
            <Select value={form.aspect_ratio} onValueChange={(v) => setForm((f) => ({ ...f, aspect_ratio: v }))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{ASPECT_RATIOS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>Duration (seconds)</Label><Input type="number" value={form.target_duration_seconds} onChange={(e) => setForm((f) => ({ ...f, target_duration_seconds: e.target.value }))} /></div>
          <div className="space-y-1"><Label>Audience</Label><Input value={form.audience} onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value }))} /></div>
          <div className="space-y-1">
            <Label>Tone</Label>
            <Select value={form.tone} onValueChange={(v) => setForm((f) => ({ ...f, tone: v }))}>
              <SelectTrigger><SelectValue placeholder="Select tone" /></SelectTrigger>
              <SelectContent>{TONES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>CTA</Label><Input value={form.cta} onChange={(e) => setForm((f) => ({ ...f, cta: e.target.value }))} /></div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={loading || !form.topic}>{loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Generate production pack</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
