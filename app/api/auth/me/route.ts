import { NextRequest } from "next/server";
import { getSession } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";

/**
 * GET /api/auth/me
 * Current user info.
 *
 * Security:
 * - Requires valid access token (HTTP-only cookie)
 * - Returns only safe user fields
 * - 401 if no session
 */

export async function GET(_req: NextRequest) {
  try {
    const user = await getSession();

    if (!user) {
      return apiError("Not authenticated", 401, "UNAUTHORIZED");
    }

    return apiSuccess({ user });
  } catch (err) {
    return apiServerError(err, "ME");
  }
}