import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db/mongodb";
import Session from "@/lib/db/models/Session";
import { REFRESH_COOKIE, clearAuthCookies } from "@/lib/auth/cookie";
import { verifyRefreshToken } from "@/lib/auth/jwt";
import { apiSuccess, apiServerError } from "@/lib/utils/api-response";

/**
 * POST /api/auth/logout
 * Sign out — delete session + clear cookies.
 *
 * Security:
 * - Session document deleted from DB (refresh token unusable)
 * - HTTP-only cookies cleared
 * - Even if refresh token is stolen, it's now useless
 * - Always returns success (no info leak about session validity)
 */

export async function POST(_req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;

    // 1. Try to delete session from DB
    if (refreshToken) {
      const payload = verifyRefreshToken(refreshToken);
      if (payload?.jti) {
        await connectDB();
        await Session.deleteOne({ _id: payload.jti });
      }
    }

    // 2. Clear cookies (always — even if DB delete failed)
    await clearAuthCookies();

    // 3. Always return success
    // (Even invalid refresh token ke liye — attacker ko info nahi)
    return apiSuccess({ message: "Signed out successfully." });
  } catch (err) {
    // Still clear cookies even on error
    try {
      await clearAuthCookies();
    } catch {}
    return apiServerError(err, "LOGOUT");
  }
}