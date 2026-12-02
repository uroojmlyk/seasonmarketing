// FILE PATH: lib/constants/search.ts
/**
 * Search filters.
 * Ye file dropdowns.ts ke CURRENT exports se data leti hai (single source).
 * Purane exports (CITY_GROUPS, CATEGORY_GROUPS, AREA_UNITS, BEDROOM_OPTIONS,
 * BATHROOM_OPTIONS, LISTED_WITHIN) waise hi rehte hain taake HeroSearch na toote.
 */

import {
  CITIES,
  PROVINCES,
  PROPERTY_CATEGORIES,
  AREA_UNITS as AREA_UNITS_RAW,
  BED_OPTIONS,
  BATH_OPTIONS,
  getTypesByCategory,
} from "@/lib/constants/dropdowns";

export type Intent = "buy" | "rent" | "project";

/* ============================================
   CITY GROUPS (optgroup format)
   ============================================ */

export const CITY_GROUPS = PROVINCES.map((province) => ({
  province: province.label,
  cities: CITIES.filter((c) => c.province === province.value).map((c) => ({
    value: c.value,
    label: c.label,
  })),
})).filter((g) => g.cities.length > 0);

/* ============================================
   CATEGORY GROUPS
   Value format: "homes:house", "plots:residential_plot", ...
   ============================================ */

const CATEGORY_LABELS: Record<string, string> = {
  homes: "Residential",
  plots: "Plots",
  commercial: "Commercial",
};

export const CATEGORY_GROUPS = PROPERTY_CATEGORIES.map((cat) => ({
  label: CATEGORY_LABELS[cat.value] ?? cat.label,
  options: getTypesByCategory(cat.value).map((t) => ({
    value: `${cat.value}:${t.value}`,
    label: t.label,
  })),
}));

/* ============================================
   BEDROOM / BATHROOM (strings, jaise HeroSearch expect karta hai)
   ============================================ */

export const BEDROOM_OPTIONS: string[] = BED_OPTIONS.map((n) => String(n));
export const BATHROOM_OPTIONS: string[] = BATH_OPTIONS.map((n) => String(n));

/* ============================================
   AREA UNITS (lowercase values: "Sq. Ft." -> "sqft")
   ============================================ */

export const AREA_UNITS = AREA_UNITS_RAW.map((u) => ({
  value: u.value.toLowerCase().replace(/[.\s]+/g, ""),
  label: u.label,
}));

/* ============================================
   LISTED WITHIN
   ============================================ */

export const LISTED_WITHIN: { value: string; label: string }[] = [
  { value: "1", label: "Last 24 hours" },
  { value: "3", label: "Last 3 days" },
  { value: "7", label: "Last 7 days" },
  { value: "14", label: "Last 14 days" },
  { value: "30", label: "Last 30 days" },
];