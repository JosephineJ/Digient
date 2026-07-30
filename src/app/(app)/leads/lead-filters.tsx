"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Search, X, Download } from "lucide-react";
import { LEAD_STATUSES, LEAD_STATUS_LABELS, LEAD_PRIORITIES } from "@/lib/constants/leads";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface FilterOptions {
  countries: string[];
  sources: string[];
  campaigns: { id: string; name: string }[];
  owners: { id: string; full_name: string | null; email: string }[];
}

export function LeadFilters({ options }: { options: FilterOptions }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("q") ?? "");
  const [, startTransition] = useTransition();

  useEffect(() => {
    const handle = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (search) params.set("q", search);
      else params.delete("q");
      params.set("page", "0");
      startTransition(() => router.push(`${pathname}?${params.toString()}`));
    }, 350);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  function setFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "all") params.set(key, value);
    else params.delete(key);
    params.set("page", "0");
    router.push(`${pathname}?${params.toString()}`);
  }

  function clearAll() {
    router.push(pathname);
    setSearch("");
  }

  const hasFilters = ["status", "country", "source", "campaign", "priority", "q"].some((k) => searchParams.get(k));

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative w-56">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, company, email" className="h-8 pl-8 text-xs" />
      </div>

      <FilterSelect placeholder="Status" value={searchParams.get("status") ?? "all"} onChange={(v) => setFilter("status", v)}>
        {LEAD_STATUSES.map((s) => (
          <SelectItem key={s} value={s} className="text-xs">{LEAD_STATUS_LABELS[s]}</SelectItem>
        ))}
      </FilterSelect>

      <FilterSelect placeholder="Country" value={searchParams.get("country") ?? "all"} onChange={(v) => setFilter("country", v)}>
        {options.countries.map((c) => (
          <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>
        ))}
      </FilterSelect>

      <FilterSelect placeholder="Source" value={searchParams.get("source") ?? "all"} onChange={(v) => setFilter("source", v)}>
        {options.sources.map((s) => (
          <SelectItem key={s} value={s} className="text-xs">{s}</SelectItem>
        ))}
      </FilterSelect>

      <FilterSelect placeholder="Campaign" value={searchParams.get("campaign") ?? "all"} onChange={(v) => setFilter("campaign", v)}>
        {options.campaigns.map((c) => (
          <SelectItem key={c.id} value={c.id} className="text-xs">{c.name}</SelectItem>
        ))}
      </FilterSelect>

      <FilterSelect placeholder="Priority" value={searchParams.get("priority") ?? "all"} onChange={(v) => setFilter("priority", v)}>
        {LEAD_PRIORITIES.map((p) => (
          <SelectItem key={p} value={p} className="text-xs capitalize">{p}</SelectItem>
        ))}
      </FilterSelect>

      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={clearAll} className="h-8 text-xs">
          <X className="h-3 w-3" /> Clear
        </Button>
      )}

      <Button variant="secondary" size="sm" className="ml-auto h-8 text-xs" asChild>
        <a href={`/api/leads/export?${searchParams.toString()}`}>
          <Download className="h-3 w-3" /> Export CSV
        </a>
      </Button>
    </div>
  );
}

function FilterSelect({
  placeholder, value, onChange, children,
}: { placeholder: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-8 w-32 text-xs">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all" className="text-xs">All {placeholder.toLowerCase()}</SelectItem>
        {children}
      </SelectContent>
    </Select>
  );
}
