// FILE PATH: lib/auth/roles.ts   (REPLACE)
/**
 * Role helpers (edge-safe: koi Node/DB import nahi).
 * proxy.ts aur /api/auth/refresh dono yahin se use karte hain.
 * Ab sab data lib/auth/role-config.ts se aata hai (ek hi jagah).
 */

import {
  ALL_ROLE_IDS,
  LISTING_ROLE_IDS,
  PARTNER_ROLE_IDS,
  ROLE_META,
  roleHomePath,
} from "@/lib/auth/role-config";

// Role -> dashboard path
export const ROLE_DASHBOARD: Record<string, string> = Object.fromEntries(
  ALL_ROLE_IDS.map((r) => [r, ROLE_META[r].home])
);

// Dashboard path prefix -> allowed roles (proxy.ts isi list se check karta hai)
export const PATH_ACCESS: Array<{ prefix: string; roles: string[] }> = [
  { prefix: "/dashboard/buyer", roles: ["buyer_tenant", "super_admin"] },
  { prefix: "/dashboard/owner", roles: ["owner", "super_admin"] },
  { prefix: "/dashboard/agent", roles: ["agent", "super_admin"] },
  { prefix: "/dashboard/agency", roles: ["agency_admin", "super_admin"] },
  { prefix: "/dashboard/developer", roles: ["developer", "super_admin"] },
  { prefix: "/dashboard/partner", roles: [...PARTNER_ROLE_IDS, "super_admin"] },
  { prefix: "/dashboard/listings", roles: [...LISTING_ROLE_IDS] },
  {
    prefix: "/dashboard/admin",
    roles: ["super_admin", "content_editor", "moderator", "support_officer", "finance_operator"],
  },
];

export function roleHome(role: string | undefined): string {
  return roleHomePath(role);
}

/** Kya ye role is dashboard path ko khol sakta hai */
export function canAccessPath(role: string | undefined, pathname: string): boolean {
  if (!role) return false;
  const rule = PATH_ACCESS.find((r) => pathname === r.prefix || pathname.startsWith(r.prefix + "/"));
  return !rule || rule.roles.includes(role);
}

/**
 * Open-redirect protection.
 * Sirf apni site ka relative path allow hai ("/dashboard/..."),
 * "//evil.com", "/\evil.com", "https://..." sab reject.
 */
export function safeRedirectPath(input: string | null | undefined, fallback = "/dashboard"): string {
  if (!input) return fallback;
  if (!input.startsWith("/")) return fallback;
  if (input.startsWith("//") || input.includes("\\")) return fallback;
  if (/[\u0000-\u001f]/.test(input)) return fallback;
  if (input.startsWith("/api/auth/refresh")) return fallback;
  return input;
}