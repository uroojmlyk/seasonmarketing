import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import User from "@/lib/db/models/User";
import { requireRole } from "@/lib/auth/session";
import { apiSuccess, apiServerError } from "@/lib/utils/api-response";

/**
 * GET /api/admin/users
 *
 * Query params:
 *   role            - filter by role
 *   status          - filter by account status
 *   verification    - filter by verificationStatus
 *   q               - search by name/email
 *   page, limit     - pagination
 */

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

export async function GET(req: NextRequest) {
  try {
    await requireRole("super_admin", "moderator");
    await connectDB();

    const { searchParams } = new URL(req.url);
    const role = searchParams.get("role");
    const status = searchParams.get("status");
    const verification = searchParams.get("verification");
    const q = searchParams.get("q");

    const rawLimit = parseInt(searchParams.get("limit") || String(DEFAULT_LIMIT), 10);
    const limit = Math.min(
      Math.max(Number.isNaN(rawLimit) ? DEFAULT_LIMIT : rawLimit, 1),
      MAX_LIMIT
    );
    const rawPage = parseInt(searchParams.get("page") || "1", 10);
    const page = Math.max(Number.isNaN(rawPage) ? 1 : rawPage, 1);
    const skip = (page - 1) * limit;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: any = {};

    if (role) query.role = role;
    if (status) query.status = status;
    if (verification) query.verificationStatus = verification;

    if (q) {
      query.$or = [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
        { phone: { $regex: q, $options: "i" } },
      ];
    }

    const [users, total, verificationPendingCount] = await Promise.all([
      User.find(query)
        .select("-passwordHash -failedLoginAttempts -lockedUntil")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
      User.countDocuments({ verificationStatus: "pending" }),
    ]);

    return apiSuccess({
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      verificationPendingCount,
    });
  } catch (err) {
    return apiServerError(err, "GET_ADMIN_USERS");
  }
}