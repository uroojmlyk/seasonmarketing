// FILE PATH: lib/constants/auth.ts   (REPLACE)
// Roles ka data lib/auth/role-config.ts se aata hai. Ye file purane imports ke liye wahi naam export karti hai.

import type { PublicRole, StaffRole, UserRole } from "@/features/auth/types/auth.types";
import { ALL_ROLE_IDS, PUBLIC_ROLE_IDS, ROLE_META, STAFF_ROLE_IDS } from "@/lib/auth/role-config";

// Re-export types so consumers can import from @/lib/constants/auth
export type { PublicRole, StaffRole, UserRole };

export const OTP_LENGTH = 6;
export const MAX_LOGIN_ATTEMPTS = 5;

export interface RoleOption {
  value: PublicRole;
  label: string;
  urdu: string;
  description: string;
  needsReview: boolean;
}

/** 12 roles, enrolment form ki tarteeb me */
export const PUBLIC_ROLES: RoleOption[] = PUBLIC_ROLE_IDS.map((id) => ({
  value: id,
  label: ROLE_META[id].label,
  urdu: ROLE_META[id].urdu,
  description: ROLE_META[id].examples,
  needsReview: ROLE_META[id].needsReview,
}));

export const ROLE_LABELS = Object.fromEntries(ALL_ROLE_IDS.map((r) => [r, ROLE_META[r].label])) as Record<UserRole, string>;

export const ROLE_HOME = Object.fromEntries(ALL_ROLE_IDS.map((r) => [r, ROLE_META[r].home])) as Record<UserRole, string>;

export const STAFF_ROLES: StaffRole[] = [...STAFF_ROLE_IDS];

export function isStaffRole(role: UserRole): role is StaffRole {
  return (STAFF_ROLES as UserRole[]).includes(role);
}

/** /register?role=... ke chhote naam (enrolment form ke business_type bhi chalte hain) */
const ROLE_QUERY: Record<string, PublicRole> = {
  buyer: "buyer_tenant",
  tenant: "buyer_tenant",
  investor: "buyer_tenant",
  overseas: "buyer_tenant",
  owner: "owner",
  agent: "agent",
  dealer: "agent",
  agency: "agency_admin",
  consultant: "consultant",
  marketing: "marketing_company",
  builder: "developer",
  developer: "developer",
  construction: "contractor",
  contractor: "contractor",
  online: "online_seller",
  manager: "property_manager",
  finance: "finance_legal",
  legal: "finance_legal",
  services: "service_provider",
};

export function parseRoleParam(value?: string): PublicRole {
  return (value && ROLE_QUERY[value.toLowerCase()]) || "buyer_tenant";
}

/** Role param na ho ya ghalat ho to undefined (sign up par user khud chunta hai) */
export function parseRoleParamOptional(value?: string): PublicRole | undefined {
  if (!value) return undefined;
  const v = value.toLowerCase();
  if ((PUBLIC_ROLE_IDS as readonly string[]).includes(v)) return v as PublicRole;
  return ROLE_QUERY[v];
}

export const DEMO_PASSWORD = "Demo@1234";
export const DEMO_ACCOUNTS: { email: string; role: UserRole }[] = [
  { email: "buyer@demo.pk", role: "buyer_tenant" },
  { email: "owner@demo.pk", role: "owner" },
  { email: "agent@demo.pk", role: "agent" },
  { email: "agency@demo.pk", role: "agency_admin" },
  { email: "developer@demo.pk", role: "developer" },
  { email: "editor@demo.pk", role: "content_editor" },
  { email: "moderator@demo.pk", role: "moderator" },
  { email: "support@demo.pk", role: "support_officer" },
  { email: "finance@demo.pk", role: "finance_operator" },
  { email: "admin@demo.pk", role: "super_admin" },
];