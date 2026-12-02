import mongoose, { Schema, model, models, type Document, type Model } from "mongoose";

export interface IAgencyVerificationDoc {
  type: string;
  url: string;
  uploadedAt: Date;
}

export interface IAgency extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  logoUrl?: string;
  description?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  verified: boolean;
  verifiedAt?: Date;
  verifiedBy?: mongoose.Types.ObjectId;
  verificationDocuments: IAgencyVerificationDoc[];
  createdAt: Date;
  updatedAt: Date;
}

const AgencyVerificationDocSchema = new Schema<IAgencyVerificationDoc>(
  {
    type: { type: String, required: true },
    url: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const AgencySchema = new Schema<IAgency>(
  {
    name: { type: String, required: true, trim: true, maxlength: 150 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
      match: [/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"],
    },
    logoUrl: { type: String },
    description: { type: String, maxlength: 1000 },
    phone: {
      type: String,
      trim: true,
      match: [/^\+?[0-9\s-]{10,15}$/, "Invalid phone number"],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email"],
    },
    address: { type: String, maxlength: 300 },
    city: { type: String, maxlength: 100 },
    verified: { type: Boolean, default: false, index: true },
    verifiedAt: { type: Date },
    verifiedBy: { type: Schema.Types.ObjectId, ref: "User" },
    verificationDocuments: { type: [AgencyVerificationDocSchema], default: [] },
  },
  { timestamps: true, versionKey: false }
);

AgencySchema.index({ slug: 1 }, { unique: true });
AgencySchema.index({ verified: 1, city: 1 });

const Agency: Model<IAgency> =
  models.Agency || model<IAgency>("Agency", AgencySchema);

export default Agency;