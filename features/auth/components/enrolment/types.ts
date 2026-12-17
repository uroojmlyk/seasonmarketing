// FILE PATH: features/auth/components/enrolment/types.ts   (REPLACE)
// Individual sign up form ka data (draft me isi shakal me save hota hai).

import type { DealKey } from "@/lib/constants/enrolment-options";

export interface EnrolDraft {
  /* Step 1: Personal information */
  photo: string;
  name: string;
  fatherName: string;
  cnic: string;
  cnicFront: string;
  cnicBack: string;
  phone: string;
  whatsapp: string;
  sameWhatsapp: boolean;
  businessPhone: string;
  email: string;
  province: string;
  district: string;
  city: string;
  address: string;
  qualLevel: string;
  qualSubject: string;
  /** Subject "Other" ho to user ka likha hua */
  qualSubjectText: string;
  /** City "Other" ho to user ka likha hua */
  cityText: string;

  /* Step 2: Business experience */
  bName: string;
  bEstablished: string;
  bEmail: string;
  bRole: string;
  bAddress: string;
  bPhone: string;
  bOffice: string;
  bSocieties: string[];
  deals: Partial<Record<DealKey, string[]>>;
  social: { platform: string; url: string }[];

  /* Step 3: Interests */
  services: string[];
  iCities: string[];
  iSocieties: string[];
  iTypes: string[];
  budget: string;

  /* Finish (password draft me save NAHI hota) */
  agreeTruth: boolean;
  agreeConduct: boolean;
  acceptTerms: boolean;
  whatsappUpdates: boolean;
}

export const EMPTY_DRAFT: EnrolDraft = {
  photo: "",
  name: "",
  fatherName: "",
  cnic: "",
  cnicFront: "",
  cnicBack: "",
  phone: "",
  whatsapp: "",
  sameWhatsapp: true,
  businessPhone: "",
  email: "",
  province: "",
  district: "",
  city: "",
  address: "",
  qualLevel: "",
  qualSubject: "",
  qualSubjectText: "",
  cityText: "",
  bName: "",
  bEstablished: "",
  bEmail: "",
  bRole: "",
  bAddress: "",
  bPhone: "",
  bOffice: "",
  bSocieties: [],
  deals: {},
  social: [],
  services: [],
  iCities: [],
  iSocieties: [],
  iTypes: [],
  budget: "",
  agreeTruth: false,
  agreeConduct: false,
  acceptTerms: false,
  whatsappUpdates: true,
};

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
    return { ...d, data: { ...EMPTY_DRAFT, ...d.data } };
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