// FILE PATH: lib/validations/project.schema.ts   (UPDATED)
import { z } from "zod";
import {
  PROJECT_BUILD_STATUSES,
  PROJECT_MODERATION_STATUSES,
} from "@/lib/db/models/Project";
import { verificationDocumentSchema } from "@/lib/validations/property.schema";

const httpsUrl = z
  .string()
  .trim()
  .url("Must be a valid URL")
  .max(600, "URL is too long")
  .refine((u) => u.toLowerCase().startsWith("https://"), "URL must be secure (https)");

const amenitiesField = z.array(z.string().trim().min(1).max(60)).max(50, "Too many amenities");

const projectBaseSchema = z.object({
  name: z.string().trim().min(3, "Project name must be at least 3 characters").max(200, "Project name is too long"),
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(5000, "Description is too long"),

  /* Geography */
  province: z.string().trim().max(50).optional(),
  city: z.string().trim().min(2, "City is required").max(60),
  district: z.string().trim().max(80).optional(),
  locality: z.string().trim().max(120).optional(),
  location: z.string().trim().min(3, "Location is required").max(200),
  lat: z.number().min(-90).max(90).optional(),        // NEW
  lng: z.number().min(-180).max(180).optional(),      // NEW

  /* Build status & unit type */
  status: z.enum(PROJECT_BUILD_STATUSES, { message: "Invalid build status" }),
  unitType: z.string().trim().min(2, "Unit type is required").max(60),  // NEW

  /* Units & price */
  totalUnits: z.number({ message: "Total units must be a number" }).int().min(1).max(100_000),
  soldUnits: z.number().int().min(0).max(100_000).optional(),
  startingPrice: z.number({ message: "Starting price must be a number" }).positive().max(100_000_000_000),

  /* Key dates */
  launchDate: z.coerce.date().optional(),       // NEW
  possessionDate: z.coerce.date().optional(),   // NEW

  /* Media */
  images: z.array(httpsUrl).max(20, "Max 20 images").default([]),
  brochureUrl: httpsUrl.optional(),

  /* Amenities */
  amenities: amenitiesField.default([]),

  /* Verification docs */
  verificationDocuments: z.array(verificationDocumentSchema).max(10).default([]),

  /* Slug override */
  slug: z.string().trim().min(3).max(120).regex(/^[a-z0-9-]+$/).optional(),
});

export const projectCreateSchema = projectBaseSchema.superRefine((data, ctx) => {
  if (data.soldUnits !== undefined && data.soldUnits > data.totalUnits) {
    ctx.addIssue({ code: "custom", path: ["soldUnits"], message: "Sold units cannot exceed total units" });
  }
});

export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;

export const projectUpdateSchema = projectBaseSchema.partial().extend({
  amenities: amenitiesField.optional(),
  images: z.array(httpsUrl).max(20).optional(),
  verificationDocuments: z.array(verificationDocumentSchema).max(10).optional(),
});

export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;

export const projectModerationSchema = z
  .object({
    moderationStatus: z.enum(["approved", "rejected", "paused"], { message: "Invalid moderation status" }),
    rejectionReason: z.string().trim().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.moderationStatus === "rejected" && !data.rejectionReason?.trim()) {
      ctx.addIssue({ code: "custom", path: ["rejectionReason"], message: "Rejection reason is required when rejecting a project" });
    }
  });

export type ProjectModerationInput = z.infer<typeof projectModerationSchema>;

export const projectSoldUnitsSchema = z.object({
  soldUnits: z.number().int().min(0).max(100_000),
});

export { PROJECT_MODERATION_STATUSES };