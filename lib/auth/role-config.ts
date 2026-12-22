// FILE PATH: lib/auth/role-config.ts   (REPLACE)
//
// Saare roles ka EK source of truth. Edge-safe: koi Node / DB import nahi,
// is liye proxy.ts, API routes, mongoose model aur client components sab yahin se lete hain.
//
// 12 public roles = Season enrolment form ke 12 business types (sign up par user khud chunta hai).
// Staff roles = sirf Super Admin andar se banata hai (sign up par nahi aate).
// Purane role ids (buyer_tenant, owner, agent, agency_admin, developer) wahi rakhe hain,
// taake database ke purane users aur purani APIs na tootein.

export const PUBLIC_ROLE_IDS = [
  "agent",
  "agency_admin",
  "consultant",
  "marketing_company",
  "developer",
  "contractor",
  "online_seller",
  "property_manager",
  "owner",
  "buyer_tenant",
  "finance_legal",
  "service_provider",
] as const;

export const STAFF_ROLE_IDS = [
  "content_editor",
  "moderator",
  "support_officer",
  "finance_operator",
  "super_admin",
] as const;

export const ALL_ROLE_IDS = [...PUBLIC_ROLE_IDS, ...STAFF_ROLE_IDS] as const;

export type PublicRoleId = (typeof PUBLIC_ROLE_IDS)[number];
export type StaffRoleId = (typeof STAFF_ROLE_IDS)[number];
export type RoleId = (typeof ALL_ROLE_IDS)[number];

export type PropertySource = "owner" | "agent" | "agency" | "developer" | "admin";

export interface RoleMeta {
  id: RoleId;
  /** Sign up card aur dashboard me dikhne wala naam */
  label: string;
  /** Sign up card par Urdu naam */
  urdu: string;
  /** Kaun log is role me aate hain (enrolment form wali line) */
  examples: string;
  /** Login ke baad ka dashboard */
  home: string;
  /** Admin team pehle check karegi (status = pending_verification) */
  needsReview: boolean;
  /** Property listing post kar sakta hai */
  canList: boolean;
  /** Listing banaye to Property.listingSource kya ho */
  listingSource?: PropertySource;
  /** Team members add kar sakta hai (enrolment form ka "team" flag) */
  team?: boolean;
  staff?: boolean;
}

const PARTNER_HOME = "/dashboard/partner";

export const ROLE_META: Record<RoleId, RoleMeta> = {
  agent: {
    id: "agent",
    label: "Property Agent / Dealer",
    urdu: "پراپرٹی ایجنٹ / ڈیلر",
    examples: "Estate agent, broker, realtor, sub-dealer, field and sales agent",
    home: "/dashboard/agent",
    needsReview: true,
    canList: true,
    listingSource: "agent",
  },
  agency_admin: {
    id: "agency_admin",
    label: "Real Estate Agency",
    urdu: "رئیل اسٹیٹ ایجنسی",
    examples: "Estate office, estate and builders, brokerage firm, franchise",
    home: "/dashboard/agency",
    needsReview: true,
    canList: true,
    listingSource: "agency",
    team: true,
  },
  consultant: {
    id: "consultant",
    label: "Consultant / Advisor",
    urdu: "کنسلٹنٹ / مشیر",
    examples: "Property consultant, investment advisor, valuer, market researcher",
    home: PARTNER_HOME,
    needsReview: true,
    canList: true,
    listingSource: "agent",
  },
  marketing_company: {
    id: "marketing_company",
    label: "Marketing Company",
    urdu: "مارکیٹنگ کمپنی",
    examples: "Project marketing, sole selling agent, authorized dealer, channel partner",
    home: PARTNER_HOME,
    needsReview: true,
    canList: true,
    listingSource: "agency",
    team: true,
  },
  developer: {
    id: "developer",
    label: "Builder / Developer",
    urdu: "بلڈر / ڈویلپر",
    examples: "Housing society sponsor, developer, promoter, JV landowner, society office",
    home: "/dashboard/developer",
    needsReview: true,
    canList: true,
    listingSource: "developer",
    team: true,
  },
  contractor: {
    id: "contractor",
    label: "Constructor / Contractor",
    urdu: "کنسٹرکشن / ٹھیکیدار",
    examples: "Construction company, grey and turnkey contractor, architect, interior",
    home: PARTNER_HOME,
    needsReview: true,
    canList: true,
    listingSource: "agency",
    team: true,
  },
  online_seller: {
    id: "online_seller",
    label: "Online Individual",
    urdu: "آن لائن پراپرٹی سیلر",
    examples: "YouTuber, Facebook or TikTok seller, freelancer, affiliate, file trader",
    home: PARTNER_HOME,
    needsReview: true,
    canList: true,
    listingSource: "agent",
  },
  property_manager: {
    id: "property_manager",
    label: "Property Manager",
    urdu: "پراپرٹی مینیجر",
    examples: "Rental manager, rent collection, caretaker, facility management",
    home: PARTNER_HOME,
    needsReview: true,
    canList: true,
    listingSource: "agent",
    team: true,
  },
  owner: {
    id: "owner",
    label: "Property / Direct Owner",
    urdu: "پراپرٹی کا مالک",
    examples: "Sell or rent your own plot, file, house, shop or land directly",
    home: "/dashboard/owner",
    needsReview: false,
    canList: true,
    listingSource: "owner",
  },
  buyer_tenant: {
    id: "buyer_tenant",
    label: "Investor / Buyer",
    urdu: "سرمایہ کار / خریدار",
    examples: "Local and overseas investors, buyers and tenants of plots, files, homes and new projects",
    home: "/dashboard/buyer",
    needsReview: false,
    canList: true,
    listingSource: "owner",
  },
  finance_legal: {
    id: "finance_legal",
    label: "Finance & Legal",
    urdu: "فنانس اور قانونی خدمات",
    examples: "Property lawyer, transfer and NOC agent, valuer, home finance, bank",
    home: PARTNER_HOME,
    needsReview: true,
    canList: false,
  },
  service_provider: {
    id: "service_provider",
    label: "Service Provider",
    urdu: "سروس فراہم کنندہ",
    examples: "Photography, drone and 3D tours, building materials, printing, movers",
    home: PARTNER_HOME,
    needsReview: true,
    canList: false,
  },

  /* ---------- Staff (sign up par nahi) ---------- */
  content_editor: {
    id: "content_editor",
    label: "Content Editor",
    urdu: "",
    examples: "",
    home: "/dashboard/admin/content",
    needsReview: false,
    canList: false,
    staff: true,
  },
  moderator: {
    id: "moderator",
    label: "Moderator / Verifier",
    urdu: "",
    examples: "",
    home: "/dashboard/admin/verification",
    needsReview: false,
    canList: true,
    listingSource: "admin",
    staff: true,
  },
  support_officer: {
    id: "support_officer",
    label: "Support Officer",
    urdu: "",
    examples: "",
    home: "/dashboard/admin/support",
    needsReview: false,
    canList: false,
    staff: true,
  },
  finance_operator: {
    id: "finance_operator",
    label: "Finance / Billing Operator",
    urdu: "",
    examples: "",
    home: "/dashboard/admin/billing",
    needsReview: false,
    canList: false,
    staff: true,
  },
  super_admin: {
    id: "super_admin",
    label: "Super Administrator",
    urdu: "",
    examples: "",
    home: "/dashboard/admin",
    needsReview: false,
    canList: true,
    listingSource: "admin",
    staff: true,
  },
};

/** 7 naye roles jin ka dashboard shared hai (/dashboard/partner) */
export const PARTNER_ROLE_IDS = PUBLIC_ROLE_IDS.filter((r) => ROLE_META[r].home === PARTNER_HOME);

/** Jo roles property listing POST kar sakte hain */
export const LISTING_ROLE_IDS = ALL_ROLE_IDS.filter((r) => ROLE_META[r].canList);

/** Jin ki GET /api/properties par sirf apni listings aati hain (agency aur staff ka apna branch hai) */
export const OWN_LISTING_ROLE_IDS = PUBLIC_ROLE_IDS.filter(
  // Investor listing post kar sakta hai, lekin woh khareedar bhi hai: us ko baaki jagah public listings dikhni chahiye
  (r) => ROLE_META[r].canList && r !== "agency_admin" && r !== "buyer_tenant"
);

export function isRoleId(value: unknown): value is RoleId {
  return typeof value === "string" && (ALL_ROLE_IDS as readonly string[]).includes(value);
}

export function isPublicRoleId(value: unknown): value is PublicRoleId {
  return typeof value === "string" && (PUBLIC_ROLE_IDS as readonly string[]).includes(value);
}

export function isStaffRoleId(value: unknown): value is StaffRoleId {
  return typeof value === "string" && (STAFF_ROLE_IDS as readonly string[]).includes(value);
}

export function roleLabel(role: string | undefined): string {
  return (role && isRoleId(role) && ROLE_META[role].label) || "Member";
}

export function roleHomePath(role: string | undefined): string {
  return (role && isRoleId(role) && ROLE_META[role].home) || "/dashboard";
}