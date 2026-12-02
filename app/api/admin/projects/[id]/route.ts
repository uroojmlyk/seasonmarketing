import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongodb";
import Project from "@/lib/db/models/Project";
import AuditLog from "@/lib/db/models/AuditLog";
import { requireRole } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { projectModerationSchema } from "@/lib/validations/project.schema";

/**
 * PATCH /api/admin/projects/[id]
 * Admin project approve / reject / pause.
 *
 * Body:
 *   { moderationStatus: "approved" | "rejected" | "paused", rejectionReason?: string }
 */

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole("super_admin", "moderator");
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return apiError("Invalid project ID", 400);
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    const parsed = projectModerationSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0].message, 400, "VALIDATION_ERROR");
    }

    await connectDB();

    const project = await Project.findOne({
      _id: id,
      deletedAt: { $exists: false },
    });

    if (!project) return apiError("Project not found", 404);

    project.moderationStatus = parsed.data.moderationStatus;
    if (parsed.data.moderationStatus === "rejected") {
      project.rejectionReason = parsed.data.rejectionReason;
    } else {
      project.rejectionReason = undefined;
    }
    project.reviewedBy = new mongoose.Types.ObjectId(user.id);
    project.reviewedAt = new Date();

    await project.save();

    try {
      await AuditLog.create({
        actorId: user.id,
        action:
          parsed.data.moderationStatus === "approved"
            ? "project_approve"
            : "project_reject",
        targetType: "project",
        targetId: project._id,
        reason: parsed.data.rejectionReason,
      });
    } catch {
      // ignore
    }

    return apiSuccess({ project });
  } catch (err) {
    return apiServerError(err, "ADMIN_MODERATE_PROJECT");
  }
}

/**
 * DELETE /api/admin/projects/[id]
 * Admin hard delete option (soft delete bhi possible, but admin force delete).
 */

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole("super_admin");
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return apiError("Invalid project ID", 400);
    }

    await connectDB();
    const project = await Project.findOne({ _id: id });

    if (!project) return apiError("Project not found", 404);

    await Project.updateOne(
      { _id: project._id },
      { $set: { deletedAt: new Date() } }
    );

    try {
      await AuditLog.create({
        actorId: user.id,
        action: "project_delete",
        targetType: "project",
        targetId: project._id,
      });
    } catch {
      // ignore
    }

    return apiSuccess({ message: "Project deleted by admin" });
  } catch (err) {
    return apiServerError(err, "ADMIN_DELETE_PROJECT");
  }
}