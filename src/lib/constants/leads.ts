export const LEAD_STATUSES = [
  "new",
  "contacted",
  "qualified",
  "in_progress",
  "follow_up_required",
  "demo_scheduled",
  "proposal_sent",
  "negotiation",
  "won",
  "lost",
  "junk",
  "no_response",
  "duplicate",
  "unqualified",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  in_progress: "In Progress",
  follow_up_required: "Follow-up Required",
  demo_scheduled: "Demo Scheduled",
  proposal_sent: "Proposal Sent",
  negotiation: "Negotiation",
  won: "Won",
  lost: "Lost",
  junk: "Junk",
  no_response: "No Response",
  duplicate: "Duplicate",
  unqualified: "Unqualified",
};

export const LEAD_STATUS_TONE: Record<LeadStatus, "success" | "warning" | "destructive" | "neutral" | "accent"> = {
  new: "accent",
  contacted: "accent",
  qualified: "success",
  in_progress: "warning",
  follow_up_required: "warning",
  demo_scheduled: "accent",
  proposal_sent: "accent",
  negotiation: "warning",
  won: "success",
  lost: "destructive",
  junk: "neutral",
  no_response: "neutral",
  duplicate: "neutral",
  unqualified: "neutral",
};

export const LEAD_PRIORITIES = ["low", "medium", "high", "urgent"] as const;
export type LeadPriority = (typeof LEAD_PRIORITIES)[number];

export const DATE_PRESETS = [
  "today",
  "last_7_days",
  "last_30_days",
  "this_month",
  "previous_month",
  "this_quarter",
  "this_year",
  "custom",
] as const;

export type DatePreset = (typeof DATE_PRESETS)[number];

export const DATE_PRESET_LABELS: Record<DatePreset, string> = {
  today: "Today",
  last_7_days: "Last 7 days",
  last_30_days: "Last 30 days",
  this_month: "This month",
  previous_month: "Previous month",
  this_quarter: "This quarter",
  this_year: "This year",
  custom: "Custom range",
};
