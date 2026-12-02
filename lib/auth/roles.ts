/**
 * Role helpers (edge-safe: koi Node/DB import nahi).
 * proxy.ts aur /api/auth/refresh dono yahin se use karte hain.
 */

// Role -> dashboard path
export const ROLE_DASHBOARD: Record<string, string> = {
  buyer_tenant: "/dashboard/buyer",
  owner: "/dashboard/owner",
  agent: "/dashboard/agent",
  agency_admin: "/dashboard/agency",
  developer: "/dashboard/developer",
  content_editor: "/dashboard/admin/content",
  moderator: "/dashboard/admin/verification",
  support_officer: "/dashboard/admin/support",
  finance_operator: "/dashboard/admin/billing",
  super_admin: "/dashboard/admin",
};

// Dashboard path prefix -> allowed roles
export const PATH_ACCESS: Array<{ prefix: string; roles: string[] }> = [
  { prefix: "/dashboard/buyer", roles: ["buyer_tenant", "super_admin"] },
  { prefix: "/dashboard/owner", roles: ["owner", "super_admin"] },
  { prefix: "/dashboard/agent", roles: ["agent", "super_admin"] },
  { prefix: "/dashboard/agency", roles: ["agency_admin", "super_admin"] },
  { prefix: "/dashboard/developer", roles: ["developer", "super_admin"] },
  {
    prefix: "/dashboard/admin",
    roles: [
      "super_admin",
      "content_editor",
      "moderator",
      "support_officer",
      "finance_operator",
    ],
  },
];

export function roleHome(role: string | undefined): string {
  return (role && ROLE_DASHBOARD[role]) || "/dashboard";
}

/**
 * Open-redirect protection.
 * Sirf apni site ka relative path allow hai ("/dashboard/..."),
 * "//evil.com", "/\evil.com", "https://..." sab reject.
 */
export function safeRedirectPath(
  input: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!input) return fallback;
  if (!input.startsWith("/")) return fallback;
  if (input.startsWith("//") || input.includes("\\")) return fallback;
  if (/[\u0000-\u001f]/.test(input)) return fallback;
  if (input.startsWith("/api/auth/refresh")) return fallback;
  return input;
}