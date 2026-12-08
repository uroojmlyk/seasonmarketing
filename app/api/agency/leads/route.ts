// FILE PATH: app/api/agency/leads/route.ts   (FIXED & CORRECT)
import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import Enquiry from "@/lib/db/models/Enquiry";
import User from "@/lib/db/models/User";
import AuditLog from "@/lib/db/models/AuditLog";
import { requireRole } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";

/* ============================================
   GET /api/agency/leads
   Agency admin: apni + apne agents ki saari leads
   ============================================ */

export async function GET(req: NextRequest) {
  try {
    const user = await requireRole("agency_admin", "super_admin");
    await connectDB();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let ownerIds: any[] = [user.id];

    if (user.role === "agency_admin") {
      const agents = await User.find({ agencyId: user.id }).select("_id").lean();
      ownerIds = [user.id, ...agents.map((a) => a._id)];
    } else {
      // super_admin sees all
      ownerIds = [];
    }

    const query = ownerIds.length ? { ownerId: { $in: ownerIds } } : {};

    const leads = await Enquiry.find(query)
      .populate("propertyId", "title price images city location slug")
      .populate("buyerId", "name email phone")
      .populate("ownerId", "name role")
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    return apiSuccess({ leads });
  } catch (err) {
    return apiServerError(err, "GET_AGENCY_LEADS");
  }
}

/* ============================================
   PATCH /api/agency/leads
   Lead assign to specific agent
   ============================================ */

export async function PATCH(req: NextRequest) {
  try {
    const user = await requireRole("agency_admin", "super_admin");
    const body = await req.json();

    const { leadId, agentId } = body;

    if (!leadId || !agentId) {
      return apiError("Lead ID and Agent ID required", 400);
    }

    await connectDB();

    // Verify agent belongs to this agency
    // FIX: agency_admin ke liye user.id check, super_admin ke liye unrestricted
    let agentQuery: Record<string, unknown> = { _id: agentId };
    if (user.role === "agency_admin") {
      agentQuery.agencyId = user.id;
    }
    const agent = await User.findOne(agentQuery);
    if (!agent) {
      return apiError("Invalid agent or not part of your agency", 403);
    }

    const lead = await Enquiry.findById(leadId);
    if (!lead) return apiError("Lead not found", 404);

    const oldOwner = lead.ownerId;
    lead.ownerId = agent._id;
    await lead.save();

    try {
      await AuditLog.create({
        actorId: user.id,
        action: "property_update", // reuse
        targetType: "property", // reuse
        targetId: lead._id,
        metadata: { type: "lead_assign", from: oldOwner.toString(), to: agent._id.toString() },
      });
    } catch {}

    const updatedLead = await Enquiry.findById(leadId)
      .populate("ownerId", "name role")
      .lean();

    return apiSuccess({ lead: updatedLead });
  } catch (err) {
    return apiServerError(err, "ASSIGN_LEAD");
  }
}