// FILE PATH: app/api/properties/[id]/route.ts   (REPLACE)
import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongodb";
import Property from "@/lib/db/models/Property";
import AuditLog from "@/lib/db/models/AuditLog";
import { requireAuth } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import {
  propertyUpdateSchema,
  propertyStatusUpdateSchema,
} from "@/lib/validations/property.schema";
import { enforceRateLimit } from "@/lib/utils/rate-limit";
import { cacheClearPrefix } from "@/lib/utils/memory-cache";
import { ensureUniqueSlug } from "@/lib/utils/slug";
import { missingListingDocs } from "@/lib/constants/listing-docs";
import { mediaProblem } from "@/lib/constants/listing-options";

/* ============================================
   GET /api/properties/[id]
   Owner (apni listing) ya admin/moderator. Edit page ke liye.
   Public detail page ye API use nahi karta (wo direct DB se parhta hai).
   ============================================ */

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) return apiError("Invalid property ID", 400);

    await connectDB();
    const property = await Property.findOne({
      _id: id,
      deletedAt: { $exists: false },
    }).lean();

    if (!property) return apiError("Property not found", 404);

    const isAdmin = user.role === "super_admin" || user.role === "moderator";
    const isOwner = String(property.ownerId) === user.id;

    if (!isAdmin && !isOwner) {
      return apiError("You don't have permission to view this listing.", 403);
    }

    return apiSuccess({ property });
  } catch (err) {
    return apiServerError(err, "GET_PROPERTY");
  }
}

/* ============================================
   PATCH /api/properties/[id]
   ============================================ */

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) return apiError("Invalid property ID", 400);

    const limited = enforceRateLimit(req, "property-update", 60, 60 * 60 * 1000, user.id);
    if (limited) return limited;

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    await connectDB();
    const property = await Property.findById(id);

    if (!property) return apiError("Property not found", 404);
    if (property.deletedAt) return apiError("Property not found", 404);

    /* ---- Authorization ---- */
    const isAdmin = user.role === "super_admin" || user.role === "moderator";
    const isOwner = property.ownerId.toString() === user.id;

    if (!isAdmin && !isOwner) {
      return apiError("You don't have permission to edit this listing.", 403);
    }

    /* ============================================
       CASE A: Sirf status update (admin approve/reject)
       ============================================ */
    if (body.status && !body.title && !body.description && !body.price) {
      if (!isAdmin) return apiError("Only admins can change status.", 403);

      const parsed = propertyStatusUpdateSchema.safeParse(body);
      if (!parsed.success) {
        return apiError(parsed.error.issues[0].message, 400, "VALIDATION_ERROR");
      }

      property.status = parsed.data.status;
      if (parsed.data.status === "rejected") {
        property.rejectionReason = parsed.data.rejectionReason;
      } else {
        property.rejectionReason = undefined;
      }
      property.reviewedBy = new mongoose.Types.ObjectId(user.id);
      property.reviewedAt = new Date();

      await property.save();

      // Audit log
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
    }

    /* ============================================
       CASE B: Full update (admin ya owner)
       ============================================ */
    // areaUnit ko canonical value me badlo ("marla", "Marlas", "sqft", "Sq Ft" wagera)
    if (typeof body.areaUnit === "string") {
      const key = body.areaUnit.toLowerCase().replace(/[^a-z]/g, "");
      const UNIT_MAP: Record<string, string> = {
        marla: "Marla",
        marlas: "Marla",
        kanal: "Kanal",
        kanals: "Kanal",
        sqft: "Sq. Ft.",
        sqfeet: "Sq. Ft.",
        sqfoot: "Sq. Ft.",
        squarefeet: "Sq. Ft.",
        squarefoot: "Sq. Ft.",
        sqyd: "Sq. Yd.",
        sqyards: "Sq. Yd.",
        squareyards: "Sq. Yd.",
        sqm: "Sq. M.",
        sqmeters: "Sq. M.",
        squaremeters: "Sq. M.",
        acre: "Acre",
        acres: "Acre",
      };
      if (UNIT_MAP[key]) body.areaUnit = UNIT_MAP[key];
      else delete body.areaUnit; // pehchaan na ho to hata do (area text save rehta hai)
    }

    // areaUnit bina areaValue ke aaye (area text numeric na ho) to areaUnit hata do
    if (body.areaUnit && (body.areaValue === undefined || body.areaValue === null)) {
      delete body.areaUnit;
    }

    const parsed = propertyUpdateSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const field = issue.path.length ? `${issue.path.join(".")}: ` : "";
      console.error("[UPDATE_PROPERTY] validation failed:", JSON.stringify(parsed.error.issues));
      return apiError(`${field}${issue.message}`, 400, "VALIDATION_ERROR");
    }

    // Slug regenerate — sirf agar title change hua aur user ne slug explicitly nahi diya
    if (parsed.data.title && parsed.data.title !== property.title) {
      if (!parsed.data.slug) {
        parsed.data.slug = await ensureUniqueSlug(
          Property,
          parsed.data.title,
          property._id.toString()
        );
      } else {
        // Explicit slug — uniqueness check
        parsed.data.slug = await ensureUniqueSlug(
          Property,
          parsed.data.slug,
          property._id.toString()
        );
      }
    } else if (parsed.data.slug) {
      parsed.data.slug = await ensureUniqueSlug(
        Property,
        parsed.data.slug,
        property._id.toString()
      );
    }

    /* ---- Owner edit: documents ab bhi poore hon, warna review ke liye nahi jati ---- */
    if (!isAdmin) {
      const finalDocs = parsed.data.verificationDocuments ?? property.verificationDocuments ?? [];
      const finalOwnership = parsed.data.ownershipType ?? property.ownershipType;
      const missing = missingListingDocs(finalDocs, finalOwnership);
      if (missing.length) {
        return apiError(`Please upload the required documents: ${missing.join(", ")}.`, 400, "DOCS_REQUIRED");
      }
      const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
      if (cloud && parsed.data.verificationDocuments?.some((d) => !d.url.startsWith(`https://res.cloudinary.com/${cloud}/`))) {
        return apiError("Please upload your documents again from this form.", 400, "INVALID_DOCUMENT");
      }
      const media = mediaProblem(parsed.data.images ?? property.images, parsed.data.videoUrl ?? property.videoUrl);
      if (media) return apiError(media, 400, "MEDIA_REQUIRED");
      if (!parsed.data.declarationAccepted) {
        return apiError("Please accept the declaration before you submit.", 400, "DECLARATION_REQUIRED");
      }
      property.declarationAcceptedAt = new Date();
    }

    property.set(parsed.data);

    // Purani listings jinka slug nahi tha: save se pehle slug bana do (slug required hai)
    if (!property.slug) {
      property.slug = await ensureUniqueSlug(
        Property,
        property.title,
        property._id.toString()
      );
    }

    /* ---- Owner edit → dobara review ke liye pending ---- */
    if (!isAdmin) {
      property.status = "pending";
      property.rejectionReason = undefined;
    }
    /* ---- Admin edit → status nahi badalta (bug fix) ---- */
    // (koi change nahi)

    await property.save();

    // Audit log (admin edit)
    if (isAdmin) {
      try {
        await AuditLog.create({
          actorId: user.id,
          action: "property_update",
          targetType: "property",
          targetId: property._id,
        });
      } catch {
        // ignore
      }
    }

    cacheClearPrefix("properties:");
    return apiSuccess({ property });
  } catch (err) {
    return apiServerError(err, "UPDATE_PROPERTY");
  }
}

/* ============================================
   DELETE /api/properties/[id]
   Soft delete + audit log.
   ============================================ */

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) return apiError("Invalid property ID", 400);

    await connectDB();
    const property = await Property.findById(id).select("ownerId deletedAt");

    if (!property) return apiError("Property not found", 404);
    if (property.deletedAt) return apiError("Property not found", 404);

    const isAdmin = user.role === "super_admin" || user.role === "moderator";
    const isOwner = property.ownerId.toString() === user.id;

    if (!isAdmin && !isOwner) {
      return apiError("You don't have permission to delete this listing.", 403);
    }

    /* ---- Soft delete ---- */
    await Property.updateOne(
      { _id: property._id },
      { $set: { deletedAt: new Date() } }
    );

    // Audit log
    try {
      await AuditLog.create({
        actorId: user.id,
        action: "property_delete",
        targetType: "property",
        targetId: property._id,
      });
    } catch {
      // ignore
    }

    cacheClearPrefix("properties:");
    return apiSuccess({ message: "Property deleted" });
  } catch (err) {
    return apiServerError(err, "DELETE_PROPERTY");
  }
}