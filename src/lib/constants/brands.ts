/**
 * Brands are stored as rows in the `brands` table (see supabase/migrations).
 * This file only holds the seed definitions used by supabase/seed.sql and by
 * client-side fallbacks (e.g. brand accent colour) before the DB has loaded.
 * New brands are added by inserting a row — never by editing this file or
 * branching application code on brand slug.
 */
export type BrandSlug = "digient" | "optikpi" | "bookzzy" | "craft32-dental";

export interface BrandSeed {
  slug: BrandSlug;
  name: string;
  shortName: string;
  accentColor: string;
  website: string;
  description: string;
}

export const SEED_BRANDS: BrandSeed[] = [
  {
    slug: "digient",
    name: "Digient",
    shortName: "Digient",
    accentColor: "var(--color-brand-digient)",
    website: "https://digient.in",
    description: "B2B iGaming technology and platform provider.",
  },
  {
    slug: "optikpi",
    name: "OptiKPI",
    shortName: "OptiKPI",
    accentColor: "var(--color-brand-optikpi)",
    website: "https://optikpi.com",
    description: "iGaming CRM, CDP, automation, analytics and player engagement platform.",
  },
  {
    slug: "bookzzy",
    name: "Bookzzy",
    shortName: "Bookzzy",
    accentColor: "var(--color-brand-bookzzy)",
    website: "https://bookzzy.com",
    description: "AI-powered lead generation and website conversion platform.",
  },
  {
    slug: "craft32-dental",
    name: "Craft32 Dental",
    shortName: "Craft32",
    accentColor: "var(--color-brand-craft32)",
    website: "https://craft32dental.com",
    description: "Specialist dental clinic offering orthodontics, implants and smile design.",
  },
];

export const ALL_BRANDS_OPTION = { id: "all", slug: "all" as const, name: "All Brands" };
