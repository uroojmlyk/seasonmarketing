import { cookies } from "next/headers";

/**
 * Cookie utilities.
 * - HTTP-only: JS se read nahi ho sakti (XSS protection)
 * - Secure: production me sirf HTTPS
 * - SameSite=Lax: CSRF protection (top-level navigation allowed)
 * - Path=/ — poori site pe available
 */

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";

const isProd = process.env.NODE_ENV === "production";

/**
 * Access token cookie set karo (15 min).
 */
export async function setAccessCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ACCESS_COOKIE, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 15 * 60, // 15 minutes
  });
}

/**
 * Refresh token cookie set karo (7 days).
 */
export async function setRefreshCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  });
}

/**
 * Access token cookie clear karo (logout).
 */
export async function clearAccessCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ACCESS_COOKIE, "", {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Refresh token cookie clear karo (logout).
 */
export async function clearRefreshCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(REFRESH_COOKIE, "", {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Dono cookies ek saath clear (logout).
 */
export async function clearAuthCookies(): Promise<void> {
  await clearAccessCookie();
  await clearRefreshCookie();
}