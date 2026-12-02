import { z } from "zod";
import { VERIFICATION_STATUSES } from "@/lib/db/models/User";
import { verificationDocumentSchema } from "@/lib/validations/property.schema";

/**
 * Verification (identity / authority) workflows.
 * PDF: ADM-03 Verification Desk.
 */

/* ============================================
   USER SUBMITS DOCUMENTS
   ============================================ */

export const verificationSubmitSchema = z.object({
  documents: z
    .array(verificationDocumentSchema)
    .min(1, "At least one document is required")
    .max(10, "Too many documents"),
  note: z.string().trim().max(1000).optional(),
});

export type VerificationSubmitInput = z.infer<typeof verificationSubmitSchema>;

/* ============================================
   ADMIN REVIEW
   ============================================ */

export const verificationReviewSchema = z
  .object({
    status: z.enum(["verified", "rejected"], {
      message: "Status must be verified or rejected",
    }),
    rejectionReason: z.string().trim().max(1000).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.status === "rejected" && !data.rejectionReason?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["rejectionReason"],
        message: "Rejection reason is required when rejecting verification",
      });
    }
  });

export type VerificationReviewInput = z.infer<typeof verificationReviewSchema>;

/* ============================================
   RE-EXPORT statuses for UI dropdowns
   ============================================ */

export { VERIFICATION_STATUSES };