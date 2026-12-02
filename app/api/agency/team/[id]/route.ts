import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongodb";
import User from "@/lib/db/models/User";
import { requireRole } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";

const VALID_STATUSES = ["active", "suspended", "blocked"] as const;

/* ============================================
   PATCH /api/agency/team/[id]
   ============================================ */

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireRole("agency_admin", "super_admin");
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return apiError("Invalid user ID", 400);
    }

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    await connectDB();

    const query =
      admin.role === "agency_admin"
        ? { _id: id, agencyId: admin.id }
        : { _id: id };
    const agent = await User.findOne(query);
    if (!agent) return apiError("Agent not found or not in your agency", 404);

    // Khud ko suspend nahi kar sakta
    if (agent._id.toString() === admin.id && body.status && body.status !== "active") {
      return apiError("You cannot suspend your own account.", 400);
    }

    if (typeof body.name === "string" && body.name.trim()) {
      agent.name = body.name.trim();
    }
    if (typeof body.phone === "string") {
      agent.phone = body.phone.trim() || undefined;
    }
    if (typeof body.status === "string") {
      if (!VALID_STATUSES.includes(body.status as typeof VALID_STATUSES[number])) {
        return apiError("Invalid status", 400);
      }
      agent.status = body.status as typeof agent.status;
    }

    await agent.save();

    return apiSuccess({
      message: "Agent updated successfully",
      agent: {
        _id: agent._id,
        name: agent.name,
        email: agent.email,
        phone: agent.phone,
        role: agent.role,
        status: agent.status,
      },
    });
  } catch (err) {
    return apiServerError(err, "UPDATE_AGENT");
  }
}

/* ============================================
   DELETE /api/agency/team/[id]
   Soft delete (suspend) — hard delete avoid
   ============================================ */

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireRole("agency_admin", "super_admin");
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return apiError("Invalid user ID", 400);
    }

    await connectDB();

    const query =
      admin.role === "agency_admin"
        ? { _id: id, agencyId: admin.id }
        : { _id: id };
    const agent = await User.findOne(query);
    if (!agent) return apiError("Agent not found or not in your agency", 404);

    if (agent._id.toString() === admin.id) {
      return apiError("You cannot delete your own account.", 400);
    }

    // FIX: hard delete nahi, suspend + agencyId remove
    agent.status = "suspended";
    agent.agencyId = undefined;
    await agent.save();

    return apiSuccess({ message: "Agent removed from agency" });
  } catch (err) {
    return apiServerError(err, "DELETE_AGENT");
  }
}