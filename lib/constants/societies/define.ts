// FILE PATH: lib/constants/societies/define.ts   (NEW)
//
// Har society file isi se banti hai: meta registry se aata hai, baqi detail us file me.

import type { Society, SocietyMeta } from "./types";
import { getSocietyMeta } from "./registry";

export function defineSociety(slug: string, detail: Omit<Society, keyof SocietyMeta>): Society {
  const meta = getSocietyMeta(slug);
  if (!meta) throw new Error(`Society "${slug}" registry me nahi hai (lib/constants/societies/registry.ts)`);
  return { ...meta, ...detail };
}

/** Sab societies ke liye common booking documents */
export const STANDARD_DOCUMENTS = [
  "Two passport-size photographs",
  "Two CNIC copies (NICOP for overseas)",
  "CNIC copy of next of kin",
  "Payment proof",
];