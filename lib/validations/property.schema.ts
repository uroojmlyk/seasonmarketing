// FILE PATH: lib/validations/property.schema.ts   (REPLACE)
import { z } from "zod";
import { LISTING_DOC_TYPES } from "@/lib/constants/listing-docs";
import { CONDITION_VALUES, MAX_PHOTOS, PK_BOUNDS, SECTORS, TYPES_BY_SECTOR, isVideoUrl } from "@/lib/constants/listing-options";
import {
  PROPERTY_PURPOSES,
  PROPERTY_AREA_UNITS,
  PROPERTY_LISTING_SOURCES,
} from "@/lib/db/models/Property";

/**
 * Property listing validation (server side).
 *
 * Design decisions:
 * - Har field par length limits (DB bloat / abuse se bachne ke liye).
 * - `images`/`documents` sirf https URLs (javascript: / data: URLs reject).
 * - `category` + `type` cross-validated: plots me "room" accept nahi hoga.
 * - `area` string + `areaUnit` + `areaValue` consistent rehna chahiye.
 * - Server-side fields (ownerId, status, listingSource, reviewedBy, views) client se
 *   accept nahi hote — woh route handler set karta hai.
 */

/* ============================================
   SHARED HELPERS
   ============================================ */

const httpsUrl = z
  .string()
  .trim()
  .url("Must be a valid URL")
  .max(600, "URL is too long")
  .refine(
    (u) => u.toLowerCase().startsWith("https://"),
    "URL must be secure (https)"
  );

// Property images: https URL ya site ke apne path (e.g. "/images/house-1.jpg")
const imageUrl = z
  .string()
  .trim()
  .max(600, "URL is too long")
  .refine((u) => {
    if (u.startsWith("/") && !u.startsWith("//")) return true;
    try {
      return new URL(u).protocol === "https:";
    } catch {
      return false;
    }
  }, "Image must be a secure (https) URL");

const amenitiesField = z
  .array(z.string().trim().min(1).max(60))
  .max(50, "Too many amenities");

/* ============================================
   CATEGORY ↔ TYPE MATRIX
   Category determines which types are valid.
   ============================================ */

export const PROPERTY_CATEGORIES = ["homes", "plots", "commercial"] as const;
export type PropertyCategory = (typeof PROPERTY_CATEGORIES)[number];

/**
 * Allowed (category, type) pairs.
 * Ye list dropdowns + validation dono me use hogi (single source of truth).
 */
/** Listing form ke sab types (lib/constants/listing-options.ts), unki category ke hisab se */
const formTypes = (category: PropertyCategory) =>
  SECTORS.flatMap((s) => TYPES_BY_SECTOR[s]).filter((t) => t.category === category).map((t) => t.value);

export const PROPERTY_TYPES_BY_CATEGORY: Record<
  PropertyCategory,
  readonly string[]
> = {
  homes: [
    ...formTypes("homes"),
    "house",
    "flat",
    "apartment",
    "upper-portion",
    "lower-portion",
    "portion",
    "penthouse",
    "farm-house",
    "room",
    // Dropdown (underscore) values, form yehi bhejta hai
    "upper_portion",
    "lower_portion",
    "farm_house",
  ],
  plots: [
    ...formTypes("plots"),
    "residential-plot",
    "commercial-plot",
    "agricultural-land",
    "plot",
    // Dropdown (underscore) values, form yehi bhejta hai
    "residential_plot",
    "commercial_plot",
    "agricultural_land",
    "plot_file",
    "plot_form",
  ],
  commercial: [...formTypes("commercial"), "shop", "office", "warehouse", "building", "factory", "showroom"],
};

/* ============================================
   VERIFICATION DOCUMENT SCHEMA (nested)
   ============================================ */

// lib/constants/listing-docs.ts se (form aur server ek hi list use karte hain)
export const VERIFICATION_DOC_TYPES = LISTING_DOC_TYPES;

export type VerificationDocType = (typeof VERIFICATION_DOC_TYPES)[number];

export const verificationDocumentSchema = z.object({
  type: z.enum(VERIFICATION_DOC_TYPES, {
    message: "Invalid document type",
  }),
  url: httpsUrl,
  uploadedAt: z.coerce.date().optional(),
});

export type VerificationDocumentInput = z.infer<typeof verificationDocumentSchema>;

/* ============================================
   GEOGRAPHY
   ============================================ */

const provinceField = z
  .string()
  .trim()
  .min(2, "Province is required")
  .max(50, "Province name too long")
  .optional();

const districtField = z.string().trim().max(80).optional();
const localityField = z.string().trim().max(120).optional();
const societyField = z.string().trim().max(120).optional();

/* ============================================
   CREATE SCHEMA
   ============================================ */

const propertyBaseSchema = z
  .object({
    /* -------- Core -------- */
    title: z
      .string()
      .trim()
      .min(10, "Title must be at least 10 characters")
      .max(150, "Title is too long"),
    description: z
      .string()
      .trim()
      .min(20, "Description must be at least 20 characters")
      .max(5000, "Description is too long (max 5000 characters)"),
    price: z
      .number({ message: "Price must be a number" })
      .positive("Price must be greater than 0")
      .max(100_000_000_000, "Price is too large"), // 100 billion PKR — practical cap

    /* -------- Geography -------- */
    province: provinceField,
    city: z.string().trim().min(2, "City is required").max(60, "City name is too long"),
    district: districtField,
    locality: localityField,
    society: societyField,
    location: z
      .string()
      .trim()
      .min(3, "Location is required")
      .max(200, "Location is too long"),

    /* -------- Classification -------- */
    category: z.enum(PROPERTY_CATEGORIES, {
      message: "Category must be homes, plots or commercial",
    }),
    type: z.string().trim().min(2).max(60),
    sector: z.enum(SECTORS).optional(),
    purpose: z.enum(PROPERTY_PURPOSES, {
      message: "Purpose must be For Sale or For Rent",
    }),

    /* -------- Area -------- */
    area: z.string().trim().min(1, "Area is required").max(60, "Area is too long"),
    areaUnit: z.enum(PROPERTY_AREA_UNITS).optional(),
    areaValue: z.number().min(0).max(10_000_000).optional(),

    /* -------- Rooms / Features -------- */
    beds: z.number().int().min(0).max(100).optional(),
    baths: z.number().int().min(0).max(100).optional(),
    // Label values aur dropdown values dono accept (PropertyForm dropdown values bhejta hai)
    furnishing: z
      .enum([
        "Furnished",
        "Semi-Furnished",
        "Unfurnished",
        "furnished",
        "semi_furnished",
        "unfurnished",
      ])
      .optional(),
    possessionStatus: z
      .enum([
        "Ready",
        "Under Construction",
        "Off-Plan",
        "ready",
        "under_construction",
        "newly_built",
        "old",
      ])
      .optional(),

    propertyCondition: z
      .string()
      .refine((v) => CONDITION_VALUES.includes(v), "Choose the property condition")
      .optional(),

    /* -------- Map pin -------- */
    lat: z.number().min(PK_BOUNDS.minLat, "The map pin must be in Pakistan").max(PK_BOUNDS.maxLat, "The map pin must be in Pakistan").optional(),
    lng: z.number().min(PK_BOUNDS.minLng, "The map pin must be in Pakistan").max(PK_BOUNDS.maxLng, "The map pin must be in Pakistan").optional(),

    /** "Ghalat maloomat ki zimmedari meri hai". Admin ke ilawa sab ke liye zaroori (route check karta hai) */
    declarationAccepted: z.boolean().optional(),

    /* -------- Professional fields -------- */
    ownershipType: z.enum(["owner", "authorized"]).optional(),
    block: z.string().trim().max(80).optional(),
    unitNumber: z.string().trim().max(40).optional(),
    kitchens: z.number().int().min(0).max(20).optional(),
    floors: z.number().int().min(0).max(100).optional(),
    yearBuilt: z.number().int().min(1900).max(2100).optional(),
    priceNegotiable: z.boolean().optional(),
    installmentAvailable: z.boolean().optional(),
    advanceAmount: z.number().min(0).max(100_000_000_000).optional(),
    monthlyInstallment: z.number().min(0).max(100_000_000_000).optional(),
    installmentMonths: z.number().int().min(0).max(600).optional(),
    securityDeposit: z.number().min(0).max(100_000_000_000).optional(),
    availableFrom: z.coerce.date().optional(),
    videoUrl: z
      .string()
      .trim()
      .max(400)
      .refine(isVideoUrl, "Video must be uploaded here, or be a YouTube, Facebook, Instagram, TikTok or Vimeo link")
      .optional(),

    /* -------- Amenities / Media -------- */
    amenities: amenitiesField.default([]),
    images: z
      .array(imageUrl)
      .min(1, "At least one image is required")
      .max(MAX_PHOTOS, `You can upload a maximum of ${MAX_PHOTOS} images`),

    /* -------- Verification Documents -------- */
    verificationDocuments: z
      .array(verificationDocumentSchema)
      .max(16, "Too many verification documents")
      .default([]),

    /* -------- Optional: linkage (advanced) -------- */
    projectId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid project ID")
      .optional(),

    /* -------- Optional slug override (admin) -------- */
    slug: z
      .string()
      .trim()
      .min(3)
      .max(120)
      .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, hyphens")
      .optional(),
  });

export const propertySchema = propertyBaseSchema
  .superRefine((data, ctx) => {
    /* ---- 1. category ↔ type must match ---- */
    const allowed = PROPERTY_TYPES_BY_CATEGORY[data.category];
    if (!allowed.includes(data.type)) {
      ctx.addIssue({
        code: "custom",
        path: ["type"],
        message: `"${data.type}" is not valid for category "${data.category}". Allowed: ${allowed.join(", ")}`,
      });
    }

    /* ---- 2. area consistency ---- */
    if (data.areaUnit && data.areaValue === undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["areaValue"],
        message: "areaValue is required when areaUnit is provided",
      });
    }

    /* ---- 3. beds/baths not applicable to plots ---- */
    if (data.category === "plots") {
      if (data.beds !== undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["beds"],
          message: "Beds are not applicable for plots",
        });
      }
      if (data.baths !== undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["baths"],
          message: "Baths are not applicable for plots",
        });
      }
    }

    /* ---- 4. sale properties need price > 0 (already covered) ---- */
    /* ---- 5. verification docs for non-admin sources handled at route level ---- */
  });

export type PropertyInput = z.infer<typeof propertySchema>;

/* ============================================
   UPDATE SCHEMA (PATCH)
   Har field optional. Amenities optional but if present must be array.
   ============================================ */

export const propertyUpdateSchema = propertyBaseSchema.partial().extend({
  amenities: amenitiesField.optional(),
  verificationDocuments: z
    .array(verificationDocumentSchema)
    .max(16)
    .optional(),
});

export type PropertyUpdateInput = z.infer<typeof propertyUpdateSchema>;

/* ============================================
   STATUS UPDATE (admin approve / reject)
   ============================================ */

export const propertyStatusUpdateSchema = z
  .object({
    status: z.enum(["approved", "rejected", "sold", "rented", "paused"], {
      message: "Invalid status",
    }),
    rejectionReason: z.string().trim().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.status === "rejected" && !data.rejectionReason?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["rejectionReason"],
        message: "Rejection reason is required when rejecting a listing",
      });
    }
  });

export type PropertyStatusUpdateInput = z.infer<typeof propertyStatusUpdateSchema>;

/* ============================================
   RECONFIRM (owner says listing still live)
   ============================================ */

export const propertyReconfirmSchema = z.object({
  confirmed: z.boolean(),
});

/* ============================================
   LISTING SOURCE (internal type for routes)
   ============================================ */

export const listingSourceSchema = z.enum(PROPERTY_LISTING_SOURCES);
export type ListingSourceInput = z.infer<typeof listingSourceSchema>;