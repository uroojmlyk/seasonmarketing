// FILE PATH: app/api/properties/route.ts   (REPLACE)
import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import Property, { type PropertyPurpose } from "@/lib/db/models/Property";
import User from "@/lib/db/models/User";
import { getSession, requireAuth, requireRole } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { propertySchema } from "@/lib/validations/property.schema";
import { enforceRateLimit } from "@/lib/utils/rate-limit";
import { cacheGet, cacheSet, cacheClearPrefix } from "@/lib/utils/memory-cache";
import { ensureUniqueSlug } from "@/lib/utils/slug";
import type { PropertyListingSource } from "@/lib/db/models/Property";
import type { Role } from "@/lib/db/models/User";
import { LISTING_ROLE_IDS, OWN_LISTING_ROLE_IDS, ROLE_META } from "@/lib/auth/role-config";
import { missingListingDocs } from "@/lib/constants/listing-docs";
import { mediaProblem } from "@/lib/constants/listing-options";

const PUBLIC_CACHE_TTL_MS = 30_000; // 30 sec

/** Documents sirf apne Cloudinary account ke hon (koi bahar ka link CNIC bana kar na bheje) */
function foreignDocUrl(docs: readonly { url: string }[]): boolean {
  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (!cloud) return false;
  const prefix = `https://res.cloudinary.com/${cloud}/`;
  return docs.some((d) => !d.url.startsWith(prefix));
}

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

/* ============================================
   Role → listingSource mapping
   ============================================ */

function listingSourceForRole(role: Role): PropertyListingSource {
  // lib/auth/role-config.ts se (12 roles + admin ek jagah)
  return ROLE_META[role]?.listingSource ?? "owner";
}

/* ============================================
   GET /api/properties
   ============================================ */

export async function GET(req: NextRequest) {
  try {
    // Public: login optional. Session ho to role-based filters apply honge.
    const { searchParams } = new URL(req.url);

    // scope=public: login role ke bawajood sirf approved public listings (home page, search page)
    // Dashboards ye param nahi bhejte, isliye unka role-based behaviour same rehta hai.
    // scope=mine: "My Listings" page (Investor ke liye bhi, jise baaki jagah public listings dikhti hain)
    const scope = searchParams.get("scope");
    const user = scope === "public" ? null : await getSession();
    if (scope === "mine" && !user) return apiError("Please sign in.", 401, "UNAUTHORIZED");
    const city = searchParams.get("city");
    const purpose = searchParams.get("purpose");
    const category = searchParams.get("category");
    const type = searchParams.get("type");
    const status = searchParams.get("status");
    const listingSource = searchParams.get("listingSource");
    const includeDummy = searchParams.get("includeDummy") !== "false"; // default true

    // Limit/page safe range
    const rawLimit = parseInt(searchParams.get("limit") || String(DEFAULT_LIMIT), 10);
    const limit = Math.min(Math.max(Number.isNaN(rawLimit) ? DEFAULT_LIMIT : rawLimit, 1), MAX_LIMIT);
    const rawPage = parseInt(searchParams.get("page") || "1", 10);
    const page = Math.max(Number.isNaN(rawPage) ? 1 : rawPage, 1);
    const skip = (page - 1) * limit;

    // Cache sirf anonymous + default approved + no filters + includeDummy false ke liye
    // (Filters ke sath alag cache keys honge, but abhi simple rakha hai)
    const isPublicApproved = !user && (!status || status === "approved");
    const cacheKey = `properties:${city ?? ""}|${purpose ?? ""}|${category ?? ""}|${type ?? ""}|${limit}|${page}`;
    if (isPublicApproved && !listingSource) {
      const hit = cacheGet<{ properties: unknown[]; pagination: unknown }>(cacheKey);
      if (hit) return apiSuccess(hit);
    }

    await connectDB();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: any = { deletedAt: { $exists: false } };

    /* ---- 1. AGENCY ADMIN: apne agents + apni listings ---- */
    if (user && user.role === "agency_admin") {
      const agencyMembers = await User.find({ agencyId: user.id }).select("_id").lean();
      const memberIds = agencyMembers.map((m) => m._id);

      query.ownerId = { $in: [...memberIds, user.id] };

      if (status && status !== "all") query.status = status;
    }
    /* ---- 2. ADMIN/MODERATOR: sab kuch, filters ke sath ---- */
    else if (user && (user.role === "super_admin" || user.role === "moderator")) {
      if (status && status !== "all") query.status = status;
      // admin ke liye default: deleted exclude (already upar)
    }
    /* ---- 3. LISTING ROLES (owner, agent, developer, marketing, online seller, property manager): apni listings ---- */
    else if (user && (scope === "mine" || (OWN_LISTING_ROLE_IDS as readonly string[]).includes(user.role))) {
      query.ownerId = user.id;
      if (status && status !== "all") query.status = status;
    }
    /* ---- 4. PUBLIC / BUYER: sirf approved ---- */
    else {
      // Bik gayi / kiraye par chali gayi asli listings bhi dikhti hain ("Sold" nishan ke sath, sab se neeche)
      query.status = { $in: ["approved", "sold", "rented"] };
      if (status && status !== "approved") {
        // Non-approved status maangne pe role check
        await requireRole("super_admin", "moderator");
        if (status === "all") delete query.status;
        else query.status = status;
      }
    }

    /* ---- Optional filters ---- */
    if (city) query.city = city;
    if (purpose) query.purpose = purpose as PropertyPurpose;
    if (category) query.category = category;
    if (type) query.type = type;
    if (listingSource) query.listingSource = listingSource;
    if (!includeDummy) query.isDummy = { $ne: true };

    // Owner info populate (email sirf logged-in users ko)
    const ownerFields = user ? "name email phone role" : "name phone role";

    // Verification documents (CNIC waghera) aur house / plot number sirf admin ko.
    // Pehle ye public list me bhi ja rahe the.
    const canSeePrivate = !!user && (user.role === "super_admin" || user.role === "moderator");
    const hiddenFields = canSeePrivate ? "" : "-verificationDocuments -unitNumber";

    /* ---- Query with sorting: real pehle (isDummy false), phir dummy ---- */
    const [properties, total] = await Promise.all([
      Property.find(query)
        .sort({ isDummy: 1, status: 1, createdAt: -1 }) // asli pehle, phir approved < rented < sold
        .skip(skip)
        .limit(limit)
        .select(hiddenFields)
        .populate("ownerId", ownerFields)
        .lean(),
      Property.countDocuments(query),
    ]);

    const payload = {
      properties,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };

    if (isPublicApproved && !listingSource) {
      cacheSet(cacheKey, payload, PUBLIC_CACHE_TTL_MS);
    }

    return apiSuccess(payload);
  } catch (err) {
    return apiServerError(err, "GET_PROPERTIES");
  }
}

/* ============================================
   POST /api/properties
   ============================================ */

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();

    // Sirf woh roles listing post kar sakte hain jin ka kaam property bechna / kiraye par dena hai
    if (!(LISTING_ROLE_IDS as readonly string[]).includes(user.role)) {
      return apiError("Your account type cannot post property listings.", 403, "FORBIDDEN");
    }

    // Rate limit: 20 listings / hour per user
    const limited = enforceRateLimit(req, "property-create", 20, 60 * 60 * 1000, user.id);
    if (limited) return limited;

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

    /* ---- Listing source + status based on role ---- */
    const source = listingSourceForRole(user.role);
    const isAdmin = user.role === "super_admin" || user.role === "moderator";
    const initialStatus = isAdmin ? "approved" : "pending";

    /* ---- Verification documents ke baghair listing admin tak nahi jati ---- */
    if (!isAdmin) {
      const missing = missingListingDocs(parsed.data.verificationDocuments, parsed.data.ownershipType);
      if (missing.length) {
        return apiError(`Please upload the required documents: ${missing.join(", ")}.`, 400, "DOCS_REQUIRED");
      }
      if (foreignDocUrl(parsed.data.verificationDocuments)) {
        return apiError("Please upload your documents again from this form.", 400, "INVALID_DOCUMENT");
      }
      /* ---- Kam az kam 3 photos + 1 video, aur zimmedari qubool ---- */
      const media = mediaProblem(parsed.data.images, parsed.data.videoUrl);
      if (media) return apiError(media, 400, "MEDIA_REQUIRED");
      if (!parsed.data.declarationAccepted) {
        return apiError("Please accept the declaration before you submit.", 400, "DECLARATION_REQUIRED");
      }
    }

    /* ---- Slug generate (user-provided nahi to title se) ---- */
    const slug = parsed.data.slug
      ? await ensureUniqueSlug(Property, parsed.data.slug)
      : await ensureUniqueSlug(Property, parsed.data.title);

    /* ---- Agency ID: agar agency_admin/agent to user ka agencyId ---- */
    let agencyId: string | undefined;
    if (user.role === "agency_admin" || user.role === "agent") {
      const dbUser = await User.findById(user.id).select("agencyId").lean();
      if (dbUser?.agencyId) agencyId = dbUser.agencyId.toString();
    }

    /* ---- Developer: apna developerId ---- */
    const developerId = user.role === "developer" ? user.id : undefined;

    const property = await Property.create({
      ...parsed.data,
      ownerId: user.id,
      slug,
      status: initialStatus,
      listingSource: source,
      agencyId,
      developerId,
      // Admin create kare to reviewed timestamp
      reviewedBy: isAdmin ? user.id : undefined,
      reviewedAt: isAdmin ? new Date() : undefined,
      declarationAcceptedAt: parsed.data.declarationAccepted ? new Date() : undefined,
      // lastReconfirmedAt — create pe now (fresh listing)
      lastReconfirmedAt: new Date(),
    });

    cacheClearPrefix("properties:");
    return apiSuccess({ property }, 201);
  } catch (err) {
    return apiServerError(err, "CREATE_PROPERTY");
  }
}