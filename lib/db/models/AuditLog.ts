import mongoose, { Schema, model, models, type Document, type Model } from "mongoose";

export const AUDIT_ACTIONS = [
  "property_approve",
  "property_reject",
  "property_delete",
  "property_update",
  "project_approve",
  "project_reject",
  "project_update",
  "project_delete",
  "user_verify",
  "user_reject",
  "user_suspend",
  "user_block",
  "user_role_change",
] as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export interface IAuditLog extends Document {
  _id: mongoose.Types.ObjectId;
  actorId: mongoose.Types.ObjectId;
  action: AuditAction;
  targetType: "property" | "project" | "user" | "agency";
  targetId: mongoose.Types.ObjectId;
  reason?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    actorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    action: { type: String, enum: AUDIT_ACTIONS, required: true, index: true },
    targetType: {
      type: String,
      enum: ["property", "project", "user", "agency"],
      required: true,
    },
    targetId: { type: Schema.Types.ObjectId, required: true, index: true },
    reason: { type: String, maxlength: 1000 },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
);

AuditLogSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });
AuditLogSchema.index({ actorId: 1, createdAt: -1 });

const AuditLog: Model<IAuditLog> =
  models.AuditLog || model<IAuditLog>("AuditLog", AuditLogSchema);

export default AuditLog;