// FILE PATH: app/api/admin/users/route.ts   (REPLACE)
import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import User from "@/lib/db/models/User";
import { requireRole } from "@/lib/auth/session";
import { isRoleId } from "@/lib/auth/role-config";
import { apiSuccess, apiServerError } from "@/lib/utils/api-response";

/**
 * GET /api/admin/users
 *
 * Query params:
 *   role     - kisi ek role ke users
 *   status   - all | waiting | active | verified | rejected | suspended | blocked | pending_verification
 *   q        - naam, email, mobile, business name ya city me search
 *   sort     - newest (default) | oldest | name
 *   page, limit (max 100)
 *
 * Saath me counts (stats cards aur Roles view ke liye): total, waiting, verified,
 * rejected, suspended, blocked aur har role ke kitne users.
 *
 * Security: sirf super_admin / moderator. Search text regex ke liye escape hota hai
 * (pehle seedha regex me jata tha, jis se ajeeb patterns server slow kar sakte the).
 */

const DEFAULT_LIMIT = 25;
const MAX_LIMIT = 100;

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const WAITING = { $or: [{ status: "pending_verification" }, { verificationStatus: "pending" }] };

function statusQuery(status: string | null): Record<string, unknown> {
  switch (status) {
    case "waiting":
      return WAITING;
    case "verified":
      return { verificationStatus: "verified" };
    case "rejected":
      return { verificationStatus: "rejected" };
    case "active":
    case "suspended":
    case "blocked":
    case "pending_verification":
      return { status };
    default:
      return {};
  }
}

export async function GET(req: NextRequest) {
  try {
    await requireRole("super_admin", "moderator");
    await connectDB();

    const { searchParams } = new URL(req.url);
    const role = searchParams.get("role");
    const status = searchParams.get("status");
    const q = (searchParams.get("q") ?? "").trim().slice(0, 80);
    const sortKey = searchParams.get("sort");

    const rawLimit = parseInt(searchParams.get("limit") || String(DEFAULT_LIMIT), 10);
    const limit = Math.min(Math.max(Number.isNaN(rawLimit) ? DEFAULT_LIMIT : rawLimit, 1), MAX_LIMIT);
    const rawPage = parseInt(searchParams.get("page") || "1", 10);
    const page = Math.max(Number.isNaN(rawPage) ? 1 : rawPage, 1);

    const and: Record<string, unknown>[] = [];
    if (role && isRoleId(role)) and.push({ role });
    const sq = statusQuery(status);
    if (Object.keys(sq).length) and.push(sq);
    if (q) {
      const rx = { $regex: escapeRegex(q), $options: "i" };
      and.push({
        $or: [{ name: rx }, { email: rx }, { phone: rx }, { "profile.businessName": rx }, { "profile.city": rx }, { "profile.whatsapp": rx }],
      });
    }
    const query = and.length ? { $and: and } : {};

    const sort: Record<string, 1 | -1> =
      sortKey === "oldest" ? { createdAt: 1 } : sortKey === "name" ? { name: 1 } : { createdAt: -1 };

    const [users, total, facets] = await Promise.all([
      User.find(query)
        .select("name email phone role status verificationStatus avatarUrl createdAt lastLoginAt profile.businessName profile.city")
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
      User.aggregate([
        {
          $facet: {
            total: [{ $count: "n" }],
            waiting: [{ $match: WAITING }, { $count: "n" }],
            verified: [{ $match: { verificationStatus: "verified" } }, { $count: "n" }],
            rejected: [{ $match: { verificationStatus: "rejected" } }, { $count: "n" }],
            suspended: [{ $match: { status: "suspended" } }, { $count: "n" }],
            blocked: [{ $match: { status: "blocked" } }, { $count: "n" }],
            byRole: [{ $group: { _id: "$role", n: { $sum: 1 } } }],
            waitingByRole: [{ $match: WAITING }, { $group: { _id: "$role", n: { $sum: 1 } } }],
          },
        },
      ]),
    ]);

    const f = facets[0] ?? {};
    const n = (arr?: { n: number }[]) => arr?.[0]?.n ?? 0;
    const toMap = (arr?: { _id: string; n: number }[]) => Object.fromEntries((arr ?? []).map((r) => [r._id, r.n]));

    return apiSuccess({
      users,
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
      counts: {
        total: n(f.total),
        waiting: n(f.waiting),
        verified: n(f.verified),
        rejected: n(f.rejected),
        suspended: n(f.suspended),
        blocked: n(f.blocked),
        byRole: toMap(f.byRole),
        waitingByRole: toMap(f.waitingByRole),
      },
      // purane code ke liye
      verificationPendingCount: n(f.waiting),
    });
  } catch (err) {
    return apiServerError(err, "GET_ADMIN_USERS");
  }
}