import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import Project from "@/lib/db/models/Project";
import { getSession, requireAuth, requireRole } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { projectCreateSchema } from "@/lib/validations/project.schema";
import { ensureUniqueSlug } from "@/lib/utils/slug";
import { enforceRateLimit } from "@/lib/utils/rate-limit";

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

/* ============================================
   GET /api/projects
   - Developer: apne projects (kisi bhi status)
   - Admin/Moderator: SAB projects (moderation filter ke sath)
   - Public: sirf approved projects
   ============================================ */

export async function GET(req: NextRequest) {
  try {
    const user = await getSession();
    const { searchParams } = new URL(req.url);

    const status = searchParams.get("status"); // pending/approved/rejected/all
    const city = searchParams.get("city");
    const developerId = searchParams.get("developerId");

    const rawLimit = parseInt(searchParams.get("limit") || String(DEFAULT_LIMIT), 10);
    const limit = Math.min(
      Math.max(Number.isNaN(rawLimit) ? DEFAULT_LIMIT : rawLimit, 1),
      MAX_LIMIT
    );
    const rawPage = parseInt(searchParams.get("page") || "1", 10);
    const page = Math.max(Number.isNaN(rawPage) ? 1 : rawPage, 1);
    const skip = (page - 1) * limit;

    await connectDB();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: any = { deletedAt: { $exists: false } };

    /* ---- Role-based filter ---- */
    if (user && (user.role === "super_admin" || user.role === "moderator")) {
      // Admin: sab kuch, status filter ke sath
      if (status && status !== "all") query.moderationStatus = status;
      if (developerId) query.developerId = developerId;
    } else if (user && user.role === "developer") {
      // Developer: apne projects only
      query.developerId = user.id;
      if (status && status !== "all") query.moderationStatus = status;
    } else {
      // Public / Buyer / Agent / Owner: sirf approved
      query.moderationStatus = "approved";
    }

    if (city) query.city = city;

    const [projects, total] = await Promise.all([
      Project.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("developerId", "name email phone role")
        .lean(),
      Project.countDocuments(query),
    ]);

    return apiSuccess({
      projects,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    return apiServerError(err, "GET_PROJECTS");
  }
}

/* ============================================
   POST /api/projects
   - Developer: apna project create kare → pending (admin review)
   - Admin: kisi developer ke liye create kare → approved (auto)
   ============================================ */

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole("developer", "super_admin", "moderator");

    const limited = enforceRateLimit(req, "project-create", 10, 60 * 60 * 1000, user.id);
    if (limited) return limited;

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    const parsed = projectCreateSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0].message,
        400,
        "VALIDATION_ERROR"
      );
    }

    await connectDB();

    const isAdmin = user.role === "super_admin" || user.role === "moderator";

    /* ---- Slug generate ---- */
    const slug = parsed.data.slug
      ? await ensureUniqueSlug(Project, parsed.data.slug)
      : await ensureUniqueSlug(Project, parsed.data.name);

    /* ---- Developer ID ---- */
    // Admin create kare to developerId required ho sakta hai body me (nahi to khud admin)
    const developerId =
      isAdmin && typeof (body as Record<string, unknown>)?.developerId === "string"
        ? ((body as Record<string, unknown>).developerId as string)
        : isAdmin
        ? user.id
        : user.id;

    const project = await Project.create({
      ...parsed.data,
      developerId,
      slug,
      moderationStatus: isAdmin ? "approved" : "pending",
      reviewedBy: isAdmin ? user.id : undefined,
      reviewedAt: isAdmin ? new Date() : undefined,
    });

    return apiSuccess({ project }, 201);
  } catch (err) {
    return apiServerError(err, "CREATE_PROJECT");
  }
}