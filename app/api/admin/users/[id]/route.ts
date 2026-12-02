import { NextRequest } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongodb";
import User from "@/lib/db/models/User";
import AuditLog from "@/lib/db/models/AuditLog";
import { requireRole } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { verificationReviewSchema } from "@/lib/validations/verification.schema";

/**
 * GET /api/admin/users/[id]
 * Admin user details dekhe (verification docs ke sath).
 */

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole("super_admin", "moderator");
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return apiError("Invalid user ID", 400);
    }

    await connectDB();

    const user = await User.findById(id)
      .select("-passwordHash -failedLoginAttempts -lockedUntil")
      .lean();

    if (!user) return apiError("User not found", 404);

    return apiSuccess({ user });
  } catch (err) {
    return apiServerError(err, "GET_ADMIN_USER");
  }
}

/**
 * PATCH /api/admin/users/[id]
 *
 * Body:
 *   { action: "status", status: "active" | "suspended" | "blocked" }
 *   { action: "role", role: "agent" | "agency_admin" | "developer" | ... }
 *   { action: "verify", status: "verified" | "rejected", rejectionReason?: string }
 */

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireRole("super_admin", "moderator");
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

    const user = await User.findById(id);
    if (!user) return apiError("User not found", 404);

    const action = body.action as string;

    /* ============================================
       ACTION: status (suspend / block / activate)
       ============================================ */
    if (action === "status") {
      const status = body.status as string;
      if (!["active", "suspended", "blocked", "pending_verification"].includes(status)) {
        return apiError("Invalid status", 400);
      }

      // Khud ko suspend/block nahi kar sakta
      if (user._id.toString() === actor.id && status !== "active") {
        return apiError("You cannot suspend your own account.", 400);
      }

      // Sirf super_admin kisi doosre super_admin ko suspend kar sakta
      if (user.role === "super_admin" && actor.role !== "super_admin") {
        return apiError("Only super admin can modify another super admin.", 403);
      }

      user.status = status as typeof user.status;
      await user.save();

      try {
        await AuditLog.create({
          actorId: actor.id,
          action: status === "suspended" ? "user_suspend" : status === "blocked" ? "user_block" : "user_verify",
          targetType: "user",
          targetId: user._id,
          metadata: { from: user.status, to: status },
        });
      } catch {}

      return apiSuccess({
        user: {
          _id: user._id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status,
          verificationStatus: user.verificationStatus,
        },
      });
    }

    /* ============================================
       ACTION: role (change)
       ============================================ */
    if (action === "role") {
      // Sirf super_admin role change kar sakta
      if (actor.role !== "super_admin") {
        return apiError("Only super admin can change roles.", 403);
      }

      const newRole = body.role as string;
      const validRoles = [
        "buyer_tenant",
        "owner",
        "agent",
        "agency_admin",
        "developer",
        "content_editor",
        "moderator",
        "support_officer",
        "finance_operator",
        "super_admin",
      ];
      if (!validRoles.includes(newRole)) {
        return apiError("Invalid role", 400);
      }

      if (user._id.toString() === actor.id) {
        return apiError("You cannot change your own role.", 400);
      }

      const oldRole = user.role;
      user.role = newRole as typeof user.role;
      await user.save();

      try {
        await AuditLog.create({
          actorId: actor.id,
          action: "user_role_change",
          targetType: "user",
          targetId: user._id,
          metadata: { from: oldRole, to: newRole },
        });
      } catch {}

      return apiSuccess({ user: { _id: user._id, role: user.role } });
    }

    /* ============================================
       ACTION: verify (verification approve/reject)
       ============================================ */
    if (action === "verify") {
      const parsed = verificationReviewSchema.safeParse(body);
      if (!parsed.success) {
        return apiError(parsed.error.issues[0].message, 400, "VALIDATION_ERROR");
      }

      user.verificationStatus = parsed.data.status;
      if (parsed.data.status === "verified") {
        user.verifiedAt = new Date();
        user.verifiedBy = new mongoose.Types.ObjectId(actor.id);
        user.verificationRejectionReason = undefined;
      } else {
        user.verificationRejectionReason = parsed.data.rejectionReason;
      }
      await user.save();

      try {
        await AuditLog.create({
          actorId: actor.id,
          action: parsed.data.status === "verified" ? "user_verify" : "user_reject",
          targetType: "user",
          targetId: user._id,
          reason: parsed.data.rejectionReason,
        });
      } catch {}

      return apiSuccess({ user: { _id: user._id, verificationStatus: user.verificationStatus } });
    }

    return apiError("Invalid action. Use: status, role, verify", 400);
  } catch (err) {
    return apiServerError(err, "UPDATE_ADMIN_USER");
  }
}

/**
 * DELETE /api/admin/users/[id]
 * Hard delete — sirf super_admin.
 */

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const actor = await requireRole("super_admin");
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return apiError("Invalid user ID", 400);
    }

    await connectDB();
    const user = await User.findById(id);
    if (!user) return apiError("User not found", 404);

    // Khud ko delete nahi kar sakta
    if (user._id.toString() === actor.id) {
      return apiError("You cannot delete your own account.", 400);
    }

    await User.findByIdAndDelete(id);

    try {
      await AuditLog.create({
        actorId: actor.id,
        action: "user_suspend",
        targetType: "user",
        targetId: user._id,
        metadata: { deleted: true, email: user.email },
      });
    } catch {}

    return apiSuccess({ message: "User deleted successfully" });
  } catch (err) {
    return apiServerError(err, "DELETE_USER");
  }
}