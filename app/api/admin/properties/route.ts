import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import Property from "@/lib/db/models/Property";
import { requireRole } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { propertySchema } from "@/lib/validations/property.schema";
import { ensureUniqueSlug } from "@/lib/utils/slug";
import { cacheClearPrefix } from "@/lib/utils/memory-cache";

/**
 * GET /api/admin/properties
 *
 * Query params:
 *   status          - pending (default) | approved | rejected | all
 *   listingSource   - owner | agent | agency | developer | admin
 *   city
 *   q               - search by title
 *   page, limit
 */

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

export async function GET(req: NextRequest) {
  try {
    await requireRole("super_admin", "moderator");
    await connectDB();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "pending";
    const listingSource = searchParams.get("listingSource");
    const city = searchParams.get("city");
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

    if (status !== "all") query.status = status;
    if (listingSource) query.listingSource = listingSource;
    if (city) query.city = city;
    if (q) query.title = { $regex: q, $options: "i" };

    const [properties, total, pendingCount] = await Promise.all([
      Property.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("ownerId", "name email phone role")
        .lean(),
      Property.countDocuments(query),
      Property.countDocuments({ deletedAt: { $exists: false }, status: "pending" }),
    ]);

    return apiSuccess({
      properties,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      pendingCount,
    });
  } catch (err) {
    return apiServerError(err, "GET_ADMIN_PROPERTIES");
  }
}

/**
 * POST /api/admin/properties
 * Admin khud listing upload kare → auto-approved, source: admin.
 */

export async function POST(req: NextRequest) {
  try {
    const user = await requireRole("super_admin", "moderator");

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    const parsed = propertySchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0].message, 400, "VALIDATION_ERROR");
    }

    await connectDB();

    const slug = parsed.data.slug
      ? await ensureUniqueSlug(Property, parsed.data.slug)
      : await ensureUniqueSlug(Property, parsed.data.title);

    const property = await Property.create({
      ...parsed.data,
      ownerId: user.id,
      slug,
      status: "approved",
      listingSource: "admin",
      reviewedBy: user.id,
      reviewedAt: new Date(),
      lastReconfirmedAt: new Date(),
    });

    cacheClearPrefix("properties:");
    return apiSuccess({ property }, 201);
  } catch (err) {
    return apiServerError(err, "ADMIN_CREATE_PROPERTY");
  }
}