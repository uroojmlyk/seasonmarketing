import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import AuditLog from "@/lib/db/models/AuditLog";
import { requireRole } from "@/lib/auth/session";
import { apiSuccess, apiServerError } from "@/lib/utils/api-response";

/**
 * GET /api/admin/audit-logs
 * Admin actions ka trail.
 *
 * Query params:
 *   targetType   - property | project | user | agency
 *   action       - specific action
 *   actorId      - specific admin
 *   page, limit
 */

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

export async function GET(req: NextRequest) {
  try {
    await requireRole("super_admin", "moderator");
    await connectDB();

    const { searchParams } = new URL(req.url);
    const targetType = searchParams.get("targetType");
    const action = searchParams.get("action");
    const actorId = searchParams.get("actorId");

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
    if (targetType) query.targetType = targetType;
    if (action) query.action = action;
    if (actorId) query.actorId = actorId;

    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("actorId", "name email role")
        .lean(),
      AuditLog.countDocuments(query),
    ]);

    return apiSuccess({
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    return apiServerError(err, "GET_AUDIT_LOGS");
  }
}