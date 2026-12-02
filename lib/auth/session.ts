import { cookies } from "next/headers";
import { connectDB } from "@/lib/db/mongodb";
import User, { type Role, type IUser } from "@/lib/db/models/User";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
} from "@/lib/auth/cookie";
import {
  verifyAccessToken,
  verifyRefreshToken,
  type AccessTokenPayload,
} from "@/lib/auth/jwt";
import Session from "@/lib/db/models/Session";

/**
 * Server-side session helpers.
 * - getSession(): Optional — returns user or null
 * - requireAuth(): Throws if no session
 * - requireRole(): Throws if wrong role
 *
 * Ye helpers API routes aur server components dono me use hote hain.
 */

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  status: IUser["status"];
}

/* ============================================
   GET SESSION (optional — returns null)
   ============================================ */

/**
 * Current user from access token.
 * - Verifies JWT signature + expiry
 * - Fetches fresh user from DB (role/status could have changed)
 * - Returns null if any check fails
 */
export async function getSession(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ACCESS_COOKIE)?.value;
    if (!token) return null;

    const payload = verifyAccessToken(token);
    if (!payload) return null;

    await connectDB();
    const user = await User.findById(payload.sub)
      .select("_id email name role status")
      .lean();

    if (!user) return null;

    // Suspended accounts ko turant out kar do (token still valid ho sakta)
    if (user.status === "suspended") return null;

    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      status: user.status,
    };
  } catch {
    return null;
  }
}

/* ============================================
   REQUIRE AUTH (throws if no session)
   ============================================ */

/**
 * Require logged-in user. Throws Response 401 if no session.
 * Use in API routes: `const user = await requireAuth();`
 */
export async function requireAuth(): Promise<SessionUser> {
  const user = await getSession();
  if (!user) {
    throw new AuthError("UNAUTHORIZED", 401, "You must be signed in.");
  }
  return user;
}

/* ============================================
   REQUIRE ROLE (throws if wrong role)
   ============================================ */

/**
 * Require specific role(s). super_admin bypasses all checks.
 * Throws Response 403 if wrong role.
 */
export async function requireRole(
  ...allowedRoles: Role[]
): Promise<SessionUser> {
  const user = await requireAuth();

  // Super admin sab kuch kar sakta
  if (user.role === "super_admin") return user;

  if (!allowedRoles.includes(user.role)) {
    throw new AuthError("FORBIDDEN", 403, "You don't have access to this.");
  }

  return user;
}

/* ============================================
   SESSION VALIDATION (for refresh flow)
   ============================================ */

/**
 * Validate refresh token against DB session.
 * Returns userId if valid, null otherwise.
 * Used by /api/auth/refresh route.
 */
export async function validateRefreshSession(): Promise<{
  userId: string;
  sessionId: string;
} | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(REFRESH_COOKIE)?.value;
    if (!token) return null;

    const payload = verifyRefreshToken(token);
    if (!payload) return null;

    await connectDB();
    const session = await Session.findById(payload.jti).lean();
    if (!session) return null;
    if (session.userId.toString() !== payload.sub) return null;
    if (session.expiresAt < new Date()) return null;

    return {
      userId: payload.sub,
      sessionId: payload.jti,
    };
  } catch {
    return null;
  }
}

/* ============================================
   AUTH ERROR CLASS
   ============================================ */

/**
 * Typed error for auth failures.
 * API routes me caught karke proper status return karte hain.
 */
export class AuthError extends Error {
  code: string;
  status: number;

  constructor(code: string, status: number, message: string) {
    super(message);
    this.name = "AuthError";
    this.code = code;
    this.status = status;
  }
}