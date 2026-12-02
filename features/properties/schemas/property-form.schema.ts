import { z } from "zod";
import {
  PROPERTY_TYPES_BY_CATEGORY,
  PROPERTY_CATEGORIES,
} from "@/lib/validations/property.schema";

/**
 * Client-side property form validation.
 * Server-side (Batch 2) se aligned but client-friendly messages.
 * 
 * Note: ye lightweight hai — server phir bhi validate karega.
 */

export const propertyFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(10, "Title must be at least 10 characters")
      .max(150, "Title is too long"),
    description: z
      .string()
      .trim()
      .min(20, "Description must be at least 20 characters")
      .max(5000, "Description is too long"),
    price: z
      .number({ message: "Enter a valid price" })
      .positive("Price must be greater than 0")
      .max(100_000_000_000, "Price is too large"),

    // Geography
    province: z.string().trim().optional(),
    city: z.string().trim().min(1, "City is required"),
    district: z.string().trim().optional(),
    locality: z.string().trim().optional(),
    society: z.string().trim().optional(),
    location: z.string().trim().min(3, "Location is required").max(200),

    // Classification
    category: z.enum(PROPERTY_CATEGORIES),
    type: z.string().trim().min(1, "Property type is required"),
    purpose: z.enum(["For Sale", "For Rent"]),

    // Area
    area: z.string().trim().min(1, "Area is required"),
    areaUnit: z.string().trim().optional(),
    areaValue: z.number().min(0).optional(),

    // Rooms
    beds: z.number().int().min(0).max(100).optional(),
    baths: z.number().int().min(0).max(100).optional(),
    furnishing: z.string().optional(),
    possessionStatus: z.string().optional(),

    // Amenities
    amenities: z.array(z.string()).default([]),

    // Images (final URLs — upload ke baad)
    images: z
      .array(z.string().url("Invalid image URL"))
      .min(1, "At least one image is required")
      .max(20, "Max 20 images"),
  })
  .superRefine((data, ctx) => {
    // category ↔ type
    const allowed = PROPERTY_TYPES_BY_CATEGORY[data.category];
    if (allowed && !allowed.includes(data.type)) {
      ctx.addIssue({
        code: "custom",
        path: ["type"],
        message: `"${data.type}" is not valid for "${data.category}". Allowed: ${allowed.join(", ")}`,
      });
    }

    // plots me beds/baths nahi
    if (data.category === "plots") {
      if (data.beds !== undefined) {
        ctx.addIssue({ code: "custom", path: ["beds"], message: "Beds not applicable for plots" });
      }
      if (data.baths !== undefined) {
        ctx.addIssue({ code: "custom", path: ["baths"], message: "Baths not applicable for plots" });
      }
    }

    // areaUnit diya to areaValue bhi
    if (data.areaUnit && data.areaValue === undefined) {
      ctx.addIssue({ code: "custom", path: ["areaValue"], message: "Area value required when unit is provided" });
    }
  });

export type PropertyFormInput = z.infer<typeof propertyFormSchema>;

/**
 * Helper: form state se API payload banao.
 */
export function buildPropertyPayload(input: {
  title: string;
  description: string;
  price: string | number;
  province?: string;
  city: string;
  district?: string;
  locality?: string;
  society?: string;
  location: string;
  category: string;
  type: string;
  purpose: string;
  area: string;
  areaUnit?: string;
  areaValue?: string | number;
  beds?: string | number;
  baths?: string | number;
  furnishing?: string;
  possessionStatus?: string;
  amenities: string[];
  images: string[];
  verificationDocuments?: Array<{ type: string; url: string }>;
}) {
  return {
    title: input.title.trim(),
    description: input.description.trim(),
    price: Number(input.price),
    province: input.province,
    city: input.city.toLowerCase(),
    district: input.district,
    locality: input.locality,
    society: input.society,
    location: input.location.trim(),
    category: input.category,
    type: input.type.toLowerCase(),
    purpose: input.purpose,
    area: input.area,
    areaUnit: input.areaUnit,
    areaValue: input.areaValue !== undefined ? Number(input.areaValue) : undefined,
    beds: input.beds !== undefined && input.beds !== "" ? Number(input.beds) : undefined,
    baths: input.baths !== undefined && input.baths !== "" ? Number(input.baths) : undefined,
    furnishing: input.furnishing,
    possessionStatus: input.possessionStatus,
    amenities: input.amenities,
    images: input.images,
    verificationDocuments: input.verificationDocuments ?? [],
  };
}