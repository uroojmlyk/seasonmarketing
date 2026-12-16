// FILE PATH: features/auth/types/auth.types.ts   (REPLACE)
// Roles ab lib/auth/role-config.ts se aate hain (12 public + staff).

import type { PublicRoleId, StaffRoleId } from "@/lib/auth/role-config";

export type PublicRole = PublicRoleId;
export type StaffRole = StaffRoleId;
export type UserRole = PublicRole | StaffRole;

export interface RegisterValues {
  role: PublicRole;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  organisation: string;
  city: string;
  experience: string;
  website: string;
  acceptTerms: boolean;
  marketingConsent: boolean;
}

export type FieldErrors<T> = Partial<Record<keyof T, string>>;