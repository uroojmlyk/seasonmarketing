// FILE PATH: lib/auth/role-fields.ts   (REPLACE)
//
// Sign up / profile ke sawal, Season enrolment form se liye gaye.
// Pure data hai: client form inhi se fields banata hai aur server (zod) inhi se
// check karta hai ke sirf allowed keys aur allowed options aayein.
// Naya sawal add karna ho to sirf yahan add karo, form aur validation khud update ho jayenge.

import type { PublicRoleId } from "./role-config";

export interface RoleField {
  /** details object ki key (enrolment form wala naam) */
  name: string;
  label: string;
  type: "select" | "text" | "url";
  options?: readonly string[];
  placeholder?: string;
  required?: boolean;
  /** text ki max length (default 120) */
  max?: number;
  /** form grid me poori line le */
  wide?: boolean;
}

export interface RoleFormConfig {
  /** Business / brand name ka label. null = ye field is role ke liye nahi */
  businessName: { label: string; required: boolean } | null;
  /** "Societies / areas you work in" field */
  areas: { label: string; required: boolean } | null;
  /** Years in real estate + "You deal in" */
  showExperience: boolean;
  showDealsIn: boolean;
  /** CNIC number (verification ke liye; profile par kabhi public nahi) */
  cnicRequired: boolean;
  /** Step 3 ka heading */
  profileTitle: string;
  fields: readonly RoleField[];
}

/* ---------- Shared option lists ---------- */

export const PROVINCES = [
  { value: "punjab", label: "Punjab" },
  { value: "sindh", label: "Sindh" },
  { value: "khyber_pakhtunkhwa", label: "Khyber Pakhtunkhwa" },
  { value: "balochistan", label: "Balochistan" },
  { value: "islamabad_capital_territory", label: "Islamabad Capital Territory" },
  { value: "gilgit_baltistan", label: "Gilgit-Baltistan" },
  { value: "azad_kashmir", label: "Azad Kashmir" },
] as const;

export const PROVINCE_VALUES = PROVINCES.map((p) => p.value) as unknown as readonly [string, ...string[]];

export const YEARS_OPTIONS = ["Less than 1 year", "1 to 3 years", "3 to 5 years", "5 to 10 years", "10+ years"] as const;

export const DEALS_IN = [
  { value: "buy_sell", label: "Buy / Sell" },
  { value: "rent", label: "Rent" },
  { value: "plots", label: "Plots" },
  { value: "files", label: "Files" },
  { value: "houses", label: "Houses" },
  { value: "apartments", label: "Apartments" },
  { value: "commercial", label: "Commercial / Shops" },
  { value: "offices", label: "Offices" },
  { value: "farmhouses", label: "Farmhouses / Agricultural" },
  { value: "new_projects", label: "New projects" },
] as const;

export const DEALS_IN_VALUES = DEALS_IN.map((d) => d.value) as unknown as readonly [string, ...string[]];

export const SOURCE_OPTIONS = [
  "Facebook",
  "WhatsApp",
  "Referred by an agent",
  "Office visit",
  "Google search",
  "YouTube / TikTok",
] as const;

const COMMISSION = ["50 / 50 split", "Negotiable per deal", "Do not share"] as const;

/* ---------- Enrolment form ki baqi lists (sab roles ke liye) ---------- */

/** "Your role" (business ke andar aapka kaam) */
export const JOB_ROLES = ["Owner / CEO", "Partner", "Manager", "Agent / Sales staff", "Consultant", "Freelancer", "Individual (self)"] as const;

export const LANGUAGES = [
  { value: "urdu", label: "Urdu" },
  { value: "english", label: "English" },
  { value: "punjabi", label: "Punjabi" },
  { value: "pashto", label: "Pashto" },
  { value: "sindhi", label: "Sindhi" },
  { value: "balochi", label: "Balochi" },
  { value: "saraiki", label: "Saraiki" },
] as const;
export const LANGUAGE_VALUES = LANGUAGES.map((l) => l.value) as unknown as readonly [string, ...string[]];

/** Plan (price abhi team batati hai; enrolment form me [PRICE] tha) */
export const PLANS = [
  { value: "free_6m", label: "Free for 6 months", text: "Profile, listings and WhatsApp leads", price: "Free" },
  { value: "featured", label: "Featured", text: "Top of search and Trusted badge", price: "Monthly" },
  { value: "agency", label: "Agency", text: "Multiple agent logins and project marketing", price: "Monthly" },
] as const;
export const PLAN_VALUES = PLANS.map((p) => p.value) as unknown as readonly [string, ...string[]];

export const INTERESTS = [
  { value: "academy", label: "Season Academy course and Certified Agent badge" },
  { value: "verified_listings", label: "Season Verified listings" },
  { value: "legal_desk", label: "Legal and transfer desk" },
  { value: "overseas_desk", label: "Overseas desk" },
  { value: "finance_desk", label: "Home finance desk" },
  { value: "crm", label: "Lead CRM dashboard" },
] as const;
export const INTEREST_VALUES = INTERESTS.map((i) => i.value) as unknown as readonly [string, ...string[]];

export const TEAM_ROLES = [
  { value: "admin", label: "Admin" },
  { value: "agent", label: "Agent" },
  { value: "viewer", label: "Viewer" },
] as const;
export const TEAM_ROLE_VALUES = TEAM_ROLES.map((t) => t.value) as unknown as readonly [string, ...string[]];
export const TEAM_MAX = 12;

/** Documents jo sign up / profile se upload hote hain */
export const DOC_KINDS = {
  profile_photo: { label: "Profile photo", hint: "Face clearly visible, plain light background", private: false, pdf: false, max: 1 },
  cnic: { label: "CNIC (front and back)", hint: "Two clear photos or one PDF", private: true, pdf: true, max: 2 },
  visiting_card: { label: "Visiting card / office photo", hint: "Helps us confirm your office", private: true, pdf: true, max: 1 },
  logo: { label: "Logo", hint: "Square image works best", private: false, pdf: false, max: 1 },
  licence_doc: { label: "Business registration documents", hint: "SECP, NTN, chamber of commerce or society licence", private: true, pdf: true, max: 3 },
} as const;
export type DocKind = keyof typeof DOC_KINDS;
export const DOC_KIND_IDS = Object.keys(DOC_KINDS) as DocKind[];

/** Owner aur buyer individual hain: office, social, plan aur business documents unse nahi poochte */
export const INDIVIDUAL_ROLE_IDS = ["owner", "buyer_tenant"] as const;
export function isBusinessRole(role: string): boolean {
  return !(INDIVIDUAL_ROLE_IDS as readonly string[]).includes(role);
}
/** Plan sirf un ke liye jo listing ya leads lete hain (buyer ke liye nahi) */
export function showsPlan(role: string): boolean {
  return role !== "buyer_tenant";
}

export function labelOf(list: readonly { value: string; label: string }[], value?: string): string {
  return list.find((x) => x.value === value)?.label ?? value ?? "";
}

/* ---------- Role wise config ---------- */

export const ROLE_FORMS: Record<PublicRoleId, RoleFormConfig> = {
  agent: {
    businessName: { label: "Business / brand name", required: false },
    areas: { label: "Societies / areas you work in", required: true },
    showExperience: true,
    showDealsIn: true,
    cnicRequired: true,
    profileTitle: "Agent profile",
    fields: [
      {
        name: "working_as",
        label: "Working as",
        type: "select",
        required: true,
        options: ["Independent agent / dealer", "Agent under an agency", "Sub-dealer", "Society authorized dealer"],
      },
      { name: "agency_name", label: "Agency name (if any)", type: "text" },
      { name: "society_reg_no", label: "Society dealer registration no.", type: "text" },
      { name: "deals_last_year", label: "Deals closed last year", type: "select", options: ["0 to 5", "6 to 20", "21 to 50", "50+"] },
      { name: "commission_sharing", label: "Commission sharing with other agents", type: "select", options: COMMISSION },
    ],
  },
  agency_admin: {
    businessName: { label: "Agency name", required: true },
    areas: { label: "Societies / areas you work in", required: true },
    showExperience: true,
    showDealsIn: true,
    cnicRequired: true,
    profileTitle: "Agency profile",
    fields: [
      { name: "owner_name", label: "Owner / CEO name", type: "text", required: true },
      { name: "year_established", label: "Year established", type: "text", placeholder: "e.g. 2015", max: 4 },
      { name: "agent_count", label: "Number of agents", type: "select", required: true, options: ["1 to 5", "6 to 15", "16 to 50", "50+"] },
      { name: "branches", label: "Branches / offices", type: "text" },
      { name: "ntn_secp", label: "NTN / SECP / firm registration no.", type: "text" },
      { name: "society_registrations", label: "Society registrations", type: "text" },
      { name: "commission_sharing", label: "Commission sharing with other agents", type: "select", options: COMMISSION },
    ],
  },
  consultant: {
    businessName: { label: "Firm / practice name", required: false },
    areas: { label: "Cities / societies you cover", required: false },
    showExperience: true,
    showDealsIn: false,
    cnicRequired: true,
    profileTitle: "Consultant profile",
    fields: [
      {
        name: "expertise",
        label: "Main expertise",
        type: "select",
        required: true,
        options: ["Investment advisory", "Buying / selling advisory", "Valuation / survey", "Overseas Pakistanis advisory", "Market research"],
      },
      { name: "qualification", label: "Qualification", type: "text" },
      { name: "licence_no", label: "Licence / Bar council no.", type: "text" },
      { name: "fee", label: "Consultation fee", type: "text", placeholder: "e.g. PKR 5,000 per session" },
    ],
  },
  marketing_company: {
    businessName: { label: "Company name", required: true },
    areas: { label: "Cities / projects you market in", required: true },
    showExperience: true,
    showDealsIn: true,
    cnicRequired: true,
    profileTitle: "Company profile",
    fields: [
      { name: "secp_ntn", label: "Company registration (SECP / NTN)", type: "text" },
      {
        name: "project_role",
        label: "Role with projects",
        type: "select",
        required: true,
        options: ["Sole selling agent", "Authorized dealer", "Exclusive marketing partner", "Channel partner"],
      },
      { name: "projects", label: "Projects marketed (current and past)", type: "text", wide: true, max: 200 },
      { name: "team_size", label: "Sales / marketing team size", type: "select", options: ["1 to 10", "11 to 30", "31 to 100", "100+"] },
      {
        name: "services",
        label: "Services",
        type: "select",
        options: ["Digital marketing and leads", "Call center / tele-sales", "Events and expos", "Full project marketing"],
      },
    ],
  },
  developer: {
    businessName: { label: "Company name (as registered)", required: true },
    areas: { label: "Project cities / locations", required: true },
    showExperience: true,
    showDealsIn: false,
    cnicRequired: true,
    profileTitle: "Developer profile",
    fields: [
      {
        name: "authority",
        label: "Approving authority",
        type: "select",
        required: true,
        options: ["LDA", "RDA", "CDA", "FDA / other DA", "KDA / SBCA", "Cantonment board", "Other / in process"],
      },
      {
        name: "project_type",
        label: "Project type",
        type: "select",
        required: true,
        options: ["Housing society", "Apartments / high-rise", "Commercial / mall", "Farmhouses", "Mixed use"],
      },
      { name: "projects_completed", label: "Projects completed", type: "text" },
      { name: "projects_ongoing", label: "Ongoing projects", type: "text" },
      { name: "noc_no", label: "NOC / approval no.", type: "text" },
    ],
  },
  contractor: {
    businessName: { label: "Company name", required: true },
    areas: { label: "Cities you work in", required: true },
    showExperience: true,
    showDealsIn: false,
    cnicRequired: true,
    profileTitle: "Construction profile",
    fields: [
      {
        name: "services",
        label: "Services",
        type: "select",
        required: true,
        options: ["Grey structure", "Turnkey construction", "Finishing", "Architecture and design", "Interior design", "Renovation"],
      },
      { name: "pec_category", label: "PEC licence category", type: "text" },
      { name: "projects_completed", label: "Projects completed", type: "select", options: ["1 to 10", "11 to 50", "50+"] },
      { name: "rate_sqft", label: "Rate per sq ft (grey)", type: "text", placeholder: "e.g. PKR 2,800" },
    ],
  },
  online_seller: {
    businessName: { label: "Page / channel name", required: false },
    areas: { label: "Cities / societies you cover", required: false },
    showExperience: true,
    showDealsIn: true,
    cnicRequired: true,
    profileTitle: "Online profile",
    fields: [
      {
        name: "platform",
        label: "Main platform",
        type: "select",
        required: true,
        options: ["Facebook", "YouTube", "TikTok", "Instagram", "WhatsApp groups", "OLX / Zameen listings"],
      },
      { name: "link", label: "Profile / channel link", type: "url", placeholder: "https://", required: true, max: 300 },
      { name: "followers", label: "Followers / members", type: "select", options: ["Under 1,000", "1,000 to 10,000", "10,000 to 100,000", "100,000+"] },
      {
        name: "work_mode",
        label: "How you want to work",
        type: "select",
        options: ["Referral / affiliate (commission per deal)", "Paid promotion", "Freelance agent"],
      },
      { name: "payout_method", label: "Payment method preference", type: "select", options: ["Easypaisa", "JazzCash", "Bank transfer"] },
    ],
  },
  property_manager: {
    businessName: { label: "Business name", required: false },
    areas: { label: "Areas covered", required: true },
    showExperience: true,
    showDealsIn: true,
    cnicRequired: true,
    profileTitle: "Property management profile",
    fields: [
      { name: "properties_count", label: "Properties managed", type: "select", required: true, options: ["1 to 10", "11 to 50", "50+"] },
      {
        name: "services",
        label: "Services",
        type: "select",
        options: ["Rental management", "Rent collection", "Maintenance and caretaking", "Short-term rentals", "Facility management"],
      },
    ],
  },
  owner: {
    businessName: null,
    areas: null,
    showExperience: false,
    showDealsIn: false,
    cnicRequired: false,
    profileTitle: "Your property",
    fields: [
      { name: "intent", label: "I want to", type: "select", required: true, options: ["Sell my property", "Rent out my property", "Both"] },
      {
        name: "property_type",
        label: "Property type",
        type: "select",
        required: true,
        options: ["Plot", "File", "House", "Apartment", "Shop / commercial", "Agricultural land"],
      },
      { name: "location", label: "Society / location", type: "text", placeholder: "e.g. DHA Phase 6, Lahore" },
      { name: "size", label: "Size", type: "text", placeholder: "e.g. 10 Marla" },
      { name: "demand", label: "Demand (asking price)", type: "text", placeholder: "e.g. PKR 2.5 crore" },
      {
        name: "agent_contact",
        label: "Agents may contact me",
        type: "select",
        options: ["Yes, verified agents only", "Yes, all agents", "No, buyers only"],
      },
    ],
  },
  buyer_tenant: {
    businessName: null,
    areas: null,
    showExperience: false,
    showDealsIn: false,
    cnicRequired: false,
    profileTitle: "What you are looking for",
    fields: [
      { name: "type", label: "You are", type: "select", required: true, options: ["Local buyer / tenant", "Local investor", "Overseas Pakistani", "Company / group investor"] },
      { name: "country", label: "Country of residence", type: "text", placeholder: "e.g. Pakistan, UAE, UK" },
      {
        name: "interest",
        label: "Interested in",
        type: "select",
        options: ["Plots and files", "Houses", "Apartments", "Commercial", "New projects on installments", "Rental property"],
      },
      { name: "budget", label: "Budget range", type: "select", options: ["Up to 50 lakh", "50 lakh to 1 crore", "1 to 5 crore", "5 crore +"] },
      { name: "preferred_areas", label: "Preferred cities / societies", type: "text", wide: true, max: 200 },
      {
        name: "help",
        label: "Need help with",
        type: "select",
        options: ["Video site visits", "Transfer and documents", "Home finance", "Rental management"],
      },
    ],
  },
  finance_legal: {
    businessName: { label: "Firm / bank name", required: false },
    areas: { label: "Cities you serve", required: false },
    showExperience: true,
    showDealsIn: false,
    cnicRequired: true,
    profileTitle: "Finance and legal profile",
    fields: [
      {
        name: "service",
        label: "Service",
        type: "select",
        required: true,
        options: [
          "Property lawyer / legal advisor",
          "Transfer and NOC services",
          "Valuer / surveyor",
          "Home finance / mortgage advisor",
          "Bank / finance company",
          "Tax advisor",
        ],
      },
      { name: "licence_or_bank", label: "Bar council / licence / bank name", type: "text" },
      { name: "authorities", label: "Courts / authorities you deal with", type: "text" },
      { name: "fee", label: "Fee / charges", type: "text" },
    ],
  },
  service_provider: {
    businessName: { label: "Business name", required: true },
    areas: { label: "Cities served", required: true },
    showExperience: true,
    showDealsIn: false,
    cnicRequired: true,
    profileTitle: "Service profile",
    fields: [
      {
        name: "service",
        label: "Service",
        type: "select",
        required: true,
        options: [
          "Property photography / video",
          "Drone and 3D virtual tours",
          "Building materials (cement, steel, tiles)",
          "Signboards and printing",
          "Packers and movers",
          "Solar / electrical / plumbing",
        ],
      },
      { name: "price", label: "Starting price", type: "text" },
      { name: "portfolio", label: "Portfolio link", type: "url", placeholder: "https://", max: 300 },
    ],
  },
};

/** "Deals in" value ko label me badlo (dashboard display) */
export function dealsLabel(value: string): string {
  return DEALS_IN.find((d) => d.value === value)?.label ?? value;
}

export function provinceLabel(value?: string): string {
  return PROVINCES.find((p) => p.value === value)?.label ?? value ?? "";
}