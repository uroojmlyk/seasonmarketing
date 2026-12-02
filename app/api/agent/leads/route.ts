import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongodb";
import Enquiry from "@/lib/db/models/Enquiry";
import { requireRole } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";

const VALID_STATUSES = ["replied", "closed"] as const;

/* ============================================
   GET /api/agent/leads
   ============================================ */

export async function GET(req: NextRequest) {
  try {
    const user = await requireRole("agent", "super_admin");
    await connectDB();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: any = { ownerId: user.id };
    if (status) query.status = status;

    const leads = await Enquiry.find(query)
      .populate("propertyId", "title price images city slug")
      .populate("buyerId", "name email phone")
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    return apiSuccess({ leads });
  } catch (err) {
    return apiServerError(err, "GET_AGENT_LEADS");
  }
}

/* ============================================
   PATCH /api/agent/leads
   Lead reply/close
   ============================================ */

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireRole("agent", "super_admin");

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    const leadId = body.leadId as string;
    const status = body.status as string;
    const replyMessage = typeof body.replyMessage === "string"
      ? body.replyMessage.trim()
      : undefined;

    if (!leadId || !mongoose.isValidObjectId(leadId)) {
      return apiError("Valid lead ID required", 400);
    }
    if (!VALID_STATUSES.includes(status as typeof VALID_STATUSES[number])) {
      return apiError("Status must be 'replied' or 'closed'", 400);
    }
    if (status === "replied" && !replyMessage) {
      return apiError("Reply message required", 400);
    }
    if (replyMessage && replyMessage.length > 2000) {
      return apiError("Reply too long (max 2000 chars)", 400);
    }

    await connectDB();

    const lead = await Enquiry.findOne({ _id: leadId, ownerId: user.id });
    if (!lead) return apiError("Lead not found", 404);

    lead.status = status as "replied" | "closed";
    if (status === "replied") {
      lead.replyMessage = replyMessage;
      lead.repliedAt = new Date();
      lead.repliedBy = new mongoose.Types.ObjectId(user.id);
    }

    await lead.save();

    return apiSuccess({ lead });
  } catch (err) {
    return apiServerError(err, "UPDATE_LEAD_STATUS");
  }
}