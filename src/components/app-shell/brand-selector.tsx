"use client";

import { useTransition } from "react";
import { Check, ChevronDown, Building2 } from "lucide-react";
import { setSelectedBrand } from "@/app/actions/preferences";
import { ALL_BRANDS } from "@/lib/brand-shared";
import type { BrandRow } from "@/lib/types/database";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export function BrandSelector({ brands, selected }: { brands: BrandRow[]; selected: string }) {
  const [pending, startTransition] = useTransition();
  const current = brands.find((b) => b.id === selected);

  function select(value: string) {
    startTransition(() => {
      setSelectedBrand(value);
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="secondary" size="sm" disabled={pending} className="min-w-[9rem] justify-between">
          <span className="flex items-center gap-2 truncate">
            {current ? (
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: current.accent_color }} />
            ) : (
              <Building2 className="h-3.5 w-3.5" />
            )}
            <span className="truncate">{current ? current.short_name || current.name : "All Brands"}</span>
          </span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel>Switch brand</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => select(ALL_BRANDS)} className="justify-between">
          All Brands
          {selected === ALL_BRANDS && <Check className="h-3.5 w-3.5" />}
        </DropdownMenuItem>
        {brands.map((brand) => (
          <DropdownMenuItem key={brand.id} onSelect={() => select(brand.id)} className="justify-between">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ background: brand.accent_color }} />
              {brand.name}
            </span>
            {selected === brand.id && <Check className="h-3.5 w-3.5" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
