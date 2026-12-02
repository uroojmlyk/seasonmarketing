import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import Project from "@/lib/db/models/Project";
import { requireRole } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";

/**
 * GET /api/admin/projects
 * Admin moderation queue.
 *
 * Query params:
 *   status       - pending (default) | approved | rejected | all
 *   city         - filter by city
 *   developerId  - filter by developer
 *   q            - search by name
 */

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

export async function GET(req: NextRequest) {
  try {
    await requireRole("super_admin", "moderator");
    await connectDB();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "pending";
    const city = searchParams.get("city");
    const developerId = searchParams.get("developerId");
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
    const query: any = { deletedAt: { $exists: false } };

    if (status !== "all") query.moderationStatus = status;
    if (city) query.city = city;
    if (developerId) query.developerId = developerId;
    if (q) query.name = { $regex: q, $options: "i" };

    const [projects, total, pendingCount] = await Promise.all([
      Project.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("developerId", "name email phone")
        .lean(),
      Project.countDocuments(query),
      Project.countDocuments({
        moderationStatus: "pending",
        deletedAt: { $exists: false },
      }),
    ]);

    return apiSuccess({
      projects,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      pendingCount,
    });
  } catch (err) {
    return apiServerError(err, "ADMIN_GET_PROJECTS");
  }
}