"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { NAV_ITEMS } from "@/lib/constants/nav";
import { can, type AppRole } from "@/lib/constants/roles";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function Sidebar({ role }: { role: AppRole }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("mcc_sidebar_collapsed");
    // Reading a one-time preference from localStorage on mount; SSR can't know
    // this value, so it can only be applied after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (stored) setCollapsed(stored === "1");
  }, []);

  function toggle() {
    setCollapsed((prev) => {
      window.localStorage.setItem("mcc_sidebar_collapsed", prev ? "0" : "1");
      return !prev;
    });
  }

  const items = NAV_ITEMS.filter((item) => !item.permission || can(role, item.permission));

  return (
    <aside
      className={cn(
        "hidden shrink-0 flex-col border-r border-white/5 bg-nav-bg transition-[width] duration-200 md:flex",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className={cn("flex h-14 items-center gap-2 px-4", collapsed && "justify-center px-0")}>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
          MC
        </div>
        {!collapsed && <span className="text-sm font-semibold text-nav-foreground">Command Centre</span>}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-2">
        <ul className="space-y-0.5">
          {items.map((item) => {
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const link = (
              <Link
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-nav-active text-nav-foreground" : "text-nav-muted hover:bg-nav-active/60 hover:text-nav-foreground",
                  collapsed && "justify-center px-0"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );

            return (
              <li key={item.href}>
                {collapsed ? (
                  <Tooltip>
                    <TooltipTrigger asChild>{link}</TooltipTrigger>
                    <TooltipContent side="right">{item.label}</TooltipContent>
                  </Tooltip>
                ) : (
                  link
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <button
        onClick={toggle}
        className="flex h-11 items-center justify-center gap-2 border-t border-white/5 text-xs font-medium text-nav-muted hover:text-nav-foreground"
      >
        {collapsed ? <ChevronsRight className="h-4 w-4" /> : (
          <>
            <ChevronsLeft className="h-4 w-4" /> Collapse
          </>
        )}
      </button>
    </aside>
  );
}
