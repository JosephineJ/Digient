"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { BRAND_COOKIE } from "@/lib/brand";

export async function setSelectedBrand(brandSlugOrId: string) {
  const store = await cookies();
  store.set(BRAND_COOKIE, brandSlugOrId, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  revalidatePath("/", "layout");
}
