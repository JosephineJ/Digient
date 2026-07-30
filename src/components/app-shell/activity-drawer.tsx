"use client";

import Link from "next/link";
import { Activity, UploadCloud, Sparkles, AlertTriangle, CheckCircle2 } from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface RecentUpload { id: string; name: string; created_at: string; file_type: string }
interface RecentGenerated { id: string; content_type: string; ai_provider: string; created_at: string }
interface FailedSync { id: string; data_source_id: string; error_message: string | null; started_at: string }
interface PendingApproval { id: string; content_type: string; status: string; created_at: string }

export function ActivityDrawer({
  recentUploads, recentGenerated, failedSyncs, pendingApprovals,
}: {
  recentUploads: RecentUpload[]; recentGenerated: RecentGenerated[]; failedSyncs: FailedSync[]; pendingApprovals: PendingApproval[];
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="secondary" size="sm">
          <Activity className="h-3.5 w-3.5" /> Activity
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Activity</SheetTitle>
        </SheetHeader>

        <Section icon={UploadCloud} title="Recent uploads">
          {recentUploads.length === 0 && <Empty />}
          {recentUploads.map((f) => (
            <Row key={f.id} title={f.name} meta={`${f.file_type} · ${formatDateTime(f.created_at)}`} />
          ))}
        </Section>

        <Separator className="my-4" />

        <Section icon={Sparkles} title="Recently generated content">
          {recentGenerated.length === 0 && <Empty />}
          {recentGenerated.map((o) => (
            <Row key={o.id} title={o.content_type.replace(/_/g, " ")} meta={`${o.ai_provider} · ${formatDateTime(o.created_at)}`} />
          ))}
        </Section>

        <Separator className="my-4" />

        <Section icon={AlertTriangle} title="Failed synchronisations">
          {failedSyncs.length === 0 && <Empty />}
          {failedSyncs.map((s) => (
            <Row key={s.id} title={s.error_message ?? "Sync failed"} meta={formatDateTime(s.started_at)} tone="destructive" />
          ))}
        </Section>

        <Separator className="my-4" />

        <Section icon={CheckCircle2} title="Approval requests">
          {pendingApprovals.length === 0 && <Empty />}
          {pendingApprovals.map((a) => (
            <Row key={a.id} title={`${a.content_type.replace(/_/g, " ")} pending review`} meta={formatDateTime(a.created_at)} />
          ))}
        </Section>

        <div className="mt-4">
          <Link href="/reports" className="text-xs text-primary hover:underline">
            View full reports &rarr;
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Section({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <Icon className="h-3.5 w-3.5" /> {title}
      </div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function Row({ title, meta, tone }: { title: string; meta: string; tone?: "destructive" }) {
  return (
    <div className="rounded-md border border-border px-2.5 py-2">
      <p className={`truncate text-xs font-medium ${tone === "destructive" ? "text-destructive" : "text-foreground"}`}>{title}</p>
      <p className="text-[11px] text-muted-foreground">{meta}</p>
    </div>
  );
}

function Empty() {
  return <p className="text-xs text-muted-foreground">Nothing to show yet.</p>;
}
