// FILE PATH: app/api/auth/register/route.ts   (REPLACE)
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/db/mongodb";
import User from "@/lib/db/models/User";
import Session from "@/lib/db/models/Session";
import { hashPassword } from "@/lib/auth/password";
import { signAccessToken, signRefreshToken } from "@/lib/auth/jwt";
import { setAccessCookie, setRefreshCookie } from "@/lib/auth/cookie";
import { cleanDetails, registerSchema } from "@/lib/validations/auth.schema";
import { ROLE_META, roleHomePath } from "@/lib/auth/role-config";
import { ROLE_FORMS } from "@/lib/auth/role-fields";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { enforceRateLimit } from "@/lib/utils/rate-limit";
import { nestProfile, profileSet } from "@/lib/auth/profile-fields";

/**
 * POST /api/auth/register
 * Naya account (12 public roles me se koi ek) + auto sign-in.
 *
 * Security:
 * - Zod validation server par (client par bharosa nahi)
 * - Sirf public roles; staff / super_admin kabhi sign up se nahi ban sakta
 * - Role details sirf allowlist keys (Mongo key injection nahi)
 * - Enrolment form ke sab fields (office, social, plan, team, 3 agreements)
 * - Documents (photo, CNIC waghera) account banne ke baad /api/account/documents par aate hain
 * - Email, mobile aur CNIC duplicate check
 * - WhatsApp number kisi aur account par pehle se na ho
 * - bcrypt hash, refresh token DB me sha256 hash
 * - HTTP-only cookies
 * - Rate limit: IP par 5 sign ups / ghanta
 * - Naya individual form "enrolment" object bhejta hai: wo profile.enrolment me save hota hai,
 *   aur CNIC sab individuals ke liye lazmi hai.
 */

function fieldError(message: string, field: string, status = 400, code = "VALIDATION_ERROR") {
  return NextResponse.json({ success: false, error: message, code, fieldErrors: { [field]: message } }, { status });
}

export async function POST(req: NextRequest) {
  try {
    const limited = enforceRateLimit(req, "register", 5, 60 * 60 * 1000);
    if (limited) return limited;

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message, code: "VALIDATION_ERROR", fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;

    const cfg = ROLE_FORMS[d.role];
    const meta = ROLE_META[d.role];

    await connectDB();

    // Duplicate checks (enrolment guide: mobile aur CNIC dobara register na ho)
    if (await User.exists({ email: d.email })) {
      return fieldError("This email is already registered. Try signing in instead.", "email", 409, "EMAIL_EXISTS");
    }
    if (await User.exists({ phone: d.phone })) {
      return fieldError("This mobile number is already registered with another account.", "phone", 409, "PHONE_EXISTS");
    }
    if (d.whatsapp !== d.phone && (await User.exists({ $or: [{ phone: d.whatsapp }, { "profile.whatsapp": d.whatsapp }] }))) {
      return fieldError("This WhatsApp number is already linked to another account.", "whatsapp", 409, "PHONE_EXISTS");
    }
    const keepCnic = cfg.cnicRequired || !!d.enrolment;
    if (d.cnic && keepCnic && (await User.exists({ cnic: d.cnic }))) {
      return fieldError("This CNIC is already registered with another account.", "cnic", 409, "CNIC_EXISTS");
    }

    const passwordHash = await hashPassword(d.password);

    const user = await User.create({
      name: d.name,
      email: d.email,
      phone: d.phone,
      passwordHash,
      role: d.role,
      status: meta.needsReview ? "pending_verification" : "active",
      // Enrollment form me CNIC photos nahi hoteen: CNIC number aa gaya to admin ki verification list me jaye
      ...(d.enrolment && d.cnic ? { verificationStatus: "pending" as const } : {}),
      emailVerified: false,
      cnic: keepCnic ? d.cnic : undefined,
      profile: {
        ...nestProfile(profileSet(d.role, d, {}, { extras: true })),
        details: cleanDetails(d.details),
        enrolment: d.enrolment,
        source: d.source,
        referralCode: d.referralCode || undefined,
        whatsappUpdates: d.whatsappUpdates ?? false,
        truthAcceptedAt: new Date(),
        conductAcceptedAt: new Date(),
        termsAcceptedAt: new Date(),
      },
    });

    const session = await Session.create({
      userId: user._id,
      refreshTokenHash: "pending",
      userAgent: req.headers.get("user-agent")?.slice(0, 500) || undefined,
      ipAddress:
        req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || undefined,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    const accessToken = signAccessToken({ sub: user._id.toString(), role: user.role, email: user.email });
    const refreshToken = signRefreshToken({ sub: user._id.toString(), jti: session._id.toString() });

    session.refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex");
    await session.save();

    await setAccessCookie(accessToken);
    await setRefreshCookie(refreshToken);

    return apiSuccess(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
        },
        redirectTo: roleHomePath(user.role),
        pendingReview: meta.needsReview,
      },
      201
    );
  } catch (err) {
    // Race condition me unique index (email) fail ho to saaf message
    if (typeof err === "object" && err && (err as { code?: number }).code === 11000) {
      return apiError("This account already exists. Try signing in instead.", 409, "DUPLICATE");
    }
    return apiServerError(err, "REGISTER");
  }
}