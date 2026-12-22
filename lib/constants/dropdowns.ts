// FILE PATH: lib/constants/dropdowns.ts   (REPLACE)
/**
 * Single source of truth for all form dropdowns.
 * Batch 8B (forms) + Batch 8C (detail/filters) isi pe depend karte hain.
 *
 * ⚠️ Values DB/model se exact match honi chahiye:
 * - area units: "Marla", "Sq. Ft." (dot ke saath)
 * - types: lowercase ("house", "flat", "plot")
 * - categories: lowercase keys ("homes", "plots", "commercial")
 */

import type { PropertyCategory } from "@/lib/validations/property.schema";
import { SECTORS, TYPES_BY_SECTOR } from "@/lib/constants/listing-options";

// ---------------------------------------------------------------------------
// Provinces
// ---------------------------------------------------------------------------
export const PROVINCES = [
  { value: "punjab", label: "Punjab" },
  { value: "sindh", label: "Sindh" },
  { value: "khyber_pakhtunkhwa", label: "Khyber Pakhtunkhwa" },
  { value: "balochistan", label: "Balochistan" },
  { value: "islamabad_capital_territory", label: "Islamabad Capital Territory" },
  { value: "gilgit_baltistan", label: "Gilgit-Baltistan" },
  { value: "azad_kashmir", label: "Azad Kashmir" },
] as const;

// ---------------------------------------------------------------------------
// Cities (17 — major cities, province-tagged)
// ---------------------------------------------------------------------------
export const CITIES = [
  // Punjab
  { value: "lahore", label: "Lahore", province: "punjab" },
  { value: "rawalpindi", label: "Rawalpindi", province: "punjab" },
  { value: "faisalabad", label: "Faisalabad", province: "punjab" },
  { value: "multan", label: "Multan", province: "punjab" },
  { value: "gujranwala", label: "Gujranwala", province: "punjab" },
  { value: "sialkot", label: "Sialkot", province: "punjab" },
  { value: "bahawalpur", label: "Bahawalpur", province: "punjab" },
  // Sindh
  { value: "karachi", label: "Karachi", province: "sindh" },
  { value: "hyderabad", label: "Hyderabad", province: "sindh" },
  { value: "sukkur", label: "Sukkur", province: "sindh" },
  // KPK
  { value: "peshawar", label: "Peshawar", province: "khyber_pakhtunkhwa" },
  { value: "abbottabad", label: "Abbottabad", province: "khyber_pakhtunkhwa" },
  { value: "mardan", label: "Mardan", province: "khyber_pakhtunkhwa" },
  // Balochistan
  { value: "quetta", label: "Quetta", province: "balochistan" },
  { value: "gwadar", label: "Gwadar", province: "balochistan" },
  // ICT + others
  { value: "islamabad", label: "Islamabad", province: "islamabad_capital_territory" },
  { value: "murree", label: "Murree", province: "punjab" },
] as const;

// ---------------------------------------------------------------------------
// Property categories (match: PROPERTY_CATEGORIES in property.schema.ts)
// ---------------------------------------------------------------------------
export const PROPERTY_CATEGORIES = [
  { value: "homes" as PropertyCategory, label: "Homes" },
  { value: "plots" as PropertyCategory, label: "Plots" },
  { value: "commercial" as PropertyCategory, label: "Commercial" },
] as const;

// ---------------------------------------------------------------------------
// Types per category (lowercase values — DB se match)
// ---------------------------------------------------------------------------
const TYPES_BY_CATEGORY: Record<PropertyCategory, { value: string; label: string }[]> = {
  homes: [
    { value: "house", label: "House" },
    { value: "flat", label: "Flat / Apartment" },
    { value: "upper_portion", label: "Upper Portion" },
    { value: "lower_portion", label: "Lower Portion" },
    { value: "farm_house", label: "Farm House" },
    { value: "penthouse", label: "Penthouse" },
    { value: "room", label: "Room" },
  ],
  plots: [
    { value: "residential_plot", label: "Residential Plot" },
    { value: "commercial_plot", label: "Commercial Plot" },
    { value: "agricultural_land", label: "Agricultural Land" },
    { value: "plot_file", label: "Plot File" },
    { value: "plot_form", label: "Plot Form" },
  ],
  commercial: [
    { value: "office", label: "Office" },
    { value: "shop", label: "Shop" },
    { value: "warehouse", label: "Warehouse" },
    { value: "factory", label: "Factory" },
    { value: "building", label: "Building" },
  ],
};

export function getTypesByCategory(category: string): { value: string; label: string }[] {
  return TYPES_BY_CATEGORY[category as PropertyCategory] ?? [];
}

export function getTypeLabel(category: string, type: string): string {
  const list = getTypesByCategory(category);
  // Naye types (Agricultural, Industrial waghera) listing-options.ts me hain
  const key = (type ?? "").replace(/-/g, "_");
  const extra = SECTORS.flatMap((x) => TYPES_BY_SECTOR[x]).find((t) => t.value === key);
  return list.find((t) => t.value === type)?.label ?? extra?.label ?? type;
}

// ---------------------------------------------------------------------------
// Purpose
// ---------------------------------------------------------------------------
export const PURPOSES = [
  { value: "For Sale", label: "For Sale" },
  { value: "For Rent", label: "For Rent" },
] as const;

// ---------------------------------------------------------------------------
// Area units (⚠️ exact DB values — "Sq. Ft." with dots)
// ---------------------------------------------------------------------------
export const AREA_UNITS = [
  { value: "Marla", label: "Marla" },
  { value: "Kanal", label: "Kanal" },
  { value: "Sq. Ft.", label: "Sq. Ft." },
  { value: "Sq. Yd.", label: "Sq. Yd." },
  { value: "Acre", label: "Acre" },
] as const;

// ---------------------------------------------------------------------------
// Furnishing
// ---------------------------------------------------------------------------
export const FURNISHING_OPTIONS = [
  { value: "unfurnished", label: "Unfurnished" },
  { value: "semi_furnished", label: "Semi Furnished" },
  { value: "furnished", label: "Furnished" },
] as const;

// ---------------------------------------------------------------------------
// Possession
// ---------------------------------------------------------------------------
export const POSSESSION_OPTIONS = [
  { value: "ready", label: "Ready for Possession" },
  { value: "under_construction", label: "Under Construction" },
  { value: "newly_built", label: "Newly Built" },
  { value: "old", label: "Old / Used" },
] as const;

// ---------------------------------------------------------------------------
// Amenities
// ---------------------------------------------------------------------------
export const AMENITIES = [
  "Electricity Backup",
  "Water Supply",
  "Sui Gas",
  "Internet",
  "Security",
  "Parking Spaces",
  "Lawn / Garden",
  "Swimming Pool",
  "Gym",
  "Lift / Elevator",
  "Servant Quarters",
  "Study Room",
  "Drawing Room",
  "Dining Room",
  "Prayer Area",
  "Corner Plot",
  "Facing Park",
  "Main Boulevard",
] as const;

// ---------------------------------------------------------------------------
// Beds / Baths (filter options)
// ---------------------------------------------------------------------------
export const BED_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8] as const;
export const BATH_OPTIONS = [1, 2, 3, 4, 5, 6] as const;

// ---------------------------------------------------------------------------
// Project status (ProjectForm ke liye)
// ---------------------------------------------------------------------------
export const PROJECT_STATUS_OPTIONS = [
  { value: "pre_launch", label: "Pre-Launch" },
  { value: "under_construction", label: "Under Construction" },
  { value: "ready", label: "Ready" },
  { value: "completed", label: "Completed" },
] as const;

// ---------------------------------------------------------------------------
// Verification document types (VerificationUpload ke saath match)
// ---------------------------------------------------------------------------
export const VERIFICATION_DOC_TYPES = [
  { value: "cnic_front", label: "CNIC (Front)" },
  { value: "cnic_back", label: "CNIC (Back)" },
  { value: "ownership_proof", label: "Ownership Proof" },
  { value: "allotment_letter", label: "Allotment Letter" },
  { value: "authority_letter", label: "Authority Letter" },
  { value: "agency_license", label: "Agency License" },
  { value: "company_registration", label: "Company Registration" },
  { value: "ntn_certificate", label: "NTN Certificate" },
] as const;