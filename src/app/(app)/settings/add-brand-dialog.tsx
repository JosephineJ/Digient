"use client";

import { useState } from "react";
import { Plus, Loader2 } from "lucide-react";
import { createBrand } from "@/app/actions/brands";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

export function AddBrandDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [accentColor, setAccentColor] = useState("#2563eb");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  async function submit() {
    if (!name) return;
    setLoading(true);
    const result = await createBrand({ name, website, accentColor });
    setLoading(false);
    if (result.error) toast({ title: "Could not add brand", description: result.error, variant: "destructive" });
    else {
      toast({ title: "Brand added", description: "New brands are data, not code — no redeploy needed.", variant: "success" });
      setOpen(false);
      setName("");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="h-3.5 w-3.5" /> Add brand</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Add a new brand</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1"><Label>Brand name</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="space-y-1"><Label>Website</Label><Input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" /></div>
          <div className="space-y-1"><Label>Accent colour</Label><Input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-9 w-16 p-1" /></div>
        </div>
        <DialogFooter><Button onClick={submit} disabled={loading || !name}>{loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Add brand</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
