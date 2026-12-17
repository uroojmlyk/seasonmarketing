// FILE PATH: features/auth/components/enrolment/mapping.ts   (NEW)
// Naye form ka data <-> purane profile fields / preview card. Sign up, My Profile aur dashboards teeno yahi use karte hain.

import type { EnrolDraft } from "./types";
import { EMPTY_DRAFT } from "./types";

/** Deals se purane "dealsIn" values (dashboard / search ke liye) */
export function dealsInFrom(deals: EnrolDraft["deals"]): string[] {
  const out = new Set<string>();
  if (deals.buying || deals.selling) out.add("buy_sell");
  if (deals.rent) out.add("rent");
  const types = [...(deals.buying ?? []), ...(deals.selling ?? []), ...(deals.rent ?? [])];
  const map: Record<string, string> = {
    House: "houses",
    "Flat / Apartment": "apartments",
    Penthouse: "apartments",
    "Residential plot": "plots",
    "Commercial plot": "plots",
    "Plot file": "files",
    Shop: "commercial",
    Building: "commercial",
    Warehouse: "commercial",
    Factory: "commercial",
    Office: "offices",
    "Farm house": "farmhouses",
    "Agricultural land": "farmhouses",
  };
  types.forEach((t) => map[t] && out.add(map[t]));
  return Array.from(out);
}

/** Social links ko purane profile fields me bhi daalo */
export function socialFields(social: EnrolDraft["social"]) {
  const get = (p: string) => social.find((s) => s.platform === p && s.url.trim())?.url.trim();
  return {
    facebook: get("facebook"),
    instagramTiktok: get("instagram") ?? get("tiktok"),
    youtube: get("youtube"),
    website: get("website"),
  };
}


/** Saved enrolment (database) ki shakal */
export interface SavedEnrolment {
  fatherName?: string;
  district?: string;
  address?: string;
  businessPhone?: string;
  qualification?: { level: string; subject?: string } | null;
  business?: {
    name?: string;
    establishedOn?: string;
    email?: string;
    role?: string;
    address?: string;
    phone?: string;
    officeAddress?: string;
    societies?: string[];
  } | null;
  deals?: Partial<Record<"buying" | "selling" | "rent" | "construction", string[]>> | null;
  social?: { platform: string; url: string }[] | null;
  interest?: { cities?: string[]; propertyTypes?: string[]; societies?: string[]; budget?: string } | null;
}

/** Profile (API) se preview card ka data */
export function draftFromProfile(p: {
  name: string;
  phone: string | null;
  email: string;
  avatarUrl?: string | null;
  cnicMasked?: string | null;
  business: { whatsapp?: string; province?: string; city?: string; interests?: string[]; enrolment?: SavedEnrolment | null };
}): EnrolDraft {
  const e = p.business.enrolment ?? {};
  const b = e.business ?? {};
  return {
    ...EMPTY_DRAFT,
    photo: p.avatarUrl ?? "",
    name: p.name,
    fatherName: e.fatherName ?? "",
    cnic: p.cnicMasked ?? "",
    cnicFront: p.cnicMasked ? "1" : "",
    cnicBack: p.cnicMasked ? "1" : "",
    phone: p.phone ?? "",
    whatsapp: p.business.whatsapp ?? "",
    sameWhatsapp: !p.business.whatsapp || p.business.whatsapp === p.phone,
    email: p.email,
    province: p.business.province ?? "",
    district: e.district ?? "",
    city: p.business.city ?? "",
    address: e.address ?? "",
    qualLevel: e.qualification?.level ?? "",
    qualSubject: e.qualification?.subject ?? "",
    bName: b.name ?? "",
    bEstablished: b.establishedOn ?? "",
    bRole: b.role ?? "",
    deals: (e.deals ?? {}) as EnrolDraft["deals"],
    social: e.social ?? [],
    services: p.business.interests ?? [],
    iCities: e.interest?.cities ?? [],
    iSocieties: e.interest?.societies ?? [],
    iTypes: e.interest?.propertyTypes ?? [],
    budget: e.interest?.budget ?? "",
  };
}