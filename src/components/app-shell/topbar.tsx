import { BrandSelector } from "@/components/app-shell/brand-selector";
import { GlobalSearch } from "@/components/app-shell/global-search";
import { NotificationsMenu } from "@/components/app-shell/notifications-menu";
import { QuickCreateMenu } from "@/components/app-shell/quick-create-menu";
import { ProfileMenu } from "@/components/app-shell/profile-menu";
import { MobileNav } from "@/components/app-shell/mobile-nav";
import type { BrandRow, NotificationRow } from "@/lib/types/database";
import type { CurrentUser } from "@/lib/auth/session";

export function Topbar({
  user,
  brands,
  selectedBrand,
  notifications,
}: {
  user: CurrentUser;
  brands: BrandRow[];
  selectedBrand: string;
  notifications: NotificationRow[];
}) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-card px-4">
      <MobileNav role={user.profile.role} />
      <BrandSelector brands={brands} selected={selectedBrand} />
      <GlobalSearch />
      <div className="ml-auto flex items-center gap-2">
        <QuickCreateMenu role={user.profile.role} />
        <NotificationsMenu notifications={notifications} userId={user.id} />
        <ProfileMenu
          name={user.profile.full_name || user.email}
          email={user.email}
          role={user.profile.role}
          avatarUrl={user.profile.avatar_url}
        />
      </div>
    </header>
  );
}
