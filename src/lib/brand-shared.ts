/**
 * Pure constants/helpers with no "server-only" dependency, so they can be
 * imported from Client Components (e.g. the brand selector) as well as
 * server code. Anything touching cookies()/next/headers lives in brand.ts instead.
 */
export const BRAND_COOKIE = "mcc_brand";
export const ALL_BRANDS = "all";

/** Converts the selected brand into a brand_id filter array for the RPCs, or null for "all brands". */
export function brandFilterFromId(brandId: string | null): string[] | null {
  if (!brandId || brandId === ALL_BRANDS) return null;
  return [brandId];
}
