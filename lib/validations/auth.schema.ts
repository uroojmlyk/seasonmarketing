import { z } from "zod";
import { ROLES } from "@/lib/db/models/User";

/**
 * Server-side auth validation schemas.
 * Client-side validation already exists (features/auth/schemas/auth.schemas.ts)
 * - ye server-side ka gatekeeper hai. Client kabhi trust nahi.
 */

/* ============================================
   PASSWORD RULES
   ============================================ */

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number");

/* ============================================
   PUBLIC ROLES (self sign-up only)
   ============================================ */

const publicRoles = [
  "buyer_tenant",
  "owner",
  "agent",
  "agency_admin",
  "developer",
] as const;

/* ============================================
   REGISTER
   Role-specific optional fields included.
   Server route decides if they're required (agency_admin needs agencyName, etc.)
   ============================================ */

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{10,15}$/, "Please enter a valid phone number")
    .optional()
    .or(z.literal("")),
  password: passwordSchema,
  role: z.enum(publicRoles, {
    message: "Please choose a valid role",
  }),

  /* ---- Role-specific optional fields ---- */
  agencyName: z
    .string()
    .trim()
    .min(2, "Agency name must be at least 2 characters")
    .max(150)
    .optional(),
  companyName: z
    .string()
    .trim()
    .min(2, "Company name must be at least 2 characters")
    .max(150)
    .optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;

/* ============================================
   LOGIN
   ============================================ */

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;

/* ============================================
   PROFILE COMPLETION
   Agent / Agency / Developer ke business fields.
   Buyers/Owners ke liye optional (sirf profileCompleted flip karna).
   ============================================ */

export const CNIC_REGEX = /^\d{5}-\d{7}-\d$/;
export const NTN_REGEX = /^\d{7}-\d$/;
export const PHONE_REGEX = /^\+?[0-9\s-]{10,15}$/;

export const profileCompletionSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z
    .string()
    .trim()
    .regex(PHONE_REGEX, "Please enter a valid phone number")
    .optional(),

  /* Business identifiers */
  cnic: z
    .string()
    .trim()
    .regex(CNIC_REGEX, "CNIC must be in format 00000-0000000-0")
    .optional(),
  ntn: z
    .string()
    .trim()
    .regex(NTN_REGEX, "NTN must be in format 0000000-0")
    .optional(),
  licenseNumber: z
    .string()
    .trim()
    .min(3, "License number is too short")
    .max(60)
    .optional(),

  /* Agency (for agency_admin) */
  agencyName: z.string().trim().min(2).max(150).optional(),
  agencyCity: z.string().trim().max(60).optional(),
  agencyAddress: z.string().trim().max(300).optional(),

  /* Developer (for developer) */
  companyName: z.string().trim().min(2).max(150).optional(),
});

export type ProfileCompletionInput = z.infer<typeof profileCompletionSchema>;

/* ============================================
   PASSWORD CHANGE
   ============================================ */

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: passwordSchema,
});

export type PasswordChangeInput = z.infer<typeof passwordChangeSchema>;

/* ============================================
   ROLE VALIDATION HELPER
   ============================================ */

export function isValidRole(value: unknown): value is (typeof ROLES)[number] {
  return (
    typeof value === "string" &&
    (ROLES as readonly string[]).includes(value)
  );
}