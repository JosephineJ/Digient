/**
 * Resolved hex values mirroring the CSS custom properties in globals.css.
 * Recharts renders `fill`/`stroke` as SVG presentation attributes, which have
 * inconsistent support for `var(--token)`, so charts use these literals
 * instead of the CSS variables the rest of the UI uses.
 */
export const CHART_COLORS = {
  primary: "#2563eb",
  success: "#15803d",
  warning: "#b45309",
  destructive: "#b91c1c",
  neutral: "#8b8fa3",
  accent: "#6366f1",
  teal: "#0d9488",
  violet: "#7c3aed",
};

export const LEAD_STATUS_CHART_COLOR: Record<string, string> = {
  new: CHART_COLORS.accent,
  contacted: CHART_COLORS.primary,
  qualified: CHART_COLORS.success,
  in_progress: CHART_COLORS.warning,
  follow_up_required: CHART_COLORS.warning,
  demo_scheduled: CHART_COLORS.accent,
  proposal_sent: CHART_COLORS.primary,
  negotiation: CHART_COLORS.warning,
  won: CHART_COLORS.success,
  lost: CHART_COLORS.destructive,
  junk: CHART_COLORS.neutral,
  no_response: CHART_COLORS.neutral,
  duplicate: CHART_COLORS.neutral,
  unqualified: CHART_COLORS.neutral,
};

export const BRAND_CHART_COLORS = ["#2b3a8f", "#7c3aed", "#0d9488", "#14b8a6", "#2563eb", "#b45309"];
