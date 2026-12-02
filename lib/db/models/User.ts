import mongoose, { Schema, model, models, type Document, type Model } from "mongoose";

export const ROLES = [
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
] as const;

export type Role = (typeof ROLES)[number];

export const ACCOUNT_STATUSES = [
  "active",
  "suspended",
  "blocked",
  "pending_verification",
] as const;

export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const VERIFICATION_STATUSES = ["unverified", "pending", "verified", "rejected"] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export interface IVerificationDocument {
  type: string; // cnic, ntn, license, ownership, etc.
  url: string;
  uploadedAt: Date;
}

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  passwordHash: string;
  name: string;
  phone?: string;
  role: Role;
  status: AccountStatus;
  emailVerified: boolean;
  avatarUrl?: string;
  agencyId?: mongoose.Types.ObjectId;

  // Verification (PDF requirement)
  verificationStatus: VerificationStatus;
  verificationDocuments: IVerificationDocument[];
  verificationRejectionReason?: string;
  verifiedAt?: Date;
  verifiedBy?: mongoose.Types.ObjectId;

  // Business identifiers
  cnic?: string;
  ntn?: string;
  licenseNumber?: string;

  profileCompleted: boolean;

  lastLoginAt?: Date;
  failedLoginAttempts: number;
  lockedUntil?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const VerificationDocumentSchema = new Schema<IVerificationDocument>(
  {
    type: { type: String, required: true },
    url: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const UserSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email"],
    },
    passwordHash: { type: String, required: true, select: false },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: {
      type: String,
      trim: true,
      match: [/^\+?[0-9\s-]{10,15}$/, "Invalid phone number"],
    },
    role: { type: String, enum: ROLES, default: "buyer_tenant", required: true, index: true },
    status: { type: String, enum: ACCOUNT_STATUSES, default: "pending_verification", index: true },
    emailVerified: { type: Boolean, default: false },
    avatarUrl: { type: String },
    agencyId: { type: Schema.Types.ObjectId, ref: "Agency", index: true },

    verificationStatus: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: "unverified",
      index: true,
    },
    verificationDocuments: { type: [VerificationDocumentSchema], default: [] },
    verificationRejectionReason: { type: String },
    verifiedAt: { type: Date },
    verifiedBy: { type: Schema.Types.ObjectId, ref: "User" },

    cnic: { type: String, trim: true },
    ntn: { type: String, trim: true },
    licenseNumber: { type: String, trim: true },

    profileCompleted: { type: Boolean, default: false, index: true },

    lastLoginAt: { type: Date },
    failedLoginAttempts: { type: Number, default: 0, select: false },
    lockedUntil: { type: Date, select: false },
  },
  { timestamps: true, versionKey: false }
);

UserSchema.index({ role: 1, status: 1 });
UserSchema.index({ verificationStatus: 1, role: 1 });

const User: Model<IUser> =
  models.User || model<IUser>("User", UserSchema);

export default User;