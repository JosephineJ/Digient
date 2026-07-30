import { DATE_PRESETS, type DatePreset } from "@/lib/constants/leads";
import { resolveDateRange, previousPeriod, toISODate, type DateRange } from "@/lib/date-range";

export interface ResolvedFilters {
  preset: DatePreset;
  range: DateRange;
  comparisonRange: DateRange;
}

export function resolveFilters(searchParams: Record<string, string | string[] | undefined>): ResolvedFilters {
  const rawPreset = typeof searchParams.range === "string" ? searchParams.range : "last_30_days";
  const preset: DatePreset = (DATE_PRESETS as readonly string[]).includes(rawPreset) ? (rawPreset as DatePreset) : "last_30_days";

  let custom: DateRange | undefined;
  if (preset === "custom" && typeof searchParams.from === "string" && typeof searchParams.to === "string") {
    custom = { from: new Date(searchParams.from), to: new Date(`${searchParams.to}T23:59:59`) };
  }

  const range = resolveDateRange(preset, custom);
  return { preset, range, comparisonRange: previousPeriod(range) };
}

export function isoRange(range: DateRange) {
  return { from: toISODate(range.from), to: toISODate(range.to) };
}
