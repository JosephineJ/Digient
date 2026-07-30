"use client";

import { useState, useTransition } from "react";
import { Loader2, Download, Lock, CheckCircle2, XCircle } from "lucide-react";
import { regenerateBlogBody, updateBlogFields, setBlogStatus } from "@/app/actions/blog-studio";
import { useToast } from "@/components/ui/use-toast";
import { EDIT_ACTION_LABELS, type EditAction } from "@/lib/ai/edit-actions";
import { CONTENT_STATUS_LABELS } from "@/lib/constants/content";
import type { BlogPostRow, ContentStatus } from "@/lib/types/database";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const QUICK_ACTIONS: EditAction[] = ["regenerate", "shorten", "expand", "improve_seo", "add_keywords", "remove_ai_language", "stronger_cta"];
const WORKFLOW: ContentStatus[] = ["draft", "in_review", "changes_requested", "approved", "scheduled", "published", "archived"];

const CHECKLIST_LABELS: Record<string, string> = {
  keyword_in_title: "Primary keyword in title", keyword_in_h1: "Primary keyword in H1",
  keyword_in_first_100_words: "Keyword in first 100 words", keyword_in_meta_description: "Keyword in meta description",
  keyword_in_slug: "Keyword in URL slug", has_internal_links: "Internal links added",
  has_external_citations: "External citations added", has_faq: "FAQ section present",
  has_cta: "CTA present", readable_length: "Readable length (250+ words)",
};

export function BlogEditor({ post }: { post: BlogPostRow }) {
  const [body, setBody] = useState(post.body ?? "");
  const [seoTitle, setSeoTitle] = useState(post.seo_title ?? "");
  const [metaDescription, setMetaDescription] = useState(post.meta_description ?? "");
  const [urlSlug, setUrlSlug] = useState(post.url_slug ?? "");
  const [pending, startTransition] = useTransition();
  const [actionLoading, setActionLoading] = useState<EditAction | null>(null);
  const { toast } = useToast();

  const checklist = (post.seo_checklist ?? {}) as Record<string, boolean | number>;

  function saveAll() {
    startTransition(async () => {
      const result = await updateBlogFields(post.id, { body, seo_title: seoTitle, meta_description: metaDescription, url_slug: urlSlug });
      if (result.error) toast({ title: "Could not save", description: result.error, variant: "destructive" });
      else toast({ title: "Saved", variant: "success" });
    });
  }

  function runAction(action: EditAction) {
    setActionLoading(action);
    regenerateBlogBody(post.id, action).then((result) => {
      setActionLoading(null);
      if (result.error) toast({ title: "Action failed", description: result.error, variant: "destructive" });
      else if (result.text) setBody(result.text);
    });
  }

  function changeStatus(status: ContentStatus) {
    startTransition(async () => {
      const result = await setBlogStatus(post.id, status);
      if (result.error) toast({ title: "Could not update status", description: result.error, variant: "destructive" });
    });
  }

  function exportText() {
    const blob = new Blob([`# ${seoTitle}\n\n${body}`], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${urlSlug || "blog-post"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>SEO metadata</CardTitle>
            {post.locked && <Badge variant="neutral" className="flex items-center gap-1"><Lock className="h-3 w-3" /> Locked</Badge>}
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="space-y-1"><Label>SEO title</Label><Input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} disabled={post.locked} /></div>
            <div className="space-y-1"><Label>URL slug</Label><Input value={urlSlug} onChange={(e) => setUrlSlug(e.target.value)} disabled={post.locked} /></div>
            <div className="space-y-1 sm:col-span-2"><Label>Meta description</Label><Textarea value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} disabled={post.locked} className="min-h-16" /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Article body</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Textarea value={body} onChange={(e) => setBody(e.target.value)} disabled={post.locked} className="min-h-96 font-mono text-xs leading-relaxed" />
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={saveAll} disabled={pending || post.locked}>{pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save</Button>
              <Button size="sm" variant="secondary" onClick={exportText}><Download className="h-3.5 w-3.5" /> Export .md</Button>
            </div>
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

      <div className="space-y-3">
        <Card>
          <CardHeader><CardTitle>SEO checklist</CardTitle></CardHeader>
          <CardContent>
            <div className="mb-3 flex items-baseline gap-2">
              <span className="text-2xl font-semibold">{post.content_score ?? 0}</span>
              <span className="text-xs text-muted-foreground">/ 100</span>
            </div>
            <ul className="space-y-1.5 text-xs">
              {Object.entries(CHECKLIST_LABELS).map(([key, label]) => (
                <li key={key} className="flex items-center gap-1.5">
                  {checklist[key] ? <CheckCircle2 className="h-3.5 w-3.5 text-success" /> : <XCircle className="h-3.5 w-3.5 text-muted-foreground" />}
                  {label}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-muted-foreground">This score reflects on-page SEO fundamentals only — it is not a ranking prediction.</p>
          </CardContent>
        </Card>

        <Card>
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
    </div>
  );
}
