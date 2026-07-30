"use client";

import { useTransition } from "react";
import { adminUpdateUserRole, adminSetUserActive } from "@/app/actions/settings";
import { ROLE_LABELS, type AppRole } from "@/lib/constants/roles";
import type { UserProfileRow } from "@/lib/types/database";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

const ROLES: AppRole[] = ["admin", "marketing_manager", "marketing_executive", "viewer"];

export function UserRow({ user, isSelf }: { user: UserProfileRow; isSelf: boolean }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-3 rounded-md border border-border px-3 py-2 text-sm">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{user.full_name || user.email}{isSelf && <span className="ml-1 text-xs text-muted-foreground">(you)</span>}</p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
      <Select value={user.role} disabled={pending || isSelf} onValueChange={(v) => startTransition(async () => { await adminUpdateUserRole(user.id, v as AppRole); })}>
        <SelectTrigger className="h-8 w-44 text-xs"><SelectValue /></SelectTrigger>
        <SelectContent>{ROLES.map((r) => <SelectItem key={r} value={r} className="text-xs">{ROLE_LABELS[r]}</SelectItem>)}</SelectContent>
      </Select>
      <div className="flex items-center gap-1.5 text-xs">
        <Switch checked={user.is_active} disabled={pending || isSelf} onCheckedChange={(v) => startTransition(async () => { await adminSetUserActive(user.id, v); })} />
        Active
      </div>
    </div>
  );
}
