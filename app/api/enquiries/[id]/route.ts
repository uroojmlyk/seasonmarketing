import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongodb";
import Enquiry from "@/lib/db/models/Enquiry";
import { requireAuth } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";

/**
 * GET /api/enquiries/[id]
 * Single enquiry — sirf involved parties (buyer, owner, admin).
 */

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return apiError("Invalid enquiry ID", 400);
    }

    await connectDB();

    const enquiry = await Enquiry.findById(id)
      .populate("propertyId", "title price images city location slug")
      .populate("buyerId", "name phone")
      .populate("ownerId", "name phone role")
      .lean();

    if (!enquiry) return apiError("Enquiry not found", 404);

    const isBuyer = enquiry.buyerId._id.toString() === user.id;
    const isOwner = enquiry.ownerId._id.toString() === user.id;
    const isAdmin = user.role === "super_admin" || user.role === "moderator";

    if (!isBuyer && !isOwner && !isAdmin) {
      return apiError("You don't have access to this enquiry.", 403);
    }

    return apiSuccess({ enquiry });
  } catch (err) {
    return apiServerError(err, "GET_ENQUIRY");
  }
}

/**
 * PATCH /api/enquiries/[id]
 * Owner reply kare ya status update kare.
 *
 * Body:
 *   { status: "replied" | "closed", replyMessage?: string }
 */

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return apiError("Invalid enquiry ID", 400);
    }

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    const status = body.status as string;
    if (!["replied", "closed"].includes(status)) {
      return apiError("Status must be 'replied' or 'closed'", 400);
    }

    const replyMessage = typeof body.replyMessage === "string"
      ? body.replyMessage.trim()
      : undefined;

    if (status === "replied" && !replyMessage) {
      return apiError("Reply message is required when marking as replied", 400);
    }

    if (replyMessage && replyMessage.length > 2000) {
      return apiError("Reply message is too long (max 2000 chars)", 400);
    }

    await connectDB();

    const enquiry = await Enquiry.findById(id);
    if (!enquiry) return apiError("Enquiry not found", 404);

    const isOwner = enquiry.ownerId.toString() === user.id;
    const isAdmin = user.role === "super_admin" || user.role === "moderator";

    if (!isOwner && !isAdmin) {
      return apiError("Only the property owner can update this enquiry.", 403);
    }

    enquiry.status = status as "replied" | "closed";
    if (status === "replied") {
      enquiry.replyMessage = replyMessage;
      enquiry.repliedAt = new Date();
      enquiry.repliedBy = new mongoose.Types.ObjectId(user.id);
    }

    await enquiry.save();

    return apiSuccess({ enquiry });
  } catch (err) {
    return apiServerError(err, "UPDATE_ENQUIRY");
  }
}