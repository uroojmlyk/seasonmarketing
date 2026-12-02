import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "crypto";
import { connectDB } from "@/lib/db/mongodb";
import User from "@/lib/db/models/User";
import Session from "@/lib/db/models/Session";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
} from "@/lib/auth/cookie";
import { signAccessToken, verifyRefreshToken } from "@/lib/auth/jwt";
// import { roleHome, safeRedirectPath } from "@/lib/auth/roles";
import { roleHome,safeRedirectPath } from "@/lib/auth/roles";
import { enforceRateLimit } from "@/lib/utils/rate-limit";

/**
 * /api/auth/refresh
 *
 * Access token (15 min) expire hone par refresh token (7 din) se naya access token deta hai,
 * taake user ko dobara form se sign in na karna pare.
 *
 * - GET  ?next=/dashboard/...  => proxy.ts yahan bhejta hai, cookie set karke wapas redirect
 * - POST                       => client (useAuth) silently refresh karta hai
 *
 * Security:
 * - Refresh JWT signature + DB session + token hash match (timing safe)
 * - Session expiry aur user status (suspended) check
 * - Fail par dono cookies clear (loop nahi banta)
 * - `next` sirf same-site relative path (open redirect band)
 */

const isProd = process.env.NODE_ENV === "production";
const REFRESHED_COOKIE = "auth_refreshed";

type Result =
  | { ok: true; accessToken: string; role: string }
  | { ok: false };

async function refreshSession(req: NextRequest): Promise<Result> {
  const token = req.cookies.get(REFRESH_COOKIE)?.value;
  if (!token) return { ok: false };

  const payload = verifyRefreshToken(token);
  if (!payload?.jti || !payload.sub) return { ok: false };

  await connectDB();

  const session = await Session.findById(payload.jti)
    .select("+refreshTokenHash userId expiresAt")
    .lean();
  if (!session) return { ok: false };
  if (session.userId.toString() !== payload.sub) return { ok: false };
  if (session.expiresAt < new Date()) return { ok: false };

  // Token hash match (timing safe)
  const incoming = createHash("sha256").update(token).digest();
  const stored = Buffer.from(session.refreshTokenHash || "", "hex");
  if (stored.length !== incoming.length || !timingSafeEqual(incoming, stored)) {
    return { ok: false };
  }

  const user = await User.findById(payload.sub)
    .select("_id email role status")
    .lean();
  if (!user || user.status === "suspended") {
    await Session.deleteOne({ _id: payload.jti });
    return { ok: false };
  }

  const accessToken = signAccessToken({
    sub: user._id.toString(),
    role: user.role,
    email: user.email,
  });

  return { ok: true, accessToken, role: user.role };
}

function setAccessOn(res: NextResponse, accessToken: string) {
  res.cookies.set(ACCESS_COOKIE, accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 15 * 60,
  });
  // Loop protection marker (10 sec)
  res.cookies.set(REFRESHED_COOKIE, "1", {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 10,
  });
}

function clearAuthOn(res: NextResponse) {
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE]) {
    res.cookies.set(name, "", {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }
}

export async function GET(req: NextRequest) {
  const limited = enforceRateLimit(req, "refresh", 60, 60 * 1000);
  if (limited) return limited;

  const nextParam = req.nextUrl.searchParams.get("next");

  try {
    const result = await refreshSession(req);

    if (!result.ok) {
      const url = new URL("/sign-in", req.url);
      const safeNext = safeRedirectPath(nextParam, "");
      if (safeNext && safeNext !== "/dashboard") {
        url.searchParams.set("redirect", safeNext);
      }
      const res = NextResponse.redirect(url);
      clearAuthOn(res);
      return res;
    }

    let dest = safeRedirectPath(nextParam, "/dashboard");
    if (dest === "/dashboard") dest = roleHome(result.role);

    const res = NextResponse.redirect(new URL(dest, req.url));
    setAccessOn(res, result.accessToken);
    return res;
  } catch (err) {
    console.error("[REFRESH_GET]", err);
    const res = NextResponse.redirect(new URL("/sign-in", req.url));
    clearAuthOn(res);
    return res;
  }
}

export async function POST(req: NextRequest) {
  const limited = enforceRateLimit(req, "refresh", 60, 60 * 1000);
  if (limited) return limited;

  try {
    const result = await refreshSession(req);

    if (!result.ok) {
      const res = NextResponse.json(
        { success: false, error: "Session expired. Please sign in again.", code: "UNAUTHORIZED" },
        { status: 401 }
      );
      clearAuthOn(res);
      return res;
    }

    const res = NextResponse.json({ success: true, data: { refreshed: true } });
    setAccessOn(res, result.accessToken);
    return res;
  } catch (err) {
    console.error("[REFRESH_POST]", err);
    return NextResponse.json(
      { success: false, error: "Something went wrong. Please try again.", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}