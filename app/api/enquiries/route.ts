import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongodb";
import Enquiry from "@/lib/db/models/Enquiry";
import Property from "@/lib/db/models/Property";
import { requireAuth } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { enforceRateLimit } from "@/lib/utils/rate-limit";

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

/* ============================================
   GET /api/enquiries
   Buyer: apni enquiries
   Owner/Agent: jo enquiries unhe mili (ownerId filter)
   ============================================ */

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth();
    await connectDB();

    const { searchParams } = new URL(req.url);
    const role = searchParams.get("role"); // "buyer" | "owner"
    const status = searchParams.get("status"); // pending | replied | closed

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

    if (role === "owner") {
      // Owner/agent/developer — jo enquiries unhe mili
      query.ownerId = user.id;
    } else {
      // Buyer (default) — apni enquiries
      query.buyerId = user.id;
    }

    if (status) query.status = status;

    const [enquiries, total] = await Promise.all([
      Enquiry.find(query)
        .populate("propertyId", "title price images city location slug")
        .populate("ownerId", "name role phone")
        .populate("buyerId", role === "owner" ? "name phone" : "name role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Enquiry.countDocuments(query),
    ]);

    return apiSuccess({
      enquiries,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    return apiServerError(err, "GET_ENQUIRIES");
  }
}

/* ============================================
   POST /api/enquiries
   Buyer: naya enquiry
   ============================================ */

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();

    const limited = enforceRateLimit(req, "enquiry", 10, 60 * 60 * 1000, user.id);
    if (limited) return limited;

    let body: { propertyId?: unknown; message?: unknown };
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    const { propertyId, message } = body;

    if (typeof propertyId !== "string" || !mongoose.isValidObjectId(propertyId)) {
      return apiError("Valid property ID is required", 400);
    }
    if (typeof message !== "string") {
      return apiError("Message is required", 400);
    }
    const cleanMessage = message.trim();
    if (cleanMessage.length < 5) {
      return apiError("Message must be at least 5 characters", 400);
    }
    if (cleanMessage.length > 2000) {
      return apiError("Message is too long (max 2000 characters)", 400);
    }

    await connectDB();

    // Property exists + approved + not deleted
    const property = await Property.findOne({
      _id: propertyId,
      deletedAt: { $exists: false },
    }).select("ownerId status");

    if (!property || property.status !== "approved") {
      return apiError("Property not found", 404);
    }

    // Apni property pe enquiry nahi
    if (property.ownerId.toString() === user.id) {
      return apiError("You cannot enquire about your own property.", 400);
    }

    // Duplicate enquiry check — same buyer + same property within 24 hours
    const recent = await Enquiry.findOne({
      buyerId: user.id,
      propertyId,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    });

    if (recent) {
      return apiError(
        "You already enquired about this property in the last 24 hours. Please wait for a reply.",
        429,
        "DUPLICATE_ENQUIRY"
      );
    }

    const enquiry = await Enquiry.create({
      propertyId,
      buyerId: user.id,
      ownerId: property.ownerId,
      message: cleanMessage,
      status: "pending",
    });

    return apiSuccess({ enquiry }, 201);
  } catch (err) {
    return apiServerError(err, "CREATE_ENQUIRY");
  }
}