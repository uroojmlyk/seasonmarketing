// FILE PATH: lib/auth/profile-fields.ts   (REPLACE)
//
// Profile ke fields ko database ke "$set" me badalne ka EK tareeqa.
// Sign up, "My Profile" (user) aur admin edit teeno yahi use karte hain,
// taake koi field ek jagah save ho aur doosri jagah bhool jaye, aisa na ho.

import { ROLE_META, isPublicRoleId } from "@/lib/auth/role-config";
import { ROLE_FORMS, isBusinessRole, showsPlan } from "@/lib/auth/role-fields";
import { ENROLMENT_KEYS, cleanDetails } from "@/lib/validations/auth.schema";

/** Sirf business roles ke text fields (owner / buyer ke liye nahi) */
export const BUSINESS_TEXT_KEYS = [
  "jobRole",
  "officeAddress",
  "mapLink",
  "officeHours",
  "specialities",
  "facebook",
  "instagramTiktok",
  "youtube",
  "website",
  "praNo",
  "reraNo",
] as const;

type Input = Record<string, unknown> & {
  businessName?: string;
  whatsapp?: string;
  province?: string;
  city?: string;
  areas?: string;
  yearsExperience?: string;
  dealsIn?: string[];
  about?: string;
  details?: Record<string, string>;
  languages?: string[];
  interests?: string[];
  plan?: string;
  team?: { name: string; mobile: string; role: string }[];
  teamShareLeads?: boolean;
  enrolment?: Record<string, unknown>;
};

function hasKey(body: unknown, key: string): boolean {
  return typeof body === "object" && body !== null && Object.prototype.hasOwnProperty.call(body, key);
}

/**
 * Parsed (zod) data se `{ "profile.city": "Lahore", ... }` banata hai.
 * - Jo key body me bheji hi nahi, wo change nahi hoti
 * - Jo key bheji lekin khali thi, wo "" ho jati hai (field clear)
 * - Role ke hisab se jo field us role ki nahi, wo ignore
 * `extras` = plan / team (sirf sign up aur admin)
 * `enrolment` = naye sign up form ki details tukron me (dashboard / admin edit). Jo hissa bheja
 *   wahi badalta hai; khali bheja to saaf ho jata hai.
 */
export function profileSet(role: string, d: Input, body: unknown, opts: { extras?: boolean; enrolment?: boolean } = {}): Record<string, unknown> {
  const set: Record<string, unknown> = {};
  if (!isPublicRoleId(role)) return set;

  const cfg = ROLE_FORMS[role];
  const business = isBusinessRole(role);

  const put = (key: string, value: unknown) => {
    if (value !== undefined) set[`profile.${key}`] = value;
    else if (hasKey(body, key)) set[`profile.${key}`] = Array.isArray(value) ? [] : "";
  };

  if (cfg.businessName) put("businessName", d.businessName);
  if (d.whatsapp) set["profile.whatsapp"] = d.whatsapp;
  if (d.province) set["profile.province"] = d.province;
  if (d.city) set["profile.city"] = d.city;
  if (cfg.areas) put("areas", d.areas);
  if (cfg.showExperience) put("yearsExperience", d.yearsExperience);
  if (cfg.showDealsIn && d.dealsIn) set["profile.dealsIn"] = d.dealsIn;
  put("about", d.about);
  if (d.details) set["profile.details"] = cleanDetails(d.details) ?? {};
  if (d.interests) set["profile.interests"] = d.interests;

  if (business) {
    for (const key of BUSINESS_TEXT_KEYS) put(key, d[key]);
    if (d.languages) set["profile.languages"] = d.languages;
  }

  if (opts.enrolment && typeof body === "object" && body !== null && hasKey(body, "enrolment")) {
    const raw = (body as { enrolment?: unknown }).enrolment;
    if (raw && typeof raw === "object") {
      const parsed = d.enrolment ?? {};
      let any = false;
      for (const key of ENROLMENT_KEYS) {
        if (!hasKey(raw, key)) continue;
        set[`profile.enrolment.${key}`] = parsed[key] ?? null;
        any = true;
      }
      // Dashboard naye structure me save karta hai: registration forms (3) wale 3 hi rehte hain, baqi 2
      if (any) set["profile.enrolment.version"] = parsed.version === 3 ? 3 : 2;
    }
  }

  if (opts.extras) {
    if (showsPlan(role) && d.plan) set["profile.plan"] = d.plan;
    if (ROLE_META[role].team) {
      if (d.team) set["profile.team"] = d.team;
      if (typeof d.teamShareLeads === "boolean") set["profile.teamShareLeads"] = d.teamShareLeads;
    }
  }

  return set;
}

/** "$set" ke `profile.x` keys ko nested object me badlo (User.create ke liye) */
export function nestProfile(set: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(set)) {
    if (k.startsWith("profile.") && v !== "" && !(Array.isArray(v) && v.length === 0)) out[k.slice(8)] = v;
  }
  return out;
}