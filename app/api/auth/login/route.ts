import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import User from "@/lib/db/models/User";
import Session from "@/lib/db/models/Session";
import { verifyPassword } from "@/lib/auth/password";
import {
  signAccessToken,
  signRefreshToken,
} from "@/lib/auth/jwt";
import { setAccessCookie, setRefreshCookie } from "@/lib/auth/cookie";
import { loginSchema } from "@/lib/validations/auth.schema";
import {
  apiSuccess,
  apiError,
  apiServerError,
} from "@/lib/utils/api-response";
import { enforceRateLimit } from "@/lib/utils/rate-limit";
import bcrypt from "bcryptjs";

/**
 * POST /api/auth/login
 * Sign in + set cookies.
 *
 * Security:
 * - Generic "invalid credentials" message (no email/password leak)
 * - Brute force protection (5 attempts → 15 min lock)
 * - Suspended account check
 * - Session tracking (IP, user-agent)
 * - Password verify via bcrypt
 */

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

// Timing attack protection: user na milne par bhi bcrypt chalao,
// taake response time se pata na chale ke email registered hai ya nahi
let dummyHashPromise: Promise<string> | null = null;
function getDummyHash(): Promise<string> {
  if (!dummyHashPromise) {
    dummyHashPromise = bcrypt.hash("not-a-real-password-for-timing", 12);
  }
  return dummyHashPromise;
}

export async function POST(req: NextRequest) {
  try {
    // 0. Rate limit: IP par 20 attempts / 15 min
    const limited = enforceRateLimit(req, "login", 20, 15 * 60 * 1000);
    if (limited) return limited;

    // 1. Parse body
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    // 2. Validate
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0].message,
        400,
        "VALIDATION_ERROR"
      );
    }

    const { email, password } = parsed.data;

    // Email par bhi limit: 8 attempts / 15 min (distributed brute force ke khilaf)
    const emailLimited = enforceRateLimit(req, "login-email", 8, 15 * 60 * 1000, email);
    if (emailLimited) return emailLimited;

    await connectDB();

    // 3. Find user with passwordHash (explicit select)
    const user = await User.findOne({ email }).select(
      "+passwordHash +failedLoginAttempts +lockedUntil"
    );

    // GENERIC ERROR - agar user exist nahi karta to bhi "invalid credentials"
    // (attacker ko email existence ka hint nahi milta)
    if (!user) {
      await verifyPassword(password, await getDummyHash());
      return apiError(
        "Email or password is incorrect.",
        401,
        "INVALID_CREDENTIALS"
      );
    }

    // Lock ki muddat khatam ho chuki ho to counter reset karo
    if (user.lockedUntil && user.lockedUntil <= new Date()) {
      user.lockedUntil = undefined;
      user.failedLoginAttempts = 0;
    }

    // 4. Check if account is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingMs = user.lockedUntil.getTime() - Date.now();
      const remainingMin = Math.ceil(remainingMs / 60000);
      return apiError(
        `Account temporarily locked. Try again in ${remainingMin} minute${remainingMin !== 1 ? "s" : ""}.`,
        429,
        "ACCOUNT_LOCKED"
      );
    }

    // 5. Check account status
    if (user.status === "suspended") {
      return apiError(
        "This account has been suspended. Contact support.",
        403,
        "ACCOUNT_SUSPENDED"
      );
    }

    // 6. Verify password
    const isValidPassword = await verifyPassword(password, user.passwordHash);

    if (!isValidPassword) {
      // Increment failed attempts
      user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;

      if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockedUntil = new Date(Date.now() + LOCK_DURATION_MS);
        await user.save();
        return apiError(
          "Too many failed attempts. Account locked for 15 minutes.",
          429,
          "ACCOUNT_LOCKED"
        );
      }

      await user.save();
      return apiError(
        "Email or password is incorrect.",
        401,
        "INVALID_CREDENTIALS"
      );
    }

    // 7. Success - reset failed attempts + lock
    user.failedLoginAttempts = 0;
    user.lockedUntil = undefined;
    user.lastLoginAt = new Date();
    await user.save();

    // 8. Create session
    const session = await Session.create({
      userId: user._id,
      refreshTokenHash: "pending",
      userAgent: req.headers.get("user-agent")?.slice(0, 500) || undefined,
      ipAddress:
        req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        req.headers.get("x-real-ip") ||
        undefined,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    // 9. Generate tokens
    const accessToken = signAccessToken({
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
    });

    const refreshToken = signRefreshToken({
      sub: user._id.toString(),
      jti: session._id.toString(),
    });

    // 10. Hash and store refresh token
    const crypto = await import("crypto");
    session.refreshTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");
    await session.save();

    // 11. Set cookies
    await setAccessCookie(accessToken);
    await setRefreshCookie(refreshToken);

    // 12. Return user info + redirect
    return apiSuccess({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
      redirectTo: roleToDashboard(user.role),
      pendingReview: user.status === "pending_verification",
    });
  } catch (err) {
    return apiServerError(err, "LOGIN");
  }
}

/**
 * Role → dashboard path.
 */
function roleToDashboard(role: string): string {
  const map: Record<string, string> = {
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
  return map[role] || "/dashboard";
}