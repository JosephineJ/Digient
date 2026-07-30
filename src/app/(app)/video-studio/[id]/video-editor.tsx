"use client";

import { useState, useTransition } from "react";
import { Loader2, Lock } from "lucide-react";
import { regenerateVideoScript, setVideoStatus } from "@/app/actions/video-studio";
import { useToast } from "@/components/ui/use-toast";
import { EDIT_ACTION_LABELS, type EditAction } from "@/lib/ai/edit-actions";
import { CONTENT_STATUS_LABELS } from "@/lib/constants/content";
import type { VideoProjectRow, ContentStatus } from "@/lib/types/database";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const QUICK_ACTIONS: EditAction[] = ["regenerate", "shorten", "expand", "more_professional", "remove_ai_language"];
const WORKFLOW: ContentStatus[] = ["draft", "in_review", "changes_requested", "approved", "scheduled", "published", "archived"];
const PROVIDERS = ["None (manual production)", "Runway", "Pika", "HeyGen", "Synthesia", "ElevenLabs (voiceover)", "Canva", "Cloudinary"];

export function VideoEditor({ project }: { project: VideoProjectRow }) {
  const [pending, startTransition] = useTransition();
  const [actionLoading, setActionLoading] = useState<EditAction | null>(null);
  const { toast } = useToast();
  const storyboard = (project.storyboard as { raw?: string } | null)?.raw ?? "";

  function runAction(action: EditAction) {
    setActionLoading(action);
    regenerateVideoScript(project.id, action).then((result) => {
      setActionLoading(null);
      if (result.error) toast({ title: "Action failed", description: result.error, variant: "destructive" });
      else window.location.reload();
    });
  }

  function changeStatus(status: ContentStatus) {
    startTransition(async () => {
      await setVideoStatus(project.id, status);
    });
  }

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Script & hook</CardTitle>
            {project.locked && <Badge variant="neutral" className="flex items-center gap-1"><Lock className="h-3 w-3" /> Locked</Badge>}
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Info label="Hook" value={project.hook} />
            <Info label="Script" value={project.script} pre />
            <Info label="Voiceover" value={project.voiceover} pre />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Storyboard & production notes</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Info label="Scene-by-scene storyboard" value={storyboard} pre />
            <Info label="On-screen text" value={project.on_screen_text} />
            <Info label="B-roll suggestions" value={project.b_roll_suggestions} />
            <Info label="Editing notes" value={project.editing_notes} />
            <Info label="Music mood" value={project.music_mood} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Publishing assets</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
            <Info label="Caption" value={project.caption} />
            <Info label="CTA" value={project.cta} />
            <Info label="Thumbnail text" value={project.thumbnail_text} />
            <Info label="Thumbnail prompt" value={project.thumbnail_prompt} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>AI actions</CardTitle></CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {QUICK_ACTIONS.map((action) => (
              <Button key={action} size="sm" variant="secondary" disabled={Boolean(actionLoading) || project.locked} onClick={() => runAction(action)}>
                {actionLoading === action && <Loader2 className="h-3.5 w-3.5 animate-spin" />} {EDIT_ACTION_LABELS[action]}
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-3">
        <Card>
          <CardHeader><CardTitle>Workflow</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <p className="text-xs text-muted-foreground">Status: <Badge variant="accent">{CONTENT_STATUS_LABELS[project.status]}</Badge></p>
            <div className="flex flex-col gap-1.5">
              {WORKFLOW.map((status) => (
                <Button key={status} size="sm" variant={status === "approved" ? "default" : "secondary"} disabled={pending} onClick={() => changeStatus(status)}>
                  {CONTENT_STATUS_LABELS[status]}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Video generation providers</CardTitle></CardHeader>
          <CardContent className="space-y-1 text-xs text-muted-foreground">
            <p>No video-generation API is configured, so this brief is production-ready for manual editing in Canva, CapCut or Premiere Pro.</p>
            <p className="mt-2 font-medium text-foreground">Supported placeholders (configure in Integrations):</p>
            <ul className="list-inside list-disc">
              {PROVIDERS.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Info({ label, value, pre }: { label: string; value?: string | null; pre?: boolean }) {
  return (
    <div>
      <p className="mb-1 text-xs text-muted-foreground">{label}</p>
      {value ? (
        pre ? <pre className="whitespace-pre-wrap rounded-md bg-secondary p-2 font-sans text-xs">{value}</pre> : <p>{value}</p>
      ) : (
        <p className="text-muted-foreground">-</p>
      )}
    </div>
  );
}
