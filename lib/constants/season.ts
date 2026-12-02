// FILE PATH: lib/constants/season.ts   (NEW)
//
// Season Marketing ki trust details. Jab real numbers mil jayen to sirf yahan bharo,
// har society page (trust strip, footer, JSON-LD) khud update ho jayega.
// Khali string = page par wo item dikhaya hi nahi jata (guideline: jo number Season ke paas nahi, wo kabhi nahi dikhana).

import { SITE } from "@/lib/constants/site";

export const SEASON = {
  legalName: "Season Marketing Services (Private) Limited",
  website: "https://www.seasonmarketing.com.pk",
  email: SITE.email,
  phone: SITE.phone,
  phoneHref: SITE.phoneHref,
  // WhatsApp number digits only, country code ke sath (abhi SITE.phone ka placeholder)
  whatsapp: "923405728128",
  hours: SITE.supportHours,
  office: SITE.address,

  // Jab mil jayen to bharo:
  agentRegNo: "", // e.g. "RERA-1234"
  secpNo: "", // SECP company number
  googleReviewsUrl: "", // Google Business Profile link
} as const;

export function whatsappLink(message: string): string {
  return `https://wa.me/${SEASON.whatsapp}?text=${encodeURIComponent(message)}`;
}