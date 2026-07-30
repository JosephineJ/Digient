"use client";

import { useState, useTransition } from "react";
import { Loader2, Lock } from "lucide-react";
import { regenerateSocialPost, updateSocialCaption, setSocialStatus } from "@/app/actions/social-studio";
import { useToast } from "@/components/ui/use-toast";
import { EDIT_ACTION_LABELS, type EditAction } from "@/lib/ai/edit-actions";
import { CONTENT_STATUS_LABELS } from "@/lib/constants/content";
import type { SocialPostRow, ContentStatus } from "@/lib/types/database";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const QUICK_ACTIONS: EditAction[] = ["regenerate", "shorten", "expand", "more_professional", "less_formal", "remove_ai_language", "stronger_cta"];
const WORKFLOW: ContentStatus[] = ["draft", "in_review", "changes_requested", "approved", "scheduled", "published", "archived"];

export function SocialEditor({ post }: { post: SocialPostRow }) {
  const [caption, setCaption] = useState(post.caption ?? "");
  const [pending, startTransition] = useTransition();
  const [actionLoading, setActionLoading] = useState<EditAction | null>(null);
  const { toast } = useToast();

  function save() {
    startTransition(async () => {
      const result = await updateSocialCaption(post.id, caption);
      if (result.error) toast({ title: "Could not save", description: result.error, variant: "destructive" });
      else toast({ title: "Saved", variant: "success" });
    });
  }

  function runAction(action: EditAction) {
    setActionLoading(action);
    regenerateSocialPost(post.id, action).then((result) => {
      setActionLoading(null);
      if (result.error) toast({ title: "Action failed", description: result.error, variant: "destructive" });
      else window.location.reload();
    });
  }

  function changeStatus(status: ContentStatus) {
    startTransition(async () => {
      await setSocialStatus(post.id, status);
    });
  }

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Caption</CardTitle>
            {post.locked && <Badge variant="neutral" className="flex items-center gap-1"><Lock className="h-3 w-3" /> Locked</Badge>}
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs text-muted-foreground">Hook: {post.hook || "-"}</p>
            <Textarea value={caption} onChange={(e) => setCaption(e.target.value)} disabled={post.locked} className="min-h-40 text-sm" />
            <div className="flex flex-wrap gap-1">{(post.hashtags ?? []).map((h) => <Badge key={h} variant="outline">{h}</Badge>)}</div>
            <Button size="sm" onClick={save} disabled={pending || post.locked}>{pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Creative direction</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
            <Info label="Image headline" value={post.image_headline} />
            <Info label="Supporting copy" value={post.supporting_copy} />
            <Info label="Alt text" value={post.alt_text} />
            <Info label="Recommended posting time" value={post.recommended_posting_time} />
            <Info label="Visual concept" value={post.visual_concept} full />
            <Info label="Image-generation prompt" value={post.image_prompt} full />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>AI actions</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {QUICK_ACTIONS.map((action) => (
              <Button key={action} size="sm" variant="secondary" disabled={Boolean(actionLoading) || post.locked} onClick={() => runAction(action)}>
                {actionLoading === action && <Loader2 className="h-3.5 w-3.5 animate-spin" />} {EDIT_ACTION_LABELS[action]}
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="h-fit">
        <CardHeader><CardTitle>Workflow</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <p className="text-xs text-muted-foreground">Status: <Badge variant="accent">{CONTENT_STATUS_LABELS[post.status]}</Badge></p>
          <div className="flex flex-col gap-1.5">
            {WORKFLOW.map((status) => (
              <Button key={status} size="sm" variant={status === "approved" ? "default" : "secondary"} disabled={pending} onClick={() => changeStatus(status)}>
                {CONTENT_STATUS_LABELS[status]}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Info({ label, value, full }: { label: string; value?: string | null; full?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p>{value || "-"}</p>
    </div>
  );
}
