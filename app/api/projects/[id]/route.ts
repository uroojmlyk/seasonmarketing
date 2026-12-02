import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongodb";
import Project from "@/lib/db/models/Project";
import AuditLog from "@/lib/db/models/AuditLog";
import { requireAuth } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { projectUpdateSchema } from "@/lib/validations/project.schema";
import { enforceRateLimit } from "@/lib/utils/rate-limit";
import { ensureUniqueSlug } from "@/lib/utils/slug";

/* ============================================
   GET /api/projects/[id]
   ============================================ */

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return apiError("Invalid project ID", 400);
    }

    await connectDB();

    const project = await Project.findOne({
      _id: id,
      deletedAt: { $exists: false },
    })
      .populate("developerId", "name email phone role")
      .lean();

    if (!project) return apiError("Project not found", 404);

    return apiSuccess({ project });
  } catch (err) {
    return apiServerError(err, "GET_PROJECT");
  }
}

/* ============================================
   PATCH /api/projects/[id]
   - Admin: full edit (moderationStatus nahi badalta)
   - Developer: apna edit kare → moderationStatus pending reset
   ============================================ */

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return apiError("Invalid project ID", 400);
    }

    const limited = enforceRateLimit(req, "project-update", 30, 60 * 60 * 1000, user.id);
    if (limited) return limited;

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    await connectDB();
    const project = await Project.findOne({
      _id: id,
      deletedAt: { $exists: false },
    });

    if (!project) return apiError("Project not found", 404);

    const isAdmin = user.role === "super_admin" || user.role === "moderator";
    const isDeveloper = project.developerId.toString() === user.id;

    if (!isAdmin && !isDeveloper) {
      return apiError("You don't have permission to edit this project.", 403);
    }

    const parsed = projectUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0].message, 400, "VALIDATION_ERROR");
    }

    /* ---- Slug regenerate on name change ---- */
    if (parsed.data.name && parsed.data.name !== project.name) {
      if (!parsed.data.slug) {
        parsed.data.slug = await ensureUniqueSlug(
          Project,
          parsed.data.name,
          project._id.toString()
        );
      } else {
        parsed.data.slug = await ensureUniqueSlug(
          Project,
          parsed.data.slug,
          project._id.toString()
        );
      }
    } else if (parsed.data.slug) {
      parsed.data.slug = await ensureUniqueSlug(
        Project,
        parsed.data.slug,
        project._id.toString()
      );
    }

    project.set(parsed.data);

    /* ---- Developer edit → dobara review ke liye pending ---- */
    if (!isAdmin) {
      project.moderationStatus = "pending";
      project.rejectionReason = undefined;
      project.reviewedBy = undefined;
      project.reviewedAt = undefined;
    }
    /* Admin edit → moderationStatus nahi badalta (bug fix) */

    await project.save();

    if (isAdmin) {
      try {
        await AuditLog.create({
          actorId: user.id,
          action: "project_update",
          targetType: "project",
          targetId: project._id,
        });
      } catch {
        // ignore
      }
    }

    return apiSuccess({ project });
  } catch (err) {
    return apiServerError(err, "UPDATE_PROJECT");
  }
}

/* ============================================
   DELETE /api/projects/[id]
   Soft delete + audit log.
   ============================================ */

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return apiError("Invalid project ID", 400);
    }

    await connectDB();
    const project = await Project.findOne({
      _id: id,
      deletedAt: { $exists: false },
    }).select("developerId");

    if (!project) return apiError("Project not found", 404);

    const isAdmin = user.role === "super_admin" || user.role === "moderator";
    const isDeveloper = project.developerId.toString() === user.id;

    if (!isAdmin && !isDeveloper) {
      return apiError("You don't have permission to delete this project.", 403);
    }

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

    return apiSuccess({ message: "Project deleted" });
  } catch (err) {
    return apiServerError(err, "DELETE_PROJECT");
  }
}