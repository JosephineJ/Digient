import { requireUser } from "@/lib/auth/session";
import { listBrands } from "@/lib/data/brands";
import { getSelectedBrandSlug } from "@/lib/brand";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/app-shell/sidebar";
import { Topbar } from "@/components/app-shell/topbar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const supabase = await createClient();

  const [brands, selectedBrand, notificationsResult] = await Promise.all([
    listBrands(),
    getSelectedBrandSlug(),
    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(15),
  ]);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar role={user.profile.role} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar user={user} brands={brands} selectedBrand={selectedBrand} notifications={notificationsResult.data ?? []} />
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1600px] px-4 py-5 md:px-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
