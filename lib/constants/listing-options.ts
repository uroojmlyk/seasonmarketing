// FILE PATH: lib/constants/listing-options.ts   (NEW)
//
// Listing form ke options ka EK source (form, server aur detail page sab yahin se lete hain).
// Upar 4 qismein: Residential, Commercial, Agricultural, Industrial (database me "sector").
//
// Website ke search, map aur filters purani "category" (homes / plots / commercial) par chalte hain.
// Is liye har type ke saath uski purani category bhi likhi hai aur dono save hoti hain: kuch nahi tootta.

export const SECTORS = ["residential", "commercial", "agricultural", "industrial"] as const;
export type Sector = (typeof SECTORS)[number];
type SiteCategory = "homes" | "plots" | "commercial";

export const SECTOR_LABEL: Record<Sector, string> = {
  residential: "Residential",
  commercial: "Commercial",
  agricultural: "Agricultural",
  industrial: "Industrial",
};

export interface ListingType {
  value: string;
  label: string;
  /** Website ke search ke liye category */
  category: SiteCategory;
}

export const TYPES_BY_SECTOR: Record<Sector, ListingType[]> = {
  residential: [
    { value: "house", label: "House", category: "homes" },
    { value: "flat", label: "Flat / Apartment", category: "homes" },
    { value: "upper_portion", label: "Upper portion", category: "homes" },
    { value: "lower_portion", label: "Lower portion", category: "homes" },
    { value: "duplex", label: "Duplex / Villa", category: "homes" },
    { value: "penthouse", label: "Penthouse", category: "homes" },
    { value: "studio", label: "Studio", category: "homes" },
    { value: "room", label: "Room", category: "homes" },
    { value: "farm_house", label: "Farm house", category: "homes" },
    { value: "residential_plot", label: "Residential plot", category: "plots" },
    { value: "plot_file", label: "Plot file", category: "plots" },
    { value: "plot_form", label: "Plot form", category: "plots" },
  ],
  commercial: [
    { value: "shop", label: "Shop", category: "commercial" },
    { value: "office", label: "Office", category: "commercial" },
    { value: "showroom", label: "Showroom", category: "commercial" },
    { value: "building", label: "Plaza / Building", category: "commercial" },
    { value: "hotel", label: "Hotel / Guest house", category: "commercial" },
    { value: "restaurant", label: "Restaurant / Cafe", category: "commercial" },
    { value: "hall", label: "Marriage hall", category: "commercial" },
    { value: "commercial_plot", label: "Commercial plot", category: "plots" },
  ],
  agricultural: [
    { value: "agricultural_land", label: "Agricultural land", category: "plots" },
    { value: "orchard", label: "Orchard / Garden", category: "plots" },
    { value: "dairy_farm", label: "Dairy farm", category: "plots" },
    { value: "poultry_farm", label: "Poultry farm", category: "plots" },
    { value: "fish_farm", label: "Fish farm", category: "plots" },
    { value: "barren_land", label: "Barren land", category: "plots" },
  ],
  industrial: [
    { value: "factory", label: "Factory", category: "commercial" },
    { value: "warehouse", label: "Warehouse / Godown", category: "commercial" },
    { value: "industrial_shed", label: "Industrial shed", category: "commercial" },
    { value: "cold_storage", label: "Cold storage", category: "commercial" },
    { value: "mill", label: "Mill", category: "commercial" },
    { value: "workshop", label: "Workshop", category: "commercial" },
    { value: "industrial_plot", label: "Industrial plot", category: "plots" },
  ],
};

export const typeInfo = (sector: Sector, type: string): ListingType | undefined => TYPES_BY_SECTOR[sector].find((t) => t.value === type);

/** Purani listing (jis me sector save nahi) kis qism ki hai */
export function sectorOf(type?: string): Sector {
  const t = (type ?? "").replace(/-/g, "_");
  return SECTORS.find((s) => TYPES_BY_SECTOR[s].some((x) => x.value === t)) ?? "residential";
}

/* ---------------- property condition ---------------- */

interface Option {
  value: string;
  label: string;
  text: string;
}

const BUILDING_CONDITIONS: Option[] = [
  { value: "brand_new", label: "Brand new", text: "Never used" },
  { value: "excellent", label: "Excellent", text: "Looks like new" },
  { value: "good", label: "Good", text: "Clean and ready to use" },
  { value: "average", label: "Average", text: "Needs paint or small work" },
  { value: "needs_repair", label: "Needs repair", text: "Needs major work" },
  { value: "grey_structure", label: "Grey structure", text: "Walls and roof only" },
  { value: "under_construction", label: "Under construction", text: "Still being built" },
];

const PLOT_CONDITIONS: Option[] = [
  { value: "ready_to_build", label: "Ready to build", text: "Level ground" },
  { value: "boundary_wall", label: "Boundary wall made", text: "Plot is closed on all sides" },
  { value: "needs_levelling", label: "Needs filling", text: "Low or uneven ground" },
  { value: "under_development", label: "Under development", text: "Roads and services not ready" },
];

const LAND_CONDITIONS: Option[] = [
  { value: "under_cultivation", label: "Being farmed now", text: "Crop or trees on it" },
  { value: "ready_to_farm", label: "Ready to farm", text: "Level, with water" },
  { value: "needs_levelling", label: "Needs levelling", text: "Uneven ground" },
  { value: "barren", label: "Barren", text: "Not farmed" },
];

export const ALL_CONDITIONS = [...BUILDING_CONDITIONS, ...PLOT_CONDITIONS, ...LAND_CONDITIONS];
export const CONDITION_VALUES = Array.from(new Set(ALL_CONDITIONS.map((c) => c.value)));
export const conditionLabel = (v?: string) => ALL_CONDITIONS.find((c) => c.value === v)?.label ?? "";

export function conditionsFor(sector: Sector, category: string): Option[] {
  if (sector === "agricultural") return LAND_CONDITIONS;
  return category === "plots" ? PLOT_CONDITIONS : BUILDING_CONDITIONS;
}

/** Search ke "Construction status" filter ke liye: newly_built / old / under_construction */
export function matchesPossession(p: { possessionStatus?: string; possession?: string; propertyCondition?: string }, wanted: string): boolean {
  const norm = (s?: string) => (s ?? "").toLowerCase().replace(/[^a-z]/g, "");
  const w = norm(wanted);
  if (norm(p.possessionStatus ?? p.possession) === w) return true;
  const c = p.propertyCondition;
  if (!c) return false;
  if (w === "newlybuilt") return c === "brand_new";
  if (w === "old") return ["excellent", "good", "average", "needs_repair"].includes(c);
  if (w === "underconstruction") return c === "under_construction" || c === "grey_structure";
  return false;
}

/* ---------------- features ---------------- */

const LAND_FEATURES = ["Electricity", "Sui Gas", "Water Supply", "Corner Plot", "Facing Park", "Main Boulevard", "Wide Road", "Security"];

export function featuresFor(sector: Sector, category: string): string[] {
  if (sector === "agricultural") return ["Canal Water", "Tube Well", "Solar Tube Well", "Electricity", "Road Access", "Boundary Wall", "Worker Room", "Cattle Shed"];
  if (sector === "industrial") return ["3 Phase Electricity", "Sui Gas", "Water Supply", "Truck Access", "Loading Dock", "Crane", "Office Space", "Worker Rooms", "Drainage", "Security"];
  if (category === "plots") return LAND_FEATURES;
  if (sector === "commercial")
    return ["Electricity Backup", "Water Supply", "Sui Gas", "Internet", "Security", "Parking Spaces", "Lift / Elevator", "Central Air Conditioning", "Main Road", "Corner Location"];
  return [
    "Electricity Backup", "Water Supply", "Sui Gas", "Internet", "Security", "Parking Spaces", "Lawn / Garden", "Swimming Pool", "Gym", "Lift / Elevator",
    "Servant Quarters", "Study Room", "Drawing Room", "Dining Room", "Prayer Area", "Corner Plot", "Facing Park", "Main Boulevard",
  ];
}

/* ---------------- photos aur video ---------------- */

export const MIN_PHOTOS = 3;
export const MAX_PHOTOS = 20;
export const MAX_VIDEO_MB = 100;

/** YouTube waghera ka link, ya hamare apne Cloudinary par upload hui video */
export const VIDEO_LINK_RE = /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be|facebook\.com|fb\.watch|instagram\.com|tiktok\.com|vimeo\.com)\//i;
export const VIDEO_FILE_RE = /^https:\/\/res\.cloudinary\.com\/[\w-]+\/video\/upload\//i;
export const isVideoUrl = (u: string) => VIDEO_LINK_RE.test(u) || VIDEO_FILE_RE.test(u);

/** Khali = theek. Form aur server dono yahi rule lagate hain */
export function mediaProblem(images: readonly string[] | undefined, videoUrl: string | undefined): string {
  if ((images?.length ?? 0) < MIN_PHOTOS) return `Please add at least ${MIN_PHOTOS} photos.`;
  if (!videoUrl) return "Please add 1 video of the property.";
  return "";
}

/* ---------------- zimmedari (declaration) ---------------- */

export const DECLARATION =
  "I confirm that the property details, my name and all documents in this listing are true and belong to this property. If there is any mismatch, false information or fraud, I am fully responsible for it. Season Marketing only shows this listing and will not be responsible.";
export const DECLARATION_URDU =
  "میں تصدیق کرتا / کرتی ہوں کہ پراپرٹی کی معلومات، میرا نام اور تمام کاغذات درست ہیں۔ اگر کوئی غلط معلومات یا دھوکہ ثابت ہوا تو اس کی مکمل ذمہ داری میری ہوگی، سیزن مارکیٹنگ ذمہ دار نہیں ہوگی۔";

/** Pakistan ki had (map ka pin is se bahar na jaye) */
export const PK_BOUNDS = { minLat: 23.4, maxLat: 37.3, minLng: 60.8, maxLng: 77.9 };