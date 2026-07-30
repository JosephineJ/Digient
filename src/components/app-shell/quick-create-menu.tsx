"use client";

import Link from "next/link";
import { Plus, UserPlus, Megaphone, PenSquare, Newspaper, Share2, Clapperboard, Upload, CalendarPlus } from "lucide-react";
import type { AppRole } from "@/lib/constants/roles";
import { can } from "@/lib/constants/roles";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export function QuickCreateMenu({ role }: { role: AppRole }) {
  if (!can(role, "generate_content")) return null;

  const items = [
    { href: "/leads?create=1", label: "Lead", icon: UserPlus },
    { href: "/campaigns?create=1", label: "Campaign", icon: Megaphone },
    { href: "/content-studio?create=1", label: "Content item", icon: PenSquare },
    { href: "/blog-studio?create=1", label: "Blog brief", icon: Newspaper },
    { href: "/social-studio?create=1", label: "Social post", icon: Share2 },
    { href: "/video-studio?create=1", label: "Video project", icon: Clapperboard },
    { href: "/calendar?create=1", label: "Calendar item", icon: CalendarPlus },
    { href: "/assets?upload=1", label: "Asset upload", icon: Upload },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm">
          <Plus className="h-3.5 w-3.5" /> Quick create
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>Create new</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {items.map((item) => (
          <DropdownMenuItem key={item.href} asChild>
            <Link href={item.href} className="flex items-center gap-2">
              <item.icon className="h-3.5 w-3.5" /> {item.label}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
