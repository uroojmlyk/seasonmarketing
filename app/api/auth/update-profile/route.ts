import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db/mongodb";
import User from "@/lib/db/models/User";
import Session from "@/lib/db/models/Session";
import { requireAuth } from "@/lib/auth/session";
import { REFRESH_COOKIE } from "@/lib/auth/cookie";
import { verifyRefreshToken } from "@/lib/auth/jwt";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { enforceRateLimit } from "@/lib/utils/rate-limit";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireAuth();

    // Password guessing / abuse rokne ke liye
    const limited = enforceRateLimit(req, "update-profile", 10, 60 * 60 * 1000, user.id);
    if (limited) return limited;

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    await connectDB();
    const dbUser = await User.findById(user.id).select("+passwordHash");

    if (!dbUser) return apiError("User not found", 404);

    // 1. Update Name & Email (if provided)
    if (body.name !== undefined && body.name !== "") {
      if (typeof body.name !== "string") return apiError("Invalid name.", 400);
      const name = body.name.trim();
      if (name.length < 2 || name.length > 100) {
        return apiError("Name must be between 2 and 100 characters.", 400);
      }
      dbUser.name = name;
    }

    if (body.email !== undefined && body.email !== "") {
      if (typeof body.email !== "string") return apiError("Invalid email.", 400);
      const email = body.email.trim().toLowerCase();
      if (email.length > 254 || !EMAIL_RE.test(email)) {
        return apiError("Please enter a valid email address.", 400);
      }
      if (email !== dbUser.email) {
        // Check if email is taken by someone else
        const existing = await User.findOne({ email, _id: { $ne: user.id } })
          .select("_id")
          .lean();
        if (existing) return apiError("Email already in use.", 400);
        dbUser.email = email;
      }
    }

    // 2. Update Password (if provided)
    let passwordChanged = false;
    if (body.newPassword !== undefined && body.newPassword !== "") {
      if (typeof body.newPassword !== "string") return apiError("Invalid password.", 400);
      if (typeof body.currentPassword !== "string" || !body.currentPassword) {
        return apiError("Current password is required to set a new one.", 400);
      }

      const isValid = await verifyPassword(body.currentPassword, dbUser.passwordHash);
      if (!isValid) return apiError("Current password is incorrect.", 401);

      const pw = body.newPassword;
      // Register wali hi policy
      if (
        pw.length < 8 ||
        pw.length > 128 ||
        !/[A-Z]/.test(pw) ||
        !/[a-z]/.test(pw) ||
        !/[0-9]/.test(pw)
      ) {
        return apiError(
          "New password must be 8+ characters with an uppercase letter, a lowercase letter and a number.",
          400
        );
      }

      dbUser.passwordHash = await hashPassword(pw);
      passwordChanged = true;
    }

    await dbUser.save();

    // Password badalne par baqi sab devices ke sessions logout (current session rehta hai)
    if (passwordChanged) {
      const cookieStore = await cookies();
      const refresh = cookieStore.get(REFRESH_COOKIE)?.value;
      const currentJti = refresh ? verifyRefreshToken(refresh)?.jti : undefined;
      await Session.deleteMany({
        userId: dbUser._id,
        ...(currentJti ? { _id: { $ne: currentJti } } : {}),
      });
    }

    // Return safe user object
    return apiSuccess({
      user: {
        id: dbUser._id,
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
      },
    });
  } catch (err) {
    return apiServerError(err, "UPDATE_PROFILE");
  }
}