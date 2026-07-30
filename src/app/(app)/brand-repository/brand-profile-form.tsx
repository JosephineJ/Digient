"use client";

import { useState } from "react";
import { Loader2, Pencil } from "lucide-react";
import { updateBrandProfile } from "@/app/actions/brands";
import { useToast } from "@/components/ui/use-toast";
import type { BrandProfileRow } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

const LIST_FIELDS = ["approved_terminology", "restricted_terminology", "main_ctas", "competitors", "seo_keywords", "claims_allowed", "claims_disallowed"] as const;

export function BrandProfileForm({ brandId, profile }: { brandId: string; profile: BrandProfileRow | null }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const [form, setForm] = useState({
    company_description: profile?.company_description ?? "",
    products_services: profile?.products_services ?? "",
    target_audience: profile?.target_audience ?? "",
    industries: profile?.industries ?? "",
    brand_tone: profile?.brand_tone ?? "",
    differentiators: profile?.differentiators ?? "",
    approved_terminology: profile?.approved_terminology?.join(", ") ?? "",
    restricted_terminology: profile?.restricted_terminology?.join(", ") ?? "",
    main_ctas: profile?.main_ctas?.join(", ") ?? "",
    competitors: profile?.competitors?.join(", ") ?? "",
    seo_keywords: profile?.seo_keywords?.join(", ") ?? "",
    claims_allowed: profile?.claims_allowed?.join(", ") ?? "",
    claims_disallowed: profile?.claims_disallowed?.join(", ") ?? "",
    compliance_notes: profile?.compliance_notes ?? "",
    ai_system_instructions: profile?.ai_system_instructions ?? "",
  });

  async function save() {
    setLoading(true);
    const payload: Record<string, unknown> = { ...form };
    for (const field of LIST_FIELDS) {
      payload[field] = form[field as keyof typeof form]
        ? String(form[field as keyof typeof form]).split(",").map((s) => s.trim()).filter(Boolean)
        : [];
    }
    const result = await updateBrandProfile(brandId, payload);
    setLoading(false);
    if (result.error) {
      toast({ title: "Could not save", description: result.error, variant: "destructive" });
      return;
    }
    toast({ title: "Brand profile saved", variant: "success" });
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm"><Pencil className="h-3.5 w-3.5" /> Edit brand profile</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader><DialogTitle>Brand profile</DialogTitle></DialogHeader>
        <div className="grid max-h-[65vh] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
          <Field label="Company description" full><Textarea value={form.company_description} onChange={(e) => setForm((f) => ({ ...f, company_description: e.target.value }))} /></Field>
          <Field label="Products / services" full><Textarea value={form.products_services} onChange={(e) => setForm((f) => ({ ...f, products_services: e.target.value }))} /></Field>
          <Field label="Target audience"><Input value={form.target_audience} onChange={(e) => setForm((f) => ({ ...f, target_audience: e.target.value }))} /></Field>
          <Field label="Industries"><Input value={form.industries} onChange={(e) => setForm((f) => ({ ...f, industries: e.target.value }))} /></Field>
          <Field label="Brand tone"><Input value={form.brand_tone} onChange={(e) => setForm((f) => ({ ...f, brand_tone: e.target.value }))} /></Field>
          <Field label="Differentiators"><Input value={form.differentiators} onChange={(e) => setForm((f) => ({ ...f, differentiators: e.target.value }))} /></Field>
          <Field label="Approved terminology (comma-separated)"><Input value={form.approved_terminology} onChange={(e) => setForm((f) => ({ ...f, approved_terminology: e.target.value }))} /></Field>
          <Field label="Restricted terminology (comma-separated)"><Input value={form.restricted_terminology} onChange={(e) => setForm((f) => ({ ...f, restricted_terminology: e.target.value }))} /></Field>
          <Field label="Main CTAs (comma-separated)"><Input value={form.main_ctas} onChange={(e) => setForm((f) => ({ ...f, main_ctas: e.target.value }))} /></Field>
          <Field label="Competitors (comma-separated)"><Input value={form.competitors} onChange={(e) => setForm((f) => ({ ...f, competitors: e.target.value }))} /></Field>
          <Field label="SEO keywords (comma-separated)"><Input value={form.seo_keywords} onChange={(e) => setForm((f) => ({ ...f, seo_keywords: e.target.value }))} /></Field>
          <Field label="Claims that CAN be used (comma-separated)"><Input value={form.claims_allowed} onChange={(e) => setForm((f) => ({ ...f, claims_allowed: e.target.value }))} /></Field>
          <Field label="Claims that must NOT be used (comma-separated)"><Input value={form.claims_disallowed} onChange={(e) => setForm((f) => ({ ...f, claims_disallowed: e.target.value }))} /></Field>
          <Field label="Compliance notes" full><Textarea value={form.compliance_notes} onChange={(e) => setForm((f) => ({ ...f, compliance_notes: e.target.value }))} /></Field>
          <Field label="AI system instructions (used to ground every generation for this brand)" full>
            <Textarea value={form.ai_system_instructions} onChange={(e) => setForm((f) => ({ ...f, ai_system_instructions: e.target.value }))} className="min-h-24" />
          </Field>
        </div>
        <DialogFooter>
          <Button onClick={save} disabled={loading}>{loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, full, children }: { label: string; full?: boolean; children: React.ReactNode }) {
  return (
    <div className={full ? "sm:col-span-2 space-y-1" : "space-y-1"}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}
