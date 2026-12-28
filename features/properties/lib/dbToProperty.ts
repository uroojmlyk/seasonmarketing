// FILE PATH: features/properties/lib/dbToProperty.ts   (REPLACE)
//
// MongoDB property document ko detail page wali `Property` shape me badalta hai
// (lib/constants/data.ts). Is se real listings bhi wahi professional detail page
// use karti hain jo dummy listings karti hain.

import type { Property } from "@/lib/constants/data";
import { formatPkr } from "@/lib/formatters/currency";
import { SECTOR_LABEL, conditionLabel, sectorOf, type Sector } from "@/lib/constants/listing-options";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = any;

export type DetailProperty = Property & {
  /** Cloudinary/real images. Agar hon to gallery inhi ko use karti hai. */
  images?: string[];
  /** Neeche ki cheezen sirf asli (database) listings me hoti hain */
  descriptionText?: string;
  amenities?: string[];
  videoUrl?: string;
  extraDetails?: [string, string][];
};

const FALLBACK_IMAGE = "/images/house-1.jpg";

function updatedLabel(date?: string | Date): string {
  if (!date) return "Updated recently";
  const diff = Date.now() - new Date(date).getTime();
  const days = Math.max(0, Math.floor(diff / 86_400_000));
  if (days === 0) return "Updated today";
  if (days === 1) return "Updated 1 day ago";
  if (days < 30) return `Updated ${days} days ago`;
  const months = Math.floor(days / 30);
  return `Updated ${months} month${months > 1 ? "s" : ""} ago`;
}

function availabilityOf(doc: Doc): Property["availability"] {
  const ref = doc.lastReconfirmedAt ?? doc.reviewedAt ?? doc.updatedAt;
  if (!ref) return "unknown";
  const days = (Date.now() - new Date(ref).getTime()) / 86_400_000;
  return days <= 30 ? "confirmed" : "stale";
}

export function dbToProperty(doc: Doc): DetailProperty {
  const isRent = doc.purpose === "For Rent";
  const price = Number(doc.price) || 0;
  const priceText = price
    ? `PKR ${formatPkr(price)}${isRent ? " / month" : ""}`
    : "Price on request";

  const images: string[] = Array.isArray(doc.images) ? doc.images.filter(Boolean) : [];
  const locationParts = [doc.society, doc.locality, doc.location].filter(Boolean);
  const location =
    locationParts.length > 0
      ? Array.from(new Set(locationParts)).join(", ")
      : String(doc.city ?? "");

  const areaText =
    doc.area ||
    (doc.areaValue && doc.areaUnit ? `${doc.areaValue} ${doc.areaUnit}` : "Not specified");

  return {
    slug: String(doc.slug ?? doc._id),
    title: String(doc.title ?? "Property"),
    price: priceText,
    priceValue: price,
    location,
    image: images[0] ?? FALLBACK_IMAGE,
    images: images.length ? images : undefined,
    beds: doc.beds ? Number(doc.beds) : undefined,
    baths: doc.baths ? Number(doc.baths) : undefined,
    area: String(areaText),
    purpose: isRent ? "For Rent" : "For Sale",
    intent: isRent ? "rent" : "buy",
    city: String(doc.city ?? "").toLowerCase(),
    category: String(doc.category ?? "homes"),
    type: String(doc.type ?? "house"),
    promoted: Boolean(doc.featured),
    availability: availabilityOf(doc),
    updated: updatedLabel(doc.updatedAt ?? doc.createdAt),
    imageFocus: "center 45%",
    imageTransform: "none",
    isDummy: Boolean(doc.isDummy),
    closed: doc.status === "sold" ? "Sold" : doc.status === "rented" ? "Rented" : undefined,
    lat: typeof doc.lat === "number" ? doc.lat : undefined,
    lng: typeof doc.lng === "number" ? doc.lng : undefined,
    descriptionText: doc.description ? String(doc.description) : undefined,
    amenities: Array.isArray(doc.amenities) ? doc.amenities : [],
    videoUrl: doc.videoUrl ? String(doc.videoUrl) : undefined,
    extraDetails: (
      [
        ["Category", SECTOR_LABEL[(doc.sector as Sector) ?? sectorOf(doc.type)]],
        ["Condition", conditionLabel(doc.propertyCondition)],
        ["Possession", doc.possessionStatus ? (/under|off/i.test(doc.possessionStatus) ? "Not ready yet" : "Ready now") : ""],
        ["Kitchens", doc.kitchens ? String(doc.kitchens) : ""],
        ["Floors", doc.floors ? String(doc.floors) : ""],
        ["Year built", doc.yearBuilt ? String(doc.yearBuilt) : ""],
        ["Furniture", doc.furnishing ? String(doc.furnishing).replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) : ""],
        ["Negotiable", doc.priceNegotiable ? "Yes" : ""],
        ["Advance", doc.installmentAvailable && doc.advanceAmount ? `PKR ${formatPkr(Number(doc.advanceAmount))}` : ""],
        ["Monthly instalment", doc.installmentAvailable && doc.monthlyInstallment ? `PKR ${formatPkr(Number(doc.monthlyInstallment))}` : ""],
        ["Security deposit", doc.securityDeposit ? `PKR ${formatPkr(Number(doc.securityDeposit))}` : ""],
      ] as [string, string][]
    ).filter(([, v]) => v),
  };
}