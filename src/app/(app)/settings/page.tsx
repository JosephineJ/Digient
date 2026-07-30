import { requireUser } from "@/lib/auth/session";
import { can, ROLE_LABELS } from "@/lib/constants/roles";
import { listBrands } from "@/lib/data/brands";
import { createClient } from "@/lib/supabase/server";
import { LEAD_STATUS_LABELS, LEAD_STATUSES } from "@/lib/constants/leads";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProfileForm } from "@/app/(app)/settings/profile-form";
import { UserRow } from "@/app/(app)/settings/user-row";
import { AddBrandDialog } from "@/app/(app)/settings/add-brand-dialog";
import { DemoDataPanel } from "@/app/(app)/settings/demo-data-panel";

export default async function SettingsPage() {
  const user = await requireUser();
  const isAdmin = can(user.profile.role, "manage_users");
  const brands = await listBrands();

  const supabase = await createClient();
  const { data: users } = isAdmin ? await supabase.from("user_profiles").select("*").order("created_at") : { data: [] };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your profile, users, brands and platform-level configuration.</p>
      </div>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          {isAdmin && <TabsTrigger value="users">Users</TabsTrigger>}
          {isAdmin && <TabsTrigger value="brands">Brands</TabsTrigger>}
          <TabsTrigger value="lead-statuses">Lead statuses</TabsTrigger>
          {isAdmin && <TabsTrigger value="demo-data">Demo data</TabsTrigger>}
        </TabsList>

        <TabsContent value="profile">
          <Card className="max-w-md">
            <CardHeader><CardTitle>Your profile</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="text-xs text-muted-foreground">
                {user.email} · <Badge variant="accent">{ROLE_LABELS[user.profile.role]}</Badge>
              </div>
              <ProfileForm fullName={user.profile.full_name ?? ""} jobTitle={user.profile.job_title} />
            </CardContent>
          </Card>
        </TabsContent>

        {isAdmin && (
          <TabsContent value="users">
            <Card>
              <CardHeader><CardTitle>Users</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {(users ?? []).map((u) => <UserRow key={u.id} user={u} isSelf={u.id === user.id} />)}
                <p className="pt-1 text-[11px] text-muted-foreground">
                  New sign-ups always start as Viewer for security — promote them here. Removing access is done by setting a user Inactive.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {isAdmin && (
          <TabsContent value="brands">
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle>Brands</CardTitle>
                <AddBrandDialog />
              </CardHeader>
              <CardContent className="space-y-2">
                {brands.map((b) => (
                  <div key={b.id} className="flex items-center gap-3 rounded-md border border-border px-3 py-2 text-sm">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: b.accent_color }} />
                    <span className="flex-1 font-medium">{b.name}</span>
                    <span className="text-xs text-muted-foreground">{b.website}</span>
                    <Badge variant={b.is_active ? "success" : "neutral"}>{b.is_active ? "Active" : "Inactive"}</Badge>
                  </div>
                ))}
                <p className="pt-1 text-[11px] text-muted-foreground">
                  Brands are stored as database rows, not hardcoded — adding one here makes it available everywhere immediately.
                  Configure its AI profile from Brand Repository.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        <TabsContent value="lead-statuses">
          <Card>
            <CardHeader><CardTitle>Lead statuses</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {LEAD_STATUSES.map((s) => <Badge key={s} variant="outline">{LEAD_STATUS_LABELS[s]}</Badge>)}
              <p className="mt-2 w-full text-[11px] text-muted-foreground">
                The status set is fixed at the database level (an enum) for data integrity. Extending it requires a migration — see docs/SCHEMA.md.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {isAdmin && (
          <TabsContent value="demo-data">
            <Card className="max-w-lg">
              <CardHeader><CardTitle>Demonstration data</CardTitle></CardHeader>
              <CardContent><DemoDataPanel /></CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
