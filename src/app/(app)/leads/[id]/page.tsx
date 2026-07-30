import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Mail, Phone, Globe, Link2, Building2, AlertTriangle } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/constants/roles";
import { getLead, getLeadActivities, getLeadNotes, getRelatedLeadsByCompany } from "@/lib/data/leads";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import { LEAD_STATUS_LABELS, LEAD_STATUS_TONE } from "@/lib/constants/leads";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LeadStatusSelect } from "@/app/(app)/leads/lead-status-select";
import { LeadNotesPanel } from "@/app/(app)/leads/[id]/lead-notes-panel";

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const lead = await getLead(id);
  if (!lead) notFound();

  const supabase = await createClient();
  const [activities, notes, brandRow, relatedLeads] = await Promise.all([
    getLeadActivities(id),
    getLeadNotes(id),
    supabase.from("brands").select("*").eq("id", lead.brand_id).maybeSingle().then((r) => r.data),
    lead.company ? getRelatedLeadsByCompany(lead.company, id, lead.brand_id) : Promise.resolve([]),
  ]);

  const canEdit = can(user.profile.role, "edit_lead_status");
  const isDuplicate = lead.status === "duplicate";

  return (
    <div className="space-y-4">
      <Link href="/leads" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to leads
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-semibold tracking-tight">{lead.full_name || lead.email || "Unnamed lead"}</h1>
            {brandRow && (
              <span className="flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: brandRow.accent_color }} /> {brandRow.name}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{lead.job_title}{lead.job_title && lead.company ? " at " : ""}{lead.company}</p>
        </div>
        <LeadStatusSelect leadId={lead.id} status={lead.status} canEdit={canEdit} />
      </div>

      {isDuplicate && (
        <div className="flex items-center gap-2 rounded-md bg-warning-bg px-3 py-2 text-xs text-warning">
          <AlertTriangle className="h-4 w-4" /> This lead is flagged as a possible duplicate.
        </div>
      )}
      {relatedLeads.length > 0 && !isDuplicate && (
        <div className="flex items-center gap-2 rounded-md bg-warning-bg px-3 py-2 text-xs text-warning">
          <AlertTriangle className="h-4 w-4" /> {relatedLeads.length} other lead(s) found from {lead.company}. Check for duplicates below.
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          <Card>
            <CardHeader><CardTitle>Contact information</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              <InfoRow icon={Mail} label="Email" value={lead.email} href={lead.email ? `mailto:${lead.email}` : undefined} />
              <InfoRow icon={Phone} label="Phone" value={lead.phone} href={lead.phone ? `tel:${lead.phone}` : undefined} />
              <InfoRow icon={Globe} label="Website" value={lead.website} href={lead.website ?? undefined} />
              <InfoRow icon={Link2} label="LinkedIn" value={lead.linkedin_url} href={lead.linkedin_url ?? undefined} />
              <InfoRow label="Country" value={[lead.city, lead.region, lead.country].filter(Boolean).join(", ") || null} />
              <InfoRow label="Tags" value={lead.tags?.length ? lead.tags.join(", ") : null} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Company information</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              <InfoRow icon={Building2} label="Company" value={lead.company} />
              <InfoRow label="Industry" value={lead.industry} />
              <InfoRow label="Company size" value={lead.company_size} />
              <InfoRow label="Est. deal value" value={lead.estimated_deal_value ? formatCurrency(lead.estimated_deal_value, lead.currency ?? "USD") : null} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Source & attribution</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              <InfoRow label="Lead source" value={lead.lead_source} />
              <InfoRow label="Product interest" value={lead.product_interest} />
              <InfoRow label="Date created" value={formatDate(lead.date_created)} />
              <InfoRow label="Last contacted" value={lead.last_contacted_date ? formatDate(lead.last_contacted_date) : null} />
              <InfoRow label="Next follow-up" value={lead.next_follow_up_date ? formatDate(lead.next_follow_up_date) : null} />
              {lead.status === "lost" && <InfoRow label="Lost reason" value={lead.lost_reason} />}
              {lead.status === "junk" && <InfoRow label="Junk reason" value={lead.junk_reason} />}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Activity timeline</CardTitle></CardHeader>
            <CardContent>
              {activities.length === 0 ? (
                <p className="text-sm text-muted-foreground">No activity recorded yet.</p>
              ) : (
                <ul className="space-y-3">
                  {activities.map((a) => (
                    <li key={a.id} className="flex gap-3 text-sm">
                      <div className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <div>
                        <p>
                          {a.activity_type === "status_change" ? (
                            <>Status changed from <b>{a.from_value}</b> to <b>{a.to_value}</b></>
                          ) : (
                            a.description
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">{formatDateTime(a.created_at)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-3">
          <LeadNotesPanel leadId={lead.id} notes={notes} canEdit={canEdit} />

          <Card>
            <CardHeader><CardTitle>Related leads (same company)</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {relatedLeads.length === 0 ? (
                <p className="text-xs text-muted-foreground">No other leads found from this company.</p>
              ) : (
                relatedLeads.map((rl) => (
                  <Link key={rl.id} href={`/leads/${rl.id}`} className="flex items-center justify-between rounded-md px-1 py-1 text-xs hover:bg-secondary">
                    <span className="truncate">{rl.full_name || rl.email}</span>
                    <Badge variant={LEAD_STATUS_TONE[rl.status]}>{LEAD_STATUS_LABELS[rl.status]}</Badge>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Website & content activity</CardTitle></CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                Not available yet — connect Google Analytics with a shared lead identifier (e.g. UTM client ID) to see page-level activity for this lead. See Integrations.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value, href }: { icon?: React.ElementType; label: string; value: string | null | undefined; href?: string }) {
  return (
    <div>
      <p className="flex items-center gap-1 text-xs text-muted-foreground">{Icon && <Icon className="h-3 w-3" />}{label}</p>
      {value ? (
        href ? (
          <a href={href} target="_blank" rel="noreferrer" className="text-primary hover:underline">{value}</a>
        ) : (
          <p>{value}</p>
        )
      ) : (
        <p className="text-muted-foreground">-</p>
      )}
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lead = await getLead(id);
  return { title: lead ? `${lead.full_name ?? "Lead"} · Marketing Command Centre` : "Lead" };
}
