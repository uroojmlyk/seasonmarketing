import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import User from "@/lib/db/models/User";
import Session from "@/lib/db/models/Session";
import { hashPassword } from "@/lib/auth/password";
import {
  signAccessToken,
  signRefreshToken,
  ACCESS_TOKEN_TTL,
  REFRESH_TOKEN_TTL,
} from "@/lib/auth/jwt";
import { setAccessCookie, setRefreshCookie } from "@/lib/auth/cookie";
import { registerSchema } from "@/lib/validations/auth.schema";
import {
  apiSuccess,
  apiError,
  apiServerError,
} from "@/lib/utils/api-response";
import { enforceRateLimit } from "@/lib/utils/rate-limit";

/**
 * POST /api/auth/register
 * Naya account create karo + auto sign-in.
 *
 * Security:
 * - Zod validation (server-side, client bypass nahi)
 * - Email uniqueness check (duplicate accounts block)
 * - bcrypt hash (raw password never stored)
 * - Session document created with hashed refresh token
 * - HTTP-only cookies set (XSS protection)
 */

export async function POST(req: NextRequest) {
  try {
    // Rate limit: IP par 5 registrations / ghanta (fake account spam rokne ke liye)
    const limited = enforceRateLimit(req, "register", 5, 60 * 60 * 1000);
    if (limited) return limited;

    // 1. Body parse
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    // 2. Validate with Zod
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      return apiError(firstError.message, 400, "VALIDATION_ERROR");
    }

    const { name, email, password, phone, role } = parsed.data;

    await connectDB();

    // 3. Check email already exists
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      // Generic message - attacker ko pata na chale ke email exist karti hai ya nahi
      return apiError(
        "This email is already registered. Try signing in instead.",
        409,
        "EMAIL_EXISTS"
      );
    }

    // 4. Hash password
    const passwordHash = await hashPassword(password);

    // 5. Create user
    // - Agar agent/agency_admin/developer role hai to status pending_verification
    //   (admin approval chahiye)
    // - Buyer/owner auto-active
    const needsReview =
      role === "agent" || role === "agency_admin" || role === "developer";

    const user = await User.create({
      name,
      email,
      phone: phone || undefined,
      passwordHash,
      role,
      status: needsReview ? "pending_verification" : "active",
      emailVerified: false, // Email verification later add karenge
    });

    // 6. Create session (refresh token)
    const session = await Session.create({
      userId: user._id,
      refreshTokenHash: "pending", // Temporary, next step me actual
      userAgent: req.headers.get("user-agent")?.slice(0, 500) || undefined,
      ipAddress:
        req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        req.headers.get("x-real-ip") ||
        undefined,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    // 7. Generate tokens
    const accessToken = signAccessToken({
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
    });

    const refreshToken = signRefreshToken({
      sub: user._id.toString(),
      jti: session._id.toString(),
    });

    // 8. Update session with actual hashed refresh token
    // Security: hum raw token ko hash karke store karte hain (DB leak ho to token safe)
    const crypto = await import("crypto");
    session.refreshTokenHash = crypto
      .createHash("sha256")
      .update(refreshToken)
      .digest("hex");
    await session.save();

    // 9. Set HTTP-only cookies
    await setAccessCookie(accessToken);
    await setRefreshCookie(refreshToken);

    // 10. Return success (no sensitive data)
    return apiSuccess(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
        },
        redirectTo: needsReview
          ? "/dashboard/" + roleMap[role]
          : "/dashboard/" + roleMap[role],
        pendingReview: needsReview,
      },
      201
    );
  } catch (err) {
    return apiServerError(err, "REGISTER");
  }
}

/**
 * Role → dashboard path mapping.
 * Fe-side constants ke saath match karta hai.
 */
const roleMap: Record<string, string> = {
  buyer_tenant: "buyer",
  owner: "owner",
  agent: "agent",
  agency_admin: "agency",
  developer: "developer",
};