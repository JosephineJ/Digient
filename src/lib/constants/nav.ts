import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard, Users, LineChart, PenSquare, Newspaper, Share2, Clapperboard,
  Megaphone, FolderKanban, Image as ImageIcon, CalendarDays, FileBarChart, BrainCog,
  Plug, Settings,
} from "lucide-react";
import type { Permission } from "@/lib/constants/roles";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  permission?: Permission;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Command Centre", icon: LayoutDashboard },
  { href: "/leads", label: "Lead Intelligence", icon: Users },
  { href: "/analytics", label: "Website Analytics", icon: LineChart },
  { href: "/content-studio", label: "Content Studio", icon: PenSquare },
  { href: "/blog-studio", label: "Blog Studio", icon: Newspaper },
  { href: "/social-studio", label: "Social Media Studio", icon: Share2 },
  { href: "/video-studio", label: "Video Studio", icon: Clapperboard },
  { href: "/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/brand-repository", label: "Brand Repository", icon: FolderKanban },
  { href: "/assets", label: "Asset Library", icon: ImageIcon },
  { href: "/calendar", label: "Content Calendar", icon: CalendarDays },
  { href: "/reports", label: "Reports", icon: FileBarChart },
  { href: "/knowledge-base", label: "AI Knowledge Base", icon: BrainCog },
  { href: "/integrations", label: "Integrations", icon: Plug, permission: "manage_integrations" },
  { href: "/settings", label: "Settings", icon: Settings },
];
