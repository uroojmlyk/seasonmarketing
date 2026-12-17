// FILE PATH: app/api/admin/users/[id]/route.ts   (REPLACE)
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongodb";
import User from "@/lib/db/models/User";
import { isPublicRoleId as isPublicRole, isRoleId } from "@/lib/auth/role-config";
import AuditLog from "@/lib/db/models/AuditLog";
import { requireRole } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { verificationReviewSchema } from "@/lib/validations/verification.schema";
import { adminUserEditSchema, checkRoleProfile } from "@/lib/validations/auth.schema";
import { profileSet } from "@/lib/auth/profile-fields";
import { documentViewUrl } from "@/lib/uploads/user-documents";

const SIX_MONTHS_MS = 183 * 24 * 60 * 60 * 1000;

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

    // Private documents (CNIC, licence) ka signed link sirf admin ko
    const documents = (user.verificationDocuments ?? []).map((d) => ({
      id: d.publicId ?? d.url ?? "",
      kind: d.type,
      fileName: d.fileName ?? "",
      private: !!d.private,
      isPdf: d.resourceType === "raw" || /\.pdf($|\?)/i.test(d.url ?? ""),
      viewUrl: documentViewUrl(d),
      uploadedAt: d.uploadedAt ?? null,
    }));

    return apiSuccess({ user: { ...user, verificationDocuments: undefined }, documents });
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
 *   { action: "approve" }                       -> account active + verified (free plan ho to 6 mahine trial)
 *   { action: "reject", reason: string }        -> verification rejected (user ko wajah dikhti hai)
 *   { action: "edit", data: { ...fields } }     -> admin user ki info badle (role rules apply)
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
      // Sab 17 roles (12 public + staff) lib/auth/role-config.ts se
      if (!isRoleId(newRole)) {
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
        // Pehle sirf badge lagta tha, account "pending" hi rehta tha. Ab active bhi hota hai.
        if (user.status === "pending_verification") user.status = "active";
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

    /* ============================================
       ACTION: approve (ek click: active + verified)
       ============================================ */
    if (action === "approve") {
      if (user.role === "super_admin" && actor.role !== "super_admin") {
        return apiError("Only super admin can modify another super admin.", 403);
      }
      const now = new Date();
      user.status = "active";
      user.verificationStatus = "verified";
      user.verifiedAt = now;
      user.verifiedBy = new mongoose.Types.ObjectId(actor.id);
      user.verificationRejectionReason = undefined;
      if (user.profile?.plan === "free_6m" && !user.profile.trialEndsAt) {
        user.set("profile.trialEndsAt", new Date(now.getTime() + SIX_MONTHS_MS));
      }
      await user.save();

      try {
        await AuditLog.create({ actorId: actor.id, action: "user_verify", targetType: "user", targetId: user._id });
      } catch {}

      return apiSuccess({ user: { _id: user._id, status: user.status, verificationStatus: user.verificationStatus } });
    }

    /* ============================================
       ACTION: reject (wajah lazmi)
       ============================================ */
    if (action === "reject") {
      const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 1000) : "";
      if (reason.length < 5) {
        return NextResponse.json(
          { success: false, error: "Please write the reason (the user will see it).", code: "VALIDATION_ERROR", fieldErrors: { reason: "Please write the reason." } },
          { status: 400 }
        );
      }
      user.verificationStatus = "rejected";
      user.verificationRejectionReason = reason;
      if (user.status === "active" && user._id.toString() !== actor.id && user.role !== "super_admin") {
        user.status = "pending_verification";
      }
      await user.save();

      try {
        await AuditLog.create({ actorId: actor.id, action: "user_reject", targetType: "user", targetId: user._id, reason });
      } catch {}

      return apiSuccess({ user: { _id: user._id, status: user.status, verificationStatus: user.verificationStatus } });
    }

    /* ============================================
       ACTION: edit (admin user ki info badle)
       ============================================ */
    if (action === "edit") {
      if (user.role === "super_admin" && actor.role !== "super_admin") {
        return apiError("Only super admin can modify another super admin.", 403);
      }

      const data = body.data;
      const role = user.role;
      const schema = adminUserEditSchema.superRefine((v, ctx) => {
        if (isPublicRole(role)) checkRoleProfile(role, v, ctx, false);
      });
      const parsed = schema.safeParse(data);
      if (!parsed.success) {
        const fieldErrors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const key = issue.path.join(".") || "form";
          if (!fieldErrors[key]) fieldErrors[key] = issue.message;
        }
        return NextResponse.json(
          { success: false, error: parsed.error.issues[0].message, code: "VALIDATION_ERROR", fieldErrors },
          { status: 400 }
        );
      }
      const d = parsed.data;
      const others = { _id: { $ne: user._id } };

      // Duplicate checks (email, mobile, WhatsApp, CNIC)
      if (d.email && d.email !== user.email && (await User.exists({ ...others, email: d.email }))) {
        return NextResponse.json({ success: false, error: "This email is used by another account.", code: "EMAIL_EXISTS", fieldErrors: { email: "Used by another account." } }, { status: 409 });
      }
      if (d.phone && d.phone !== user.phone && (await User.exists({ ...others, phone: d.phone }))) {
        return NextResponse.json({ success: false, error: "This mobile number is used by another account.", code: "PHONE_EXISTS", fieldErrors: { phone: "Used by another account." } }, { status: 409 });
      }
      if (d.whatsapp && d.whatsapp !== user.profile?.whatsapp && (await User.exists({ ...others, $or: [{ phone: d.whatsapp }, { "profile.whatsapp": d.whatsapp }] }))) {
        return NextResponse.json({ success: false, error: "This WhatsApp number is used by another account.", code: "PHONE_EXISTS", fieldErrors: { whatsapp: "Used by another account." } }, { status: 409 });
      }
      if (d.cnic && d.cnic !== user.cnic && (await User.exists({ ...others, cnic: d.cnic }))) {
        return NextResponse.json({ success: false, error: "This CNIC is used by another account.", code: "CNIC_EXISTS", fieldErrors: { cnic: "Used by another account." } }, { status: 409 });
      }

      const set: Record<string, unknown> = {};
      if (d.name) set.name = d.name;
      if (d.email) set.email = d.email;
      if (d.phone) set.phone = d.phone;
      if (d.cnic !== undefined) set.cnic = d.cnic;
      else if (data && typeof data === "object" && "cnic" in data) set.cnic = "";
      Object.assign(set, profileSet(role, d, data, { extras: true, enrolment: true }));
      if (d.source) set["profile.source"] = d.source;
      if (data && typeof data === "object" && "referralCode" in data) set["profile.referralCode"] = d.referralCode ?? "";

      if (Object.keys(set).length === 0) return apiSuccess({ updated: false });

      // Purane users ke paas profile object nahi hota: pehle khali object bana do
      if (!user.profile) await User.updateOne({ _id: user._id }, { $set: { profile: {} } });
      await User.updateOne({ _id: user._id }, { $set: set }, { runValidators: true });

      try {
        await AuditLog.create({
          actorId: actor.id,
          action: "user_verify",
          targetType: "user",
          targetId: user._id,
          metadata: { edited: Object.keys(set) },
        });
      } catch {}

      return apiSuccess({ updated: true });
    }

    return apiError("Invalid action. Use: status, role, verify, approve, reject, edit", 400);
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