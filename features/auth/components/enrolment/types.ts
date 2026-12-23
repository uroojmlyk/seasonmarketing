// FILE PATH: features/auth/components/enrolment/types.ts   (REPLACE)
// Enrollment form (8 sections) ka data. Isi shakal me device par draft save hota hai.
//   1 Personal Information        2 Contact Details & Address   3 Educational Qualification
//   4 Business Information        5 Professional Experience     6 Social Media Accounts
//   7 Future Business Interests   8 Declaration (+ password)

import type { DealKey, ExperienceKey, SocialFieldKey } from "@/lib/constants/enrolment-options";

export type ExperienceDraft = Record<ExperienceKey, Record<string, string>>;

/** Form D: ek authorised project */
export interface ProjectDraft {
  name: string;
  developer: string;
  code: string;
  authorisedFor: string[];
  unitsSold: string;
  salesStaff: string;
  siteOffice: string;
}
export const EMPTY_PROJECT: ProjectDraft = { name: "", developer: "", code: "", authorisedFor: [], unitsSold: "", salesStaff: "", siteOffice: "" };

/** Form C: "Your Main Projects" ki ek row */
export interface MainProjectDraft {
  name: string;
  location: string;
  status: string;
}
export const EMPTY_MAIN_PROJECT: MainProjectDraft = { name: "", location: "", status: "" };
/** Is row me kuch likha hai? (khali row na rokti hai, na save hoti hai) */
export const projectFilled = (p: ProjectDraft) =>
  !!(p.name.trim() || p.developer.trim() || p.code.trim() || p.unitsSold || p.salesStaff || p.siteOffice || p.authorisedFor.length);
/** Form D: project wale khane dikhane hain? */
export const wantsProjects = (d: { hasProject: "" | "yes" | "no"; projects: ProjectDraft[] }) =>
  d.hasProject === "yes" || (d.hasProject === "" && d.projects.some(projectFilled));
export type LinksDraft = Record<SocialFieldKey, string>;

export interface EnrolDraft {
  /* 1. Personal Information */
  photo: string;
  name: string;
  fatherName: string;
  cnic: string;
  dob: string;
  cnicFront: string;
  cnicBack: string;

  /* 2. Contact Details & Address */
  phone: string;
  whatsapp: string;
  sameWhatsapp: boolean;
  email: string;
  province: string;
  district: string;
  /** Form me alag khana nahi: district se khud (search aur listings ke liye) */
  city: string;
  address: string;

  /* 3. Educational Qualification */
  qualLevel: string;
  qualSubject: string;
  qualYear: string;

  /* 4. Business Information (optional) */
  bName: string;
  bEstablished: string;
  bYears: string;
  bRole: string;
  bAddress: string;
  bWorkArea: string;
  bSocieties: string[];

  /* Registration forms (A / B / D) */
  /** "Registering As": asal category, jaise "Sub-Dealer" */
  category: string;
  /** "Established Since (Year)" */
  bEstYear: string;
  /** Form B: head office ka shehar */
  bCity: string;
  /** Form B: "Number of Agents / Staff" */
  bStaff: string;
  /** Form D: "Do you have an authorised project?" Naye dealer "no" chun kar aage ja sakte hain */
  hasProject: "" | "yes" | "no";
  /** Form D: authorised projects (sirf agar hain) */
  projects: ProjectDraft[];
  /** Form D: "Other Projects You Are Authorised For" */
  otherProjects: string[];
  /** Form C: What do you build? */
  buildTypes: string[];
  /** Form C: Your Main Projects */
  mainProjects: MainProjectDraft[];
  /** Form C: Services Needed */
  servicesNeeded: string[];
  /** Form E: account type ke sawal (Owner: apni property; Investor: aap kaun, budget). role-fields.ts ki keys */
  roleDetails: Record<string, string>;

  /* 5. Professional Experience */
  exp: ExperienceDraft;

  /* 6. Social Media Accounts (optional) */
  links: LinksDraft;

  /* 7. Future Business Interests */
  iCities: string[];
  iSocieties: string[];
  iTypes: string[];

  /* 8. Declaration (password draft me save NAHI hota) */
  agreeTruth: boolean;
  agreeConduct: boolean;
  acceptTerms: boolean;
  whatsappUpdates: boolean;

  /* Purane form ke fields (pehle ke users ke dashboard / preview ke liye) */
  businessPhone: string;
  qualSubjectText: string;
  cityText: string;
  bEmail: string;
  bPhone: string;
  bOffice: string;
  /* Business forms (B / C / D): business ka WhatsApp, province, district (address bAddress me) */
  bWhatsapp: string;
  /** Business ka contact number (bPhone ab optional personal number hai) */
  bContact: string;
  bProvince: string;
  bDistrict: string;
  deals: Partial<Record<DealKey, string[]>>;
  social: { platform: string; url: string }[];
  services: string[];
  budget: string;
}

export const EMPTY_EXP: ExperienceDraft = { buySell: {}, rent: {}, construction: {} };
export const EMPTY_LINKS: LinksDraft = { facebook: "", instagram_tiktok: "", youtube_linkedin: "", website: "" };

export const EMPTY_DRAFT: EnrolDraft = {
  photo: "",
  name: "",
  fatherName: "",
  cnic: "",
  dob: "",
  cnicFront: "",
  cnicBack: "",
  phone: "",
  whatsapp: "",
  sameWhatsapp: true,
  email: "",
  province: "",
  district: "",
  city: "",
  address: "",
  qualLevel: "",
  qualSubject: "",
  qualYear: "",
  bName: "",
  bEstablished: "",
  bYears: "",
  bRole: "",
  bAddress: "",
  bWorkArea: "",
  bSocieties: [],
  category: "",
  bEstYear: "",
  bCity: "",
  bStaff: "",
  hasProject: "",
  projects: [EMPTY_PROJECT],
  otherProjects: [],
  buildTypes: [],
  mainProjects: [EMPTY_MAIN_PROJECT, EMPTY_MAIN_PROJECT],
  servicesNeeded: [],
  roleDetails: {},
  exp: EMPTY_EXP,
  links: EMPTY_LINKS,
  iCities: [],
  iSocieties: [],
  iTypes: [],
  agreeTruth: false,
  agreeConduct: false,
  acceptTerms: false,
  whatsappUpdates: true,
  businessPhone: "",
  qualSubjectText: "",
  cityText: "",
  bEmail: "",
  bPhone: "",
  bOffice: "",
  bWhatsapp: "",
  bContact: "",
  bProvince: "",
  bDistrict: "",
  deals: {},
  social: [],
  services: [],
  budget: "",
};

/** Form ke 8 sections (sidebar, progress aur dashboard sab yahi naam use karte hain) */
export const ENROL_SECTIONS = [
  { title: "Personal Information", short: "Personal", text: "Write your details exactly as on your CNIC." },
  { title: "Contact Details & Address", short: "Contact", text: "Your mobile and WhatsApp are used to send you leads." },
  { title: "Educational Qualification", short: "Education", text: "Your highest completed qualification." },
  { title: "Business Information", short: "Business", text: "Fill only if you run or work for a property business.", optional: true },
  {
    title: "Professional Experience",
    short: "Experience",
    text: "Open each one and enter how many deals or projects you have done of each type. Leave it empty if none.",
  },
  { title: "Social Media Accounts", short: "Social", text: "Add links to the accounts you use for your business.", optional: true },
  { title: "Future Business Interests", short: "Interests", text: "Where and in what do you want to grow your business next?" },
  { title: "Declaration", short: "Declaration", text: "Please read and tick before you submit." },
] as const;

/* ---------------- Registration forms A / B / D (PDF ke sections) ---------------- */

export type RegSectionKey = "personal" | "business" | "social" | "experience" | "interests" | "education" | "services" | "socialServices" | "property" | "declaration";
export interface RegSection {
  key: RegSectionKey;
  title: string;
  short: string;
  text: string;
  /** Section ke saath chhota tag: Required, Optional, If applicable */
  tag: "Required" | "Optional" | "If applicable";
  /** Ek hi step me kai hisse (jaise Business + Social Media). Na ho to sirf `key`. */
  parts?: RegSectionKey[];
}

/** Section ke andar kaun kaun se hisse hain */
export const partsOf = (s: RegSection): RegSectionKey[] => s.parts ?? [s.key];

/** Interests + Declaration ek hi (aakhri) step: neeche hi tick aur password, alag page nahi */
const INTERESTS_SEC: RegSection = {
  key: "interests",
  parts: ["interests", "declaration"],
  title: "Future Interests & Declaration",
  short: "Interests & Submit",
  text: "Your future business interests (optional), then read, tick and submit.",
  tag: "Required",
};
const DECL_SEC: RegSection = { key: "declaration", title: "Declaration", short: "Declaration", text: "Please read and tick before you submit.", tag: "Required" };
const EXP_TEXT = "Open each one and enter how many deals or projects you have done of each type. Leave it empty if none.";

export const REG_SECTIONS: Record<"A" | "B" | "C" | "D" | "E", RegSection[]> = {
  // 7 se 4 steps: Business + Social Media ek step, Interests + Education + Declaration ek (aakhri) step
  A: [
    { key: "personal", title: "Personal & Contact Information", short: "Personal & Contact", text: "Write your details exactly as on your CNIC, then how we can reach you.", tag: "Required" },
    {
      key: "business",
      parts: ["business", "social"],
      title: "Business & Social Media",
      short: "Business & Social",
      text: "Fill only if you run or work for a property business. Social media links are optional.",
      tag: "Optional",
    },
    { key: "experience", title: "Professional Experience", short: "Experience", text: EXP_TEXT, tag: "If applicable" },
    {
      key: "interests",
      parts: ["interests", "education", "declaration"],
      title: "Interests, Education & Declaration",
      short: "Interests & Submit",
      text: "Future interests and qualification are optional. Then read, tick and submit.",
      tag: "Required",
    },
  ],
  // 6 se 4 steps: Business + Social Media ek step, Interests + Declaration ek step
  B: [
    { key: "personal", title: "Owner / CEO – Personal & Contact Information", short: "Personal & Contact", text: "Details of the owner, exactly as on the CNIC.", tag: "Required" },
    {
      key: "business",
      parts: ["business", "social"],
      title: "Business Information & Social Media",
      short: "Business & Social",
      text: "Your company details, and its social media links if you have them.",
      tag: "Required",
    },
    { key: "experience", title: "Professional Experience", short: "Experience", text: EXP_TEXT, tag: "If applicable" },
    INTERESTS_SEC,
  ],
  C: [
    { key: "personal", title: "Owner / Director – Personal & Contact Information", short: "Personal & Contact", text: "Details of the owner, exactly as on the CNIC.", tag: "Required" },
    { key: "business", title: "Business Information", short: "Business", text: "Company registration details.", tag: "Required" },
    { key: "experience", title: "Professional Experience", short: "Experience", text: "What you build and your main projects.", tag: "Required" },
    {
      key: "socialServices",
      title: "Services Needed & Social Media",
      short: "Services & Social",
      text: "What do you want Season Marketing to do for you, and your social media links (if any).",
      tag: "Required",
    },
    DECL_SEC,
  ],
  // 6 se 4 steps: Business + Social Media ek step, Interests + Declaration ek step
  D: [
    { key: "personal", title: "Personal & Contact Information", short: "Personal & Contact", text: "Write your details exactly as on your CNIC, then how we can reach you.", tag: "Required" },
    {
      key: "business",
      parts: ["business", "social"],
      title: "Dealership Details & Social Media",
      short: "Business & Social",
      text: "Your dealership details, and its social media links if you have them.",
      tag: "Required",
    },
    { key: "experience", title: "Professional Experience", short: "Experience", text: EXP_TEXT, tag: "If applicable" },
    INTERESTS_SEC,
  ],
  // Investor / Property Owner: chhota form.
  // Owner: 3 steps (Personal, Your Property, Declaration). Investor: 2 steps ("property" step nahi,
  // RegistrationForm role dekh ke hata deta hai).
  E: [
    { key: "personal", title: "Personal & Contact Information", short: "Personal & Contact", text: "Write your details exactly as on your CNIC, then how we can reach you.", tag: "Required" },
    {
      key: "property",
      title: "Your Property",
      short: "Your Property",
      text: "Tell us about the property you want to sell or rent out.",
      tag: "Required",
    },
    {
      key: "interests",
      parts: ["interests", "declaration"],
      title: "What You Are Looking For & Declaration",
      short: "Your Needs & Submit",
      text: "What you are looking for (optional), then read, tick and submit.",
      tag: "Required",
    },
  ],
};

export const DRAFT_KEY = "sm-enrol-draft-v1";

export interface SavedDraft {
  role: string;
  step: number;
  data: EnrolDraft;
  savedAt: number;
  /** Registration forms: "A" | "B" | "D" (purane 8 section form me nahi hota) */
  form?: string;
}

export function loadDraft(): SavedDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as SavedDraft;
    if (!d?.role || !d.data) return null;
    // 14 din se purana draft nahi
    if (Date.now() - (d.savedAt ?? 0) > 14 * 86400000) return null;
    const data = { ...EMPTY_DRAFT, ...d.data };
    data.exp = { ...EMPTY_EXP, ...(d.data.exp ?? {}) };
    data.links = { ...EMPTY_LINKS, ...(d.data.links ?? {}) };
    data.social = Array.isArray(d.data.social) ? d.data.social : [];
    data.roleDetails = d.data.roleDetails && typeof d.data.roleDetails === "object" ? d.data.roleDetails : {};
    data.projects = Array.isArray(d.data.projects) && d.data.projects.length ? d.data.projects.map((p) => ({ ...EMPTY_PROJECT, ...p })) : [EMPTY_PROJECT];
    data.mainProjects =
      Array.isArray(d.data.mainProjects) && d.data.mainProjects.length ? d.data.mainProjects.map((p) => ({ ...EMPTY_MAIN_PROJECT, ...p })) : [EMPTY_MAIN_PROJECT, EMPTY_MAIN_PROJECT];
    const max = d.form === "A" || d.form === "B" || d.form === "C" || d.form === "D" || d.form === "E" ? REG_SECTIONS[d.form].length - 1 : ENROL_SECTIONS.length - 1;
    return { ...d, step: Math.min(Math.max(0, d.step ?? 0), max), data };
  } catch {
    return null;
  }
}

export function saveDraft(d: SavedDraft): boolean {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
    return true;
  } catch {
    // Jagah kam ho to tasveeron ke baghair save karo
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...d, data: { ...d.data, photo: "", cnicFront: "", cnicBack: "" } }));
      return true;
    } catch {
      return false;
    }
  }
}

export function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* ignore */
  }
}