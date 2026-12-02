// FILE PATH: app/api/admin/properties/[id]/route.ts
//
// Admin listing review page (app/(admin)/admin/listings/[id]/page.tsx) is API ko use karta hai.
// Pehle ye file next-auth aur missing imports use kar rahi thi. Ab project ka apna
// session system (requireRole) use hota hai.
//
// GET   -> listing + owner info          (super_admin, moderator)
// PATCH -> approve / reject / pause etc. (super_admin, moderator)
// Delete aur full edit ke liye existing /api/properties/[id] hi use hota hai.

import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongodb";
import Property from "@/lib/db/models/Property";
import AuditLog from "@/lib/db/models/AuditLog";
import { requireRole } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { propertyStatusUpdateSchema } from "@/lib/validations/property.schema";
import { cacheClearPrefix } from "@/lib/utils/memory-cache";

/* ============================================
   GET /api/admin/properties/[id]
   ============================================ */

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole("super_admin", "moderator");
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) return apiError("Invalid property ID", 400);

    await connectDB();

    const property = await Property.findOne({
      _id: id,
      deletedAt: { $exists: false },
    })
      .populate("ownerId", "name email phone role verificationStatus")
      .lean();

    if (!property) return apiError("Property not found", 404);

    return apiSuccess({ property });
  } catch (err) {
    return apiServerError(err, "ADMIN_GET_PROPERTY");
  }
}

/* ============================================
   PATCH /api/admin/properties/[id]
   Body: { status: "approved" | "rejected" | "sold" | "rented" | "paused", rejectionReason? }
   ============================================ */

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole("super_admin", "moderator");
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) return apiError("Invalid property ID", 400);

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    const parsed = propertyStatusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0].message, 400, "VALIDATION_ERROR");
    }

    await connectDB();

    const property = await Property.findOne({
      _id: id,
      deletedAt: { $exists: false },
    });

    if (!property) return apiError("Property not found", 404);

    property.status = parsed.data.status;
    property.rejectionReason =
      parsed.data.status === "rejected" ? parsed.data.rejectionReason : undefined;
    property.reviewedBy = new mongoose.Types.ObjectId(user.id);
    property.reviewedAt = new Date();

    await property.save();

    try {
      await AuditLog.create({
        actorId: user.id,
        action: parsed.data.status === "approved" ? "property_approve" : "property_reject",
        targetType: "property",
        targetId: property._id,
        reason: parsed.data.rejectionReason,
      });
    } catch {
      // Audit fail ho to main action fail na ho
    }

    cacheClearPrefix("properties:");
    return apiSuccess({ property });
  } catch (err) {
    return apiServerError(err, "ADMIN_UPDATE_PROPERTY");
  }
}