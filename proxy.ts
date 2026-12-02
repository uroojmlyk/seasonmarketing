import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
// import { PATH_ACCESS, roleHome } from "@/lib/auth/roles";
import { PATH_ACCESS,roleHome } from "./lib/auth/roles";

/**
 * Proxy (Next.js 16 me middleware ka naya naam).
 *
 * 1. /dashboard/*  -> valid access token + role check
 *    - Access token expire ho gaya lekin refresh token valid hai
 *      => /api/auth/refresh se silently naya access token, user ko sign-in nahi dikhta
 * 2. /sign-in, /register, /forgot-password
 *    - Agar user pehle se logged in hai => seedha uske dashboard par
 * 3. /dashboard (root) => role ke mutabiq sahi dashboard par (server side)
 *
 * `jose` use hota hai (edge compatible). DB check refresh route me hota hai.
 */

const ACCESS_COOKIE = "access_token";
const REFRESH_COOKIE = "refresh_token";
// Refresh route 10 sec ka marker lagata hai, taake agar cookies block hon to infinite loop na bane
const REFRESHED_COOKIE = "auth_refreshed";

const AUTH_PAGES = new Set(["/sign-in", "/register", "/forgot-password"]);

type TokenPayload = { role?: string; sub?: string };

async function verifyToken(
  token: string | undefined,
  secret: string | undefined
): Promise<TokenPayload | null> {
  if (!token || !secret) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
      algorithms: ["HS256"],
    });
    return payload as TokenPayload;
  } catch {
    return null;
  }
}

function goToRefresh(req: NextRequest, next: string) {
  const url = new URL("/api/auth/refresh", req.url);
  url.searchParams.set("next", next);
  return NextResponse.redirect(url);
}

function goToSignIn(req: NextRequest, redirectBack: string) {
  const url = new URL("/sign-in", req.url);
  url.searchParams.set("redirect", redirectBack);
  const res = NextResponse.redirect(url);
  res.cookies.delete(ACCESS_COOKIE);
  res.cookies.delete(REFRESH_COOKIE);
  return res;
}

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const isAuthPage = AUTH_PAGES.has(pathname);
  const isDashboard = pathname.startsWith("/dashboard");

  if (!isAuthPage && !isDashboard) return NextResponse.next();

  const access = await verifyToken(
    req.cookies.get(ACCESS_COOKIE)?.value,
    process.env.JWT_ACCESS_SECRET
  );
  const hasValidAccess = !!access?.role;

  // Refresh token sirf tab check karo jab access valid na ho
  let hasValidRefresh = false;
  const justRefreshed = req.cookies.has(REFRESHED_COOKIE);
  if (!hasValidAccess) {
    const refresh = await verifyToken(
      req.cookies.get(REFRESH_COOKIE)?.value,
      process.env.JWT_REFRESH_SECRET
    );
    hasValidRefresh = !!refresh?.sub;
  }

  /* ---------- Sign-in / Register / Forgot password ---------- */
  if (isAuthPage) {
    if (hasValidAccess) {
      return NextResponse.redirect(new URL(roleHome(access?.role), req.url));
    }
    if (hasValidRefresh && !justRefreshed) {
      return goToRefresh(req, "/dashboard");
    }
    return NextResponse.next();
  }

  /* ---------- Dashboard ---------- */
  if (!hasValidAccess) {
    if (hasValidRefresh && !justRefreshed) {
      return goToRefresh(req, pathname + search);
    }
    return goToSignIn(req, pathname + search);
  }

  const role = access?.role as string;

  // /dashboard (root) => role ke mutabiq dashboard
  if (pathname === "/dashboard" || pathname === "/dashboard/") {
    const home = roleHome(role);
    if (home !== "/dashboard") {
      return NextResponse.redirect(new URL(home, req.url));
    }
    return NextResponse.next();
  }

  // Role check
  const rule = PATH_ACCESS.find((r) => pathname.startsWith(r.prefix));
  if (rule && !rule.roles.includes(role)) {
    return NextResponse.redirect(new URL(roleHome(role), req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/sign-in", "/register", "/forgot-password"],
};