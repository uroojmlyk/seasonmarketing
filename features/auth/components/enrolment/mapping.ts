// FILE PATH: features/auth/components/enrolment/mapping.ts   (REPLACE)
// Enrollment form ka data <-> purane profile fields / preview card.
// Sign up, My Profile, dashboards aur admin sab yahi use karte hain.

import { citiesOf } from "@/lib/constants/pakistan-locations";
import { EXPERIENCE_GROUPS, SOCIAL_FIELDS, type ExperienceKey, type SocialFieldKey } from "@/lib/constants/enrolment-options";
import { normalizeCategory } from "@/lib/constants/registration-forms";
import type { EnrolDraft, ExperienceDraft, LinksDraft } from "./types";
import { EMPTY_DRAFT, EMPTY_EXP, EMPTY_LINKS } from "./types";

/* ---------------- City (form me district hi hai) ---------------- */

/** District se city: district ke naam wala shehar, warna district ka pehla shehar, warna district khud */
export function cityFromDistrict(province: string, district: string): string {
  if (!district) return "";
  const list = citiesOf(province, district);
  if (list.includes(district)) return district;
  const clean = district.replace(/[^A-Za-z .'-]/g, "").trim();
  return list[0] ?? clean;
}

/* ---------------- Social links ---------------- */

/** "www.x.com", "facebook.com/x", "@name" ko poora link banao (purane profile fields ke liye) */
export function toUrl(raw: string, field: SocialFieldKey | string): string | undefined {
  const v = raw.trim();
  if (!v) return undefined;
  if (/^https?:\/\/\S+\.\S+$/i.test(v)) return v;
  if (v.startsWith("@")) {
    const name = v.slice(1).replace(/[^\w.]/g, "");
    if (!name) return undefined;
    // Har platform ka apna @username link
    const handle: Record<string, string> = {
      youtube_linkedin: `https://youtube.com/@${name}`,
      youtube: `https://youtube.com/@${name}`,
      tiktok: `https://tiktok.com/@${name}`,
      x: `https://x.com/${name}`,
      facebook: `https://facebook.com/${name}`,
      linkedin: `https://linkedin.com/in/${name}`,
    };
    return handle[field] ?? `https://instagram.com/${name}`;
  }
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(v.replace(/^www\./i, "www."))) return `https://${v}`;
  return undefined;
}

/** 4 khane -> database ki social list */
export function socialFromLinks(links: LinksDraft): { platform: string; url: string }[] {
  return SOCIAL_FIELDS.map((f) => ({ platform: f.value as string, url: (links[f.value] ?? "").trim() })).filter((s) => s.url);
}

/** Database ki social list -> 4 khane (purane platforms bhi sahi khane me) */
export function linksFromSocial(social?: { platform: string; url: string }[] | null): LinksDraft {
  const out: LinksDraft = { ...EMPTY_LINKS };
  for (const s of social ?? []) {
    const key: SocialFieldKey | undefined =
      s.platform === "facebook"
        ? "facebook"
        : s.platform === "instagram" || s.platform === "tiktok" || s.platform === "instagram_tiktok"
          ? "instagram_tiktok"
          : s.platform === "youtube" || s.platform === "linkedin" || s.platform === "youtube_linkedin"
            ? "youtube_linkedin"
            : s.platform === "website" || s.platform === "x"
              ? "website"
              : undefined;
    if (key && !out[key]) out[key] = s.url;
  }
  return out;
}

/** Social links ko purane profile fields me bhi daalo (sirf jo poora link ban sake) */
export function socialFields(input: LinksDraft | { platform: string; url: string }[]) {
  const links = Array.isArray(input) ? linksFromSocial(input) : input;
  return {
    facebook: toUrl(links.facebook, "facebook"),
    instagramTiktok: toUrl(links.instagram_tiktok, "instagram_tiktok"),
    youtube: toUrl(links.youtube_linkedin, "youtube_linkedin"),
    website: toUrl(links.website, "website"),
  };
}

/* ---------------- Professional experience ---------------- */

/** Draft (strings) -> database (numbers). Khali / 0 wale chhod do. */
export function experiencePayload(exp: ExperienceDraft) {
  const out: Partial<Record<ExperienceKey, Record<string, number>>> = {};
  for (const g of EXPERIENCE_GROUPS) {
    const row: Record<string, number> = {};
    for (const t of g.types) {
      const n = parseInt((exp[g.key]?.[t] ?? "").replace(/\D/g, ""), 10);
      if (n > 0) row[t] = Math.min(n, 100000);
    }
    if (Object.keys(row).length) out[g.key] = row;
  }
  return out;
}

/** Database -> draft (strings) */
export function experienceDraft(saved?: Partial<Record<string, Record<string, number>>> | null): ExperienceDraft {
  const out: ExperienceDraft = { buySell: {}, rent: {}, construction: {} };
  for (const g of EXPERIENCE_GROUPS) {
    for (const [k, v] of Object.entries(saved?.[g.key] ?? {})) if (v) out[g.key][k] = String(v);
  }
  return out;
}

/** Ek group (ya sab) ke total deals / projects */
export function experienceTotal(exp: ExperienceDraft, key?: ExperienceKey): number {
  const keys = key ? [key] : (Object.keys(exp) as ExperienceKey[]);
  return keys.reduce((sum, k) => sum + Object.values(exp[k] ?? {}).reduce((a, v) => a + (parseInt(v, 10) || 0), 0), 0);
}

/** Experience se purane "dealsIn" values (dashboard / search filters ke liye) */
export function dealsInFromExperience(exp: ExperienceDraft): string[] {
  const out = new Set<string>();
  const has = (k: ExperienceKey) => experienceTotal(exp, k) > 0;
  if (has("buySell")) out.add("buy_sell");
  if (has("rent")) out.add("rent");
  const map: Record<string, string> = {
    House: "houses",
    Portion: "houses",
    Room: "houses",
    "Apartment / flat": "apartments",
    Penthouse: "apartments",
    "Plot – residential": "plots",
    "Plot – commercial": "plots",
    "Commercial file": "files",
    Shop: "commercial",
    "Plaza / mall": "commercial",
    Office: "offices",
    "Farm house": "farmhouses",
  };
  for (const k of ["buySell", "rent"] as const) {
    for (const [t, v] of Object.entries(exp[k] ?? {})) if ((parseInt(v, 10) || 0) > 0 && map[t]) out.add(map[t]);
  }
  return Array.from(out);
}

/** Purana form: deals se "dealsIn" */
export function dealsInFrom(deals: EnrolDraft["deals"]): string[] {
  const out = new Set<string>();
  if (deals.buying || deals.selling) out.add("buy_sell");
  if (deals.rent) out.add("rent");
  return Array.from(out);
}

/* ---------------- Saved enrolment (database) ---------------- */

export interface SavedProject {
  name: string;
  developer: string;
  code?: string;
  authorisedFor?: string[];
  unitsSold?: string;
  salesStaff?: string;
  siteOffice?: string;
}

export interface SavedEnrolment {
  version?: number;
  /** Version 3: registration form (A / B / C / D / E) aur asal category */
  form?: string;
  category?: string;
  projects?: SavedProject[] | null;
  otherProjects?: string[] | null;
  /** Form C */
  buildTypes?: string[] | null;
  mainProjects?: { name: string; location?: string; status?: string }[] | null;
  servicesNeeded?: string[] | null;
  fatherName?: string;
  dob?: string;
  district?: string;
  address?: string;
  businessPhone?: string;
  qualification?: { level: string; subject?: string; year?: string } | null;
  business?: {
    name?: string;
    establishedOn?: string;
    yearsExperience?: string;
    email?: string;
    role?: string;
    address?: string;
    workArea?: string;
    phone?: string;
    officeAddress?: string;
    societies?: string[];
    establishedYear?: string;
    city?: string;
    staff?: string;
    /** Business forms (B / C / D): business WhatsApp, optional personal number, office ka province / district */
    whatsapp?: string;
    personalPhone?: string;
    province?: string;
    district?: string;
  } | null;
  deals?: Partial<Record<"buying" | "selling" | "rent" | "construction", string[]>> | null;
  experience?: Partial<Record<ExperienceKey, Record<string, number>>> | null;
  social?: { platform: string; url: string }[] | null;
  interest?: { cities?: string[]; propertyTypes?: string[]; societies?: string[]; budget?: string; types?: string[] } | null;
}

/** Interest type: naya "types", purane users ka "propertyTypes" */
export const interestTypesOf = (e?: SavedEnrolment | null) => (e?.interest?.types?.length ? e.interest.types : e?.interest?.propertyTypes ?? []);

/** Profile (API) se preview card / form ka data */
export function draftFromProfile(p: {
  name: string;
  phone: string | null;
  email: string;
  avatarUrl?: string | null;
  cnicMasked?: string | null;
  business: { whatsapp?: string; province?: string; city?: string; areas?: string; interests?: string[]; enrolment?: SavedEnrolment | null };
}): EnrolDraft {
  const e = p.business.enrolment ?? {};
  const b = e.business ?? {};
  return {
    ...EMPTY_DRAFT,
    photo: p.avatarUrl ?? "",
    name: p.name,
    fatherName: e.fatherName ?? "",
    cnic: p.cnicMasked ?? "",
    dob: e.dob ?? "",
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
    qualYear: e.qualification?.year ?? "",
    bName: b.name ?? "",
    bEstablished: b.establishedOn ?? "",
    bYears: b.yearsExperience ?? "",
    bRole: b.role ?? "",
    bAddress: b.address ?? b.officeAddress ?? "",
    bWorkArea: b.workArea ?? "",
    bSocieties: b.societies ?? [],
    // Purana naam ("Property Consultant") naye naam me
    category: normalizeCategory(e.category) ?? "",
    bEstYear: b.establishedYear ?? "",
    bCity: b.city ?? "",
    bStaff: b.staff ?? "",
    projects: (e.projects ?? []).map((x) => ({
      name: x.name ?? "",
      developer: x.developer ?? "",
      code: x.code ?? "",
      authorisedFor: x.authorisedFor ?? [],
      unitsSold: x.unitsSold ?? "",
      salesStaff: x.salesStaff ?? "",
      siteOffice: x.siteOffice ?? "",
    })),
    otherProjects: e.otherProjects ?? [],
    buildTypes: e.buildTypes ?? [],
    mainProjects: (e.mainProjects ?? []).map((m) => ({ name: m.name ?? "", location: m.location ?? "", status: m.status ?? "" })),
    servicesNeeded: e.servicesNeeded ?? [],
    exp: e.experience ? experienceDraft(e.experience) : EMPTY_EXP,
    links: linksFromSocial(e.social),
    iCities: e.interest?.cities ?? [],
    iSocieties: e.interest?.societies ?? [],
    iTypes: interestTypesOf(e),
    deals: (e.deals ?? {}) as EnrolDraft["deals"],
    social: e.social ?? [],
    services: p.business.interests ?? [],
    budget: e.interest?.budget ?? "",
  };
}