// FILE PATH: lib/constants/listing-docs.ts   (REPLACE)
//
// Listing ke verification documents ka EK source of truth (client + server dono).
// Pure data hai (koi DB / Node import nahi), is liye form aur API route dono yahi use karte hain.
// Rule: admin ke ilawa koi listing in documents ke baghair review ke liye nahi ja sakti.

export const LISTING_DOC_TYPES = [
  "cnic_front",
  "cnic_back",
  "ownership_proof",
  "allotment_letter",
  "authority_letter",
  "utility_bill",
  "agency_license",
  "company_registration",
  "ntn_certificate",
  "approved_map",
  "noc",
  "possession_letter",
  "tax_receipt",
  "other",
] as const;

export type ListingDocType = (typeof LISTING_DOC_TYPES)[number];

export const OWNERSHIP_TYPES = [
  { value: "owner", label: "I am the owner", text: "The property is in my name (or my family's name)." },
  { value: "authorized", label: "I am listing for the owner", text: "I have the owner's written permission to sell or rent it." },
] as const;

export type OwnershipType = (typeof OWNERSHIP_TYPES)[number]["value"];

/** Form me dikhne wale document slots (order = screen par order) */
export const LISTING_DOC_SLOTS: {
  type: ListingDocType;
  label: string;
  hint: string;
  /** "always" = har listing, "authorized" = sirf jab owner ki taraf se list ho, "optional" */
  need: "always" | "authorized" | "ownership" | "optional";
  /** Sirf building (ghar, dukan, factory) ke liye, plot / zameen ke liye nahi */
  buildingOnly?: boolean;
}[] = [
  { type: "cnic_front", label: "CNIC front", hint: "Clear photo, all four corners visible", need: "always" },
  { type: "cnic_back", label: "CNIC back", hint: "Clear photo, all four corners visible", need: "always" },
  {
    type: "ownership_proof",
    label: "Ownership proof",
    hint: "Registry, transfer letter, fard or title deed",
    need: "ownership",
  },
  {
    type: "allotment_letter",
    label: "Allotment letter or file",
    hint: "For society plots and files. Can replace ownership proof",
    need: "ownership",
  },
  {
    type: "authority_letter",
    label: "Authority letter from owner",
    hint: "Signed permission from the owner to list this property",
    need: "authorized",
  },
  { type: "utility_bill", label: "Recent utility bill", hint: "Electricity or gas bill of this property. Helps us verify faster", need: "optional" },
  { type: "possession_letter", label: "Possession letter", hint: "If the society or builder gave you one", need: "optional" },
  { type: "noc", label: "NOC", hint: "NOC from the society or authority", need: "optional" },
  { type: "approved_map", label: "Approved building map", hint: "Map passed by the society or authority", need: "optional", buildingOnly: true },
  { type: "tax_receipt", label: "Property tax receipt", hint: "Latest paid receipt", need: "optional" },
  { type: "other", label: "Any other document", hint: "Anything else that proves your claim", need: "optional" },
];

export const LISTING_DOC_LABEL: Record<string, string> = {
  cnic_front: "CNIC front",
  cnic_back: "CNIC back",
  ownership_proof: "Ownership proof",
  allotment_letter: "Allotment letter or file",
  authority_letter: "Authority letter",
  utility_bill: "Utility bill",
  agency_license: "Agency licence",
  company_registration: "Company registration",
  ntn_certificate: "NTN certificate",
  approved_map: "Approved building map",
  noc: "NOC",
  possession_letter: "Possession letter",
  tax_receipt: "Property tax receipt",
  other: "Other document",
};

/**
 * Kaunse zaroori documents abhi nahi hain (khali array = listing review ke liye ja sakti hai).
 * - CNIC front + back hamesha
 * - Ownership proof YA allotment letter (koi ek)
 * - Owner ki taraf se list ho to authority letter bhi
 */
export function missingListingDocs(docs: readonly { type: string }[], ownershipType?: string): string[] {
  const has = (t: string) => docs.some((d) => d.type === t);
  const missing: string[] = [];
  if (!has("cnic_front")) missing.push("CNIC front");
  if (!has("cnic_back")) missing.push("CNIC back");
  if (!has("ownership_proof") && !has("allotment_letter")) missing.push("Ownership proof or allotment letter");
  if (ownershipType === "authorized" && !has("authority_letter")) missing.push("Authority letter from owner");
  return missing;
}