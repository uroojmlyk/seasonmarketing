// FILE PATH: lib/constants/enrolment-options.ts   (REPLACE)
//
// Enrollment form (8 sections) ki sab lists. Pure data: client form aur server (zod) dono yahin se lete hain.
// Har list A to Z sort hokar dikhti hai. "Other" hamesha aakhir me.

import { SOCIETY_REGISTRY } from "@/lib/constants/societies/registry";

const az = (a: string, b: string) => a.localeCompare(b, "en", { sensitivity: "base" });
export const sortAZ = (list: readonly string[]) => [...list].sort(az);

/* ---------- Kaun "individual" hai (pehle yehi dikhte hain) ---------- */
export const INDIVIDUAL_ENROL_ROLES = ["buyer_tenant", "owner", "agent", "consultant", "online_seller"] as const;
export type IndividualEnrolRole = (typeof INDIVIDUAL_ENROL_ROLES)[number];
export const BUSINESS_ENROL_ROLES = [
  "agency_admin",
  "marketing_company",
  "developer",
  "contractor",
  "property_manager",
  "finance_legal",
  "service_provider",
] as const;

export function isIndividualEnrolRole(role: string): role is IndividualEnrolRole {
  return (INDIVIDUAL_ENROL_ROLES as readonly string[]).includes(role);
}

/** Section 4 (Business information) sab ke liye optional hai. Purana helper: buyer aur owner ke liye business hissa optional. */
export function businessStepOptional(role: string) {
  return role === "buyer_tenant" || role === "owner";
}

/* ---------- Qualifications ---------- */
export const QUALIFICATIONS: { level: string; subjects: string[] }[] = [
  { level: "Primary", subjects: [] },
  { level: "Middle", subjects: [] },
  { level: "Matric / O Level", subjects: ["Arts / Humanities", "Science (Biology)", "Science (Computer)", "Technical"] },
  {
    level: "Intermediate / A Level",
    subjects: ["A Level", "FA (Arts / Humanities)", "FSc Pre-Engineering", "FSc Pre-Medical", "General Science", "I.Com (Commerce)", "ICS (Computer Science)"],
  },
  {
    level: "Diploma / DAE",
    subjects: [
      "Architecture",
      "Associate Degree in Arts",
      "Associate Degree in Commerce",
      "Civil Technology",
      "Electrical Technology",
      "Electronics",
      "Information Technology",
      "Mechanical Technology",
    ],
  },
  {
    level: "Bachelor's (BA / BSc / BS)",
    subjects: [
      "Accounting and Finance",
      "Architecture (B.Arch)",
      "BA (General)",
      "BBA",
      "B.Com",
      "BSc (General)",
      "Civil Engineering",
      "Computer Science",
      "Economics",
      "Electrical Engineering",
      "English",
      "Islamic Studies",
      "Law (LLB)",
      "Mass Communication",
      "Mathematics",
      "Mechanical Engineering",
      "Medicine (MBBS / BDS)",
      "Pharmacy",
      "Political Science",
      "Psychology",
      "Software Engineering",
      "Statistics",
      "Urdu",
    ],
  },
  {
    level: "Master's (MA / MSc / MBA)",
    subjects: [
      "Business Administration (MBA)",
      "Commerce (M.Com)",
      "Computer Science",
      "Economics",
      "Education",
      "English",
      "Finance",
      "Islamic Studies",
      "Law (LLM)",
      "Mass Communication",
      "Mathematics",
      "Political Science",
      "Public Administration",
      "Real Estate / Urban Planning",
      "Sociology",
      "Urdu",
    ],
  },
  { level: "MPhil / MS", subjects: ["Business", "Computer Science", "Economics", "Engineering", "English", "Social Sciences", "Urban Planning"] },
  { level: "PhD", subjects: ["Business", "Engineering", "Humanities", "Sciences", "Social Sciences"] },
  { level: "Professional (CA / ACCA / CMA)", subjects: ["ACCA", "CA", "CFA", "CIMA", "CMA", "Real Estate certification"] },
  { level: "Other", subjects: [] },
];
export const QUALIFICATION_LEVELS = QUALIFICATIONS.map((q) => q.level) as unknown as readonly [string, ...string[]];
export const subjectsOf = (level: string) => sortAZ(QUALIFICATIONS.find((q) => q.level === level)?.subjects ?? []);

/* ---------- Business role ---------- */
export const BUSINESS_ROLES = [
  "Owner / CEO",
  "Partner",
  "Manager",
  "Agent / Sales staff",
  "Consultant",
  "Freelancer",
  "Individual (self)",
] as const;

/* ---------- Deals: Buying, Selling, Rent, Construction ---------- */
export const PROPERTY_TYPES = [
  "Agricultural land",
  "Building",
  "Factory",
  "Farm house",
  "Flat / Apartment",
  "House",
  "Lower portion",
  "Office",
  "Penthouse",
  "Plot file",
  "Commercial plot",
  "Residential plot",
  "Room",
  "Shop",
  "Upper portion",
  "Warehouse",
] as const;
export const RENT_TYPES = PROPERTY_TYPES.filter((t) => !["Plot file", "Agricultural land", "Commercial plot", "Residential plot"].includes(t));
export const CONSTRUCTION_TYPES = [
  "Architecture and design",
  "Boundary wall and small works",
  "Commercial construction",
  "Finishing work",
  "Grey structure",
  "Interior design",
  "Renovation",
  "Turnkey (complete) construction",
] as const;

export const DEAL_KINDS = [
  { key: "buying", label: "Buying", text: "Buy property", options: sortAZ(PROPERTY_TYPES) },
  { key: "selling", label: "Selling", text: "Sell property", options: sortAZ(PROPERTY_TYPES) },
  { key: "rent", label: "Rent", text: "Rentals", options: sortAZ(RENT_TYPES) },
  { key: "construction", label: "Construction", text: "Build or renovate", options: sortAZ(CONSTRUCTION_TYPES) },
] as const;
export type DealKey = (typeof DEAL_KINDS)[number]["key"];
export const ALL_DEAL_OPTIONS = Array.from(new Set([...PROPERTY_TYPES, ...CONSTRUCTION_TYPES])) as unknown as readonly [string, ...string[]];

/* ---------- 5. Professional experience (har type ke deals / projects ki ginti) ---------- */
const DEAL_PROPERTY_TYPES = [
  "Plot – residential",
  "Plot – commercial",
  "House",
  "Apartment / flat",
  "Portion",
  "Farm house",
  "Penthouse",
  "Room",
  "Shop",
  "Office",
  "Commercial file",
  "Plaza / mall",
] as const;
export const CONSTRUCTION_WORK_TYPES = [
  "Residential buildings (RBC)",
  "Commercial buildings (CBC)",
  "High-rise buildings",
  "Industrial construction (IC)",
  "Housing project development (HPD)",
  "Interior design (ID)",
  "Renovation and remodelling (R&R)",
  "Grey structure construction (GSC)",
  "Turnkey construction (TC)",
  "Interior and exterior finishing (I&EF)",
  "Construction consultancy and project management (CC PM)",
] as const;

export const EXPERIENCE_GROUPS = [
  { key: "buySell", label: "Buy / Selling", types: DEAL_PROPERTY_TYPES },
  { key: "rent", label: "Rent", types: DEAL_PROPERTY_TYPES },
  { key: "construction", label: "Construction", types: CONSTRUCTION_WORK_TYPES },
] as const;
export type ExperienceKey = (typeof EXPERIENCE_GROUPS)[number]["key"];
export const EXPERIENCE_TYPES = Array.from(new Set([...DEAL_PROPERTY_TYPES, ...CONSTRUCTION_WORK_TYPES])) as unknown as readonly [string, ...string[]];

/* ---------- 7. Future business interest type (list se chunen ya khud likhen) ---------- */
/** Dropdown me teen hisse: kaam ki qisam, property ki qisam, construction. Purani values bhi shamil hain. */
export const BUSINESS_INTEREST_GROUPS: { label: string; options: string[] }[] = [
  {
    label: "Deals and services",
    options: sortAZ([
      "Buying",
      "Selling",
      "Rent",
      "Investment",
      "Property management",
      "Property marketing",
      "Property valuation",
      "Overseas Pakistani clients",
      "Legal and documentation help",
    ]),
  },
  {
    label: "Property types",
    options: sortAZ([
      "Residential plots",
      "Commercial plots",
      "Agricultural land",
      "Residential files",
      "Commercial files",
      "Houses",
      "Apartments / flats",
      "Portions",
      "Farm houses",
      "Penthouses",
      "Rooms",
      "Shops and offices",
      "Plaza / mall",
      "Warehouses",
      "Factories and industrial",
    ]),
  },
  {
    label: "Construction",
    options: sortAZ([
      "Construction",
      "Residential construction",
      "Commercial construction",
      "High-rise buildings",
      "Industrial construction",
      "Housing project development",
      "Interior design",
      "Renovation",
      "Grey structure construction",
      "Turnkey construction",
      "Interior and exterior finishing",
      "Construction consultancy and project management",
    ]),
  },
];
export const BUSINESS_INTEREST_TYPES = sortAZ(BUSINESS_INTEREST_GROUPS.flatMap((g) => g.options));

/* ---------- 6. Social media accounts (form ke 4 khane) ---------- */
export const SOCIAL_FIELDS = [
  { value: "facebook", label: "Facebook", placeholder: "facebook.com/…", icons: ["facebook"] },
  { value: "instagram_tiktok", label: "Instagram / TikTok", placeholder: "@username", icons: ["instagram", "tiktok"] },
  { value: "youtube_linkedin", label: "YouTube / LinkedIn", placeholder: "Link", icons: ["youtube", "linkedin"] },
  { value: "website", label: "Website", placeholder: "www.…", icons: ["website"] },
] as const;
export type SocialFieldKey = (typeof SOCIAL_FIELDS)[number]["value"];

/* ---------- Social media ---------- */
export const SOCIAL_PLATFORMS = [
  { value: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourpage" },
  { value: "instagram", label: "Instagram", placeholder: "https://instagram.com/yourname" },
  { value: "tiktok", label: "TikTok", placeholder: "https://tiktok.com/@yourname" },
  { value: "youtube", label: "YouTube", placeholder: "https://youtube.com/@yourchannel" },
  { value: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/yourname" },
  { value: "x", label: "X (Twitter)", placeholder: "https://x.com/yourname" },
  { value: "website", label: "Website", placeholder: "https://yourwebsite.com" },
] as const;
export const SOCIAL_VALUES = Array.from(new Set([...SOCIAL_PLATFORMS.map((s) => s.value), ...SOCIAL_FIELDS.map((s) => s.value)])) as unknown as readonly [
  string,
  ...string[],
];

/* ---------- Budget ---------- */
export const BUDGET_RANGES = [
  "Up to 25 lakh",
  "25 to 50 lakh",
  "50 lakh to 1 crore",
  "1 to 2 crore",
  "2 to 5 crore",
  "5 to 10 crore",
  "10 crore and above",
] as const;

/* ---------- Societies (city wise) ---------- */
const EXTRA_SOCIETIES: Record<string, string[]> = {
  Lahore: [
    "Allama Iqbal Town",
    "Askari 10",
    "Bahria Orchard",
    "Bahria Town Lahore",
    "DHA Lahore",
    "Gulberg",
    "Johar Town",
    "Lake City",
    "Model Town",
    "Park View City Lahore",
    "Valencia Town",
    "Wapda Town",
  ],
  Islamabad: ["B-17 Multi Gardens", "Bahria Enclave", "DHA Islamabad", "E-11", "F-10", "G-13", "Gulberg Greens", "Gulberg Residencia", "Park View City Islamabad", "Top City-1"],
  Rawalpindi: ["Askari 14", "Bahria Town Rawalpindi", "Capital Smart City", "DHA Phase 1 Rawalpindi", "Gulraiz Housing", "Satellite Town", "Saddar"],
  Karachi: [
    "Bahria Town Karachi",
    "Clifton",
    "DHA Karachi",
    "Gulistan-e-Jauhar",
    "Gulshan-e-Iqbal",
    "Naya Nazimabad",
    "North Nazimabad",
    "PECHS",
    "Scheme 33",
  ],
  Faisalabad: ["Canal Road", "Citi Housing Faisalabad", "Eden Valley", "Madina Town", "Peoples Colony", "Wapda City"],
  Multan: ["Buch Executive Villas", "Citi Housing Multan", "DHA Multan", "Gulgasht Colony", "Royal Orchard", "Wapda Town Multan"],
  Peshawar: ["DHA Peshawar", "Hayatabad", "Regi Model Town", "University Town"],
  Gujranwala: ["Citi Housing Gujranwala", "DC Colony", "Master City", "Wapda Town Gujranwala"],
  Sialkot: ["Citi Housing Sialkot", "DHA Sialkot", "Model Town Sialkot"],
};

export const SOCIETIES_BY_CITY: Record<string, string[]> = (() => {
  const out: Record<string, Set<string>> = {};
  for (const s of SOCIETY_REGISTRY) {
    (out[s.cityLabel] ??= new Set()).add(s.name);
  }
  for (const [city, list] of Object.entries(EXTRA_SOCIETIES)) {
    for (const n of list) (out[city] ??= new Set()).add(n);
  }
  return Object.fromEntries(Object.entries(out).map(([c, set]) => [c, sortAZ(Array.from(set))]));
})();

/** Chuni hui cities ki societies (city ke saath) */
export function societiesFor(cities: string[]): { city: string; names: string[] }[] {
  return sortAZ(cities)
    .map((city) => ({ city, names: SOCIETIES_BY_CITY[city] ?? [] }))
    .filter((g) => g.names.length);
}