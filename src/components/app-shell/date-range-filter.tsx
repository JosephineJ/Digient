"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { CalendarRange } from "lucide-react";
import { DATE_PRESETS, DATE_PRESET_LABELS, type DatePreset } from "@/lib/constants/leads";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function DateRangeFilter({ current }: { current: DatePreset }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function setPreset(preset: DatePreset) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("range", preset);
    if (preset !== "custom") {
      params.delete("from");
      params.delete("to");
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  function setCustom(key: "from" | "to", value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("range", "custom");
    params.set(key, value);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="sm">
          <CalendarRange className="h-3.5 w-3.5" />
          {DATE_PRESET_LABELS[current]}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>Date range</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {DATE_PRESETS.filter((p) => p !== "custom").map((preset) => (
          <DropdownMenuItem key={preset} onSelect={() => setPreset(preset)}>
            {DATE_PRESET_LABELS[preset]}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <div className="space-y-2 px-2 py-1.5">
          <Label>Custom range</Label>
          <div className="flex items-center gap-2">
            <Input type="date" defaultValue={searchParams.get("from") ?? ""} onChange={(e) => setCustom("from", e.target.value)} className="h-8 text-xs" />
            <span className="text-xs text-muted-foreground">to</span>
            <Input type="date" defaultValue={searchParams.get("to") ?? ""} onChange={(e) => setCustom("to", e.target.value)} className="h-8 text-xs" />
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
