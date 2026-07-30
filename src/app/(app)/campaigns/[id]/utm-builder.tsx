"use client";

import { useState } from "react";
import { Copy, Loader2, Link as LinkIcon } from "lucide-react";
import { createUtmLink } from "@/app/actions/campaigns";
import { useToast } from "@/components/ui/use-toast";
import type { CampaignUtmLinkRow } from "@/lib/types/database";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function UtmBuilder({ campaignId, campaignName, links }: { campaignId: string; campaignName: string; links: CampaignUtmLinkRow[] }) {
  const [baseUrl, setBaseUrl] = useState("");
  const [source, setSource] = useState("");
  const [medium, setMedium] = useState("");
  const [term, setTerm] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  async function generate() {
    if (!baseUrl || !source || !medium) return;
    setLoading(true);
    const result = await createUtmLink({ campaign_id: campaignId, base_url: baseUrl, source, medium, campaign_param: campaignName, term, content });
    setLoading(false);
    if (result.error) toast({ title: "Could not generate link", description: result.error, variant: "destructive" });
    else toast({ title: "UTM link created", variant: "success" });
  }

  return (
    <Card>
      <CardHeader><CardTitle>UTM builder</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="space-y-1 sm:col-span-2"><Label>Landing page URL</Label><Input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://digient.in/platform" /></div>
          <div className="space-y-1"><Label>Source</Label><Input value={source} onChange={(e) => setSource(e.target.value)} placeholder="linkedin" /></div>
          <div className="space-y-1"><Label>Medium</Label><Input value={medium} onChange={(e) => setMedium(e.target.value)} placeholder="social" /></div>
          <div className="space-y-1"><Label>Term (optional)</Label><Input value={term} onChange={(e) => setTerm(e.target.value)} /></div>
          <div className="space-y-1"><Label>Content (optional)</Label><Input value={content} onChange={(e) => setContent(e.target.value)} /></div>
        </div>
        <Button size="sm" onClick={generate} disabled={loading || !baseUrl || !source || !medium}>
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Generate link
        </Button>

        <div className="space-y-1.5 border-t border-border pt-3">
          {links.length === 0 && <p className="text-xs text-muted-foreground">No UTM links generated yet.</p>}
          {links.map((l) => (
            <div key={l.id} className="flex items-center gap-2 rounded-md border border-border px-2.5 py-1.5 text-xs">
              <LinkIcon className="h-3 w-3 shrink-0 text-muted-foreground" />
              <span className="truncate">{l.full_url}</span>
              <Button
                variant="ghost" size="icon" className="ml-auto h-6 w-6 shrink-0"
                onClick={() => { navigator.clipboard.writeText(l.full_url); toast({ title: "Copied", variant: "success" }); }}
              >
                <Copy className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
