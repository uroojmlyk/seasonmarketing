// FILE PATH: lib/constants/registration-forms.ts   (NEW)
//
// "Choose Your Registration Form": 4 forms aur un ki categories (Season Marketing PDFs ke mutabiq).
//   FORM A  Individual Agent              (5 categories, sab ka ek hi form, sirf naam badalta hai)
//   FORM B  Agency & Marketing Company    (2 categories)
//   FORM C  Builder & Developer           (2 categories)
//   FORM D  Authorised Project Dealer     (1 category)
//   FORM E  Investor & Property Owner     (2 categories, chhota 3 step form)
// Har category ek account role par jati hai (dashboard, permissions wahi rehte hain),
// aur asal category ka naam profile.enrolment.category me save hota hai.

import type { PublicRoleId } from "@/lib/auth/role-config";

export type RegFormId = "A" | "B" | "C" | "D" | "E";

export interface RegCategory {
  label: string;
  role: PublicRoleId;
}

export interface RegForm {
  id: RegFormId;
  /** Choose page par card ka naam */
  title: string;
  /** Card ke neeche ek line */
  blurb: string;
  categories: RegCategory[];
}

export const REG_FORMS: RegForm[] = [
  {
    id: "A",
    title: "Individual Agent",
    blurb: "For individuals who deal in property.",
    categories: [
      { label: "Property Dealer / Agent", role: "agent" },
      { label: "Sub-Dealer", role: "agent" },
      { label: "Sales Agent", role: "agent" },
      { label: "Property Consultant / Advisor", role: "consultant" },
      { label: "Referral Agent", role: "agent" },
      { label: "Social Media Marketing Agent", role: "agent" },
    ],
  },
  {
    id: "B",
    title: "Agency & Marketing Company",
    blurb: "For registered companies with a team.",
    categories: [
      { label: "Real Estate Agency", role: "agency_admin" },
      { label: "Property Marketing Company", role: "marketing_company" },
      { label: "Real Estate Marketing Company", role: "marketing_company" },
      { label: "Real Estate Advertisements Firm", role: "marketing_company" },
      { label: "Property Management Company", role: "property_manager" },
    ],
  },
  {
    id: "C",
    title: "Builder & Developer",
    blurb: "For companies that build or develop projects.",
    categories: [
      { label: "Builder / Construction Company", role: "contractor" },
      { label: "Property Developer / Housing Society", role: "developer" },
    ],
  },
  {
    id: "D",
    title: "Authorised Project Dealer",
    blurb: "For dealers authorised by a developer to sell a project.",
    categories: [{ label: "Authorized Project Dealer", role: "agent" }],
  },
  {
    // Chhota form (3 steps): sirf personal, kya chahiye, declaration. Business / experience nahi.
    id: "E",
    title: "Investor & Property Owner",
    blurb: "For people who buy, sell or rent out their own property.",
    categories: [
      { label: "Investor", role: "buyer_tenant" },
      { label: "Property Owner / Direct Owner", role: "owner" },
    ],
  },
];

/** Jin forms ka naya (PDF wala) design bana hai */
export const NEW_FORM_IDS = ["A", "B", "C", "D", "E"] as const;
export type NewFormId = (typeof NEW_FORM_IDS)[number];
export const isNewFormId = (id: string | undefined): id is NewFormId => !!id && (NEW_FORM_IDS as readonly string[]).includes(id);

export const ALL_CATEGORY_LABELS = REG_FORMS.flatMap((f) => f.categories.map((c) => c.label));

export function regForm(id: RegFormId): RegForm {
  return REG_FORMS.find((f) => f.id === id) ?? REG_FORMS[0];
}

/** Purane naam (database me pehle se save) -> naya naam. Purane users ka data tootne na paye. */
export const LEGACY_CATEGORY_LABELS: Record<string, string> = {
  "Property Consultant": "Property Consultant / Advisor",
};

/** Category ka naam naye naam me (purana ho to) */
export function normalizeCategory<T>(label: T): T {
  return (typeof label === "string" && LEGACY_CATEGORY_LABELS[label] ? LEGACY_CATEGORY_LABELS[label] : label) as T;
}

export function findCategory(label: string | undefined): { form: RegForm; category: RegCategory } | null {
  label = normalizeCategory(label);
  if (!label) return null;
  for (const form of REG_FORMS) {
    const category = form.categories.find((c) => c.label === label);
    if (category) return { form, category };
  }
  return null;
}

/** Purane role (link / draft) se naye form ki category */
export function categoryForRole(role: string | undefined): string | undefined {
  switch (role) {
    case "agent":
      return "Property Dealer / Agent";
    case "consultant":
      return "Property Consultant / Advisor";
    case "agency_admin":
      return "Real Estate Agency";
    case "marketing_company":
      return "Property Marketing Company";
    case "property_manager":
      return "Property Management Company";
    case "buyer_tenant":
      return "Investor";
    case "owner":
      return "Property Owner / Direct Owner";
    case "contractor":
      return "Builder / Construction Company";
    case "developer":
      return "Property Developer / Housing Society";
    default:
      return undefined;
  }
}

/** Form D: "Authorised for" ke options */
export const PROJECT_AUTHORISED_FOR = ["New bookings", "File sales", "Plot sales", "Resale / transfer", "Rentals in project", "After-sales support"] as const;

/** Form D: "Site Office in the Project?" */
export const SITE_OFFICE_OPTIONS = ["Yes", "No"] as const;

/** Form C: "What do you build?" */
export const BUILD_TYPES = ["Houses (residential)", "Commercial buildings", "High-rise buildings", "Grey structure", "Turnkey construction", "Housing projects"] as const;

/** Form C: "Your Main Projects" ka Status */
export const BUILD_PROJECT_STATUS = ["Completed", "Under construction", "Upcoming / planned"] as const;

/** Form C: "Services Needed" */
export const SERVICES_NEEDED = ["Project marketing", "Dealer network & sales", "Digital campaigns", "Overseas sales", "Booking management", "Project landing page"] as const;

/** Help line (choose page aur form ke neeche) */
export const HELP_PHONE = "0340-5728128";
export const HELP_EMAIL = "marketing@seasonmarketing.com.pk";

/**
 * Form E me account type ke kaun se sawal (role-fields.ts ke "details" khane) poochte hain.
 * Owner: apni property. Investor: aap kaun hain aur budget. Database me user.profile.details me jate hain.
 */
export const FORM_E_DETAIL_KEYS: Partial<Record<PublicRoleId, string[]>> = {
  owner: ["intent", "property_type", "location", "size", "demand", "agent_contact"],
  buyer_tenant: ["type", "budget"],
};