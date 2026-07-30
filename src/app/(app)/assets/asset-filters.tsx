"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const TYPES = ["image", "video", "document", "presentation", "spreadsheet", "other"];

export function AssetFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function set(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "all") params.set(key, value);
    else params.delete(key);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative w-56">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input defaultValue={searchParams.get("q") ?? ""} onChange={(e) => set("q", e.target.value)} placeholder="Search assets" className="h-8 pl-8 text-xs" />
      </div>
      <Select defaultValue={searchParams.get("type") ?? "all"} onValueChange={(v) => set("type", v)}>
        <SelectTrigger className="h-8 w-36 text-xs"><SelectValue placeholder="File type" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all" className="text-xs">All types</SelectItem>
          {TYPES.map((t) => <SelectItem key={t} value={t} className="text-xs capitalize">{t}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
