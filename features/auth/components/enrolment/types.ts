// FILE PATH: features/auth/components/enrolment/types.ts   (REPLACE)
// Enrollment form (8 sections) ka data. Isi shakal me device par draft save hota hai.
//   1 Personal Information        2 Contact Details & Address   3 Educational Qualification
//   4 Business Information        5 Professional Experience     6 Social Media Accounts
//   7 Future Business Interests   8 Declaration (+ password)

import type { DealKey, ExperienceKey, SocialFieldKey } from "@/lib/constants/enrolment-options";

export type ExperienceDraft = Record<ExperienceKey, Record<string, string>>;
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

export const DRAFT_KEY = "sm-enrol-draft-v1";

export interface SavedDraft {
  role: string;
  step: number;
  data: EnrolDraft;
  savedAt: number;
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
    return { ...d, step: Math.min(Math.max(0, d.step ?? 0), ENROL_SECTIONS.length - 1), data };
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