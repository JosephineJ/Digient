"use client";

import { useState } from "react";
import { Plus, Loader2 } from "lucide-react";
import { ingestKnowledgeDocument } from "@/app/actions/knowledge-base";
import { useToast } from "@/components/ui/use-toast";
import type { BrandRow } from "@/lib/types/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

export function AddDocumentDialog({ brands }: { brands: BrandRow[] }) {
  const [open, setOpen] = useState(false);
  const [brandId, setBrandId] = useState(brands[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  async function submit() {
    if (!title || !text || !brandId) return;
    setLoading(true);
    const result = await ingestKnowledgeDocument(brandId, title, text);
    setLoading(false);
    if (result.error) toast({ title: "Ingested with a warning", description: result.error, variant: "warning" });
    else toast({ title: `Document ingested (${result.chunkCount ?? 0} chunks)`, variant: "success" });
    setOpen(false);
    setTitle("");
    setText("");
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="h-3.5 w-3.5" /> Add knowledge</Button></DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader><DialogTitle>Add approved brand knowledge</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1">
            <Label>Brand</Label>
            <Select value={brandId} onValueChange={setBrandId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{brands.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1"><Label>Title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Digient product overview" /></div>
          <div className="space-y-1">
            <Label>Content</Label>
            <Textarea value={text} onChange={(e) => setText(e.target.value)} className="min-h-40 text-sm" placeholder="Paste approved brand text — product descriptions, FAQs, policy content, etc." />
            <p className="text-[11px] text-muted-foreground">Currently supports pasted text and .txt/.md uploads from Brand Repository. PDF/DOCX text extraction is planned for a future phase — paste the extracted text for now.</p>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={loading || !title || !text}>{loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Ingest as draft</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
