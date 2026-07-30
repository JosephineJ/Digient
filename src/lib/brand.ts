import "server-only";
import { cookies } from "next/headers";

export { BRAND_COOKIE, ALL_BRANDS, brandFilterFromId } from "@/lib/brand-shared";
import { BRAND_COOKIE, ALL_BRANDS } from "@/lib/brand-shared";

/** Reads the globally-selected brand (or "all") from the cookie set by the top-nav brand selector. */
export async function getSelectedBrandSlug(): Promise<string> {
  const store = await cookies();
  return store.get(BRAND_COOKIE)?.value || ALL_BRANDS;
}
