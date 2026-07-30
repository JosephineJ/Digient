export type AppRole = "admin" | "marketing_manager" | "marketing_executive" | "viewer";

export const ROLE_LABELS: Record<AppRole, string> = {
  admin: "Admin",
  marketing_manager: "Marketing Manager",
  marketing_executive: "Marketing Executive",
  viewer: "Viewer",
};

/** Central permission matrix. Keep in sync with supabase/migrations RLS policies. */
export const PERMISSIONS = {
  manage_users: ["admin"],
  manage_brands: ["admin"],
  manage_integrations: ["admin"],
  edit_lead_status: ["admin", "marketing_manager", "marketing_executive"],
  configure_ai: ["admin"],
  manage_templates: ["admin", "marketing_manager"],
  delete_records: ["admin"],
  export_all_data: ["admin"],
  generate_content: ["admin", "marketing_manager", "marketing_executive"],
  approve_content: ["admin", "marketing_manager"],
  upload_assets: ["admin", "marketing_manager", "marketing_executive"],
  manage_campaigns: ["admin", "marketing_manager"],
  view_reports: ["admin", "marketing_manager", "marketing_executive", "viewer"],
  add_campaign_notes: ["admin", "marketing_manager", "marketing_executive"],
  view_dashboards: ["admin", "marketing_manager", "marketing_executive", "viewer"],
} as const satisfies Record<string, AppRole[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: AppRole | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return (PERMISSIONS[permission] as readonly AppRole[]).includes(role);
}
