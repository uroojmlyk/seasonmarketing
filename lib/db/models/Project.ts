// FILE PATH: lib/db/models/Project.ts   (UPDATED)
import mongoose, { Schema, model, models, type Document, type Model } from "mongoose";

export const PROJECT_MODERATION_STATUSES = ["pending", "approved", "rejected", "paused"] as const;
export type ProjectModerationStatus = (typeof PROJECT_MODERATION_STATUSES)[number];

export const PROJECT_BUILD_STATUSES = [
  "Launching Soon",
  "Under Construction",
  "Ready for Possession",
] as const;
export type ProjectBuildStatus = (typeof PROJECT_BUILD_STATUSES)[number];

export interface IProjectVerificationDoc {
  type: string;
  url: string;
  uploadedAt: Date;
}

export interface IProject extends Document {
  _id: mongoose.Types.ObjectId;
  developerId: mongoose.Types.ObjectId;
  slug: string;
  name: string;

  // Geography
  province?: string;
  city: string;
  district?: string;
  locality?: string;
  location: string;
  lat?: number;        // NEW: map pin
  lng?: number;        // NEW: map pin

  status: ProjectBuildStatus;
  unitType: string;    // NEW: unit type
  moderationStatus: ProjectModerationStatus;
  rejectionReason?: string;
  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;

  totalUnits: number;
  soldUnits: number;
  startingPrice: number;
  description: string;

  launchDate?: Date;      // NEW: key date
  possessionDate?: Date;  // NEW: key date

  amenities: string[];
  images: string[];
  brochureUrl?: string;

  verificationDocuments: IProjectVerificationDoc[];

  deletedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const ProjectVerificationDocSchema = new Schema<IProjectVerificationDoc>(
  {
    type: { type: String, required: true },
    url: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ProjectSchema = new Schema<IProject>(
  {
    developerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 200 },

    province: { type: String, trim: true },
    city: { type: String, required: true, trim: true, index: true },
    district: { type: String, trim: true },
    locality: { type: String, trim: true },
    location: { type: String, required: true, trim: true },
    lat: { type: Number },   // NEW
    lng: { type: Number },   // NEW

    status: { type: String, enum: PROJECT_BUILD_STATUSES, required: true },
    unitType: { type: String, required: true, trim: true },   // NEW
    moderationStatus: {
      type: String,
      enum: PROJECT_MODERATION_STATUSES,
      default: "pending",
      index: true,
    },
    rejectionReason: { type: String },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },

    totalUnits: { type: Number, required: true, min: 1 },
    soldUnits: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: function (this: unknown, v: number) {
          const total = (this as { totalUnits?: number }).totalUnits;
          return typeof total !== "number" || v <= total;
        },
        message: "soldUnits cannot exceed totalUnits",
      },
    },
    startingPrice: { type: Number, required: true, min: 0 },
    description: { type: String, required: true, maxlength: 5000 },

    launchDate: { type: Date },       // NEW
    possessionDate: { type: Date },   // NEW

    amenities: [{ type: String }],
    images: { type: [String], default: [] },
    brochureUrl: { type: String },

    verificationDocuments: { type: [ProjectVerificationDocSchema], default: [] },

    deletedAt: { type: Date, index: true },
  },
  { timestamps: true, versionKey: false }
);

ProjectSchema.index({ developerId: 1, moderationStatus: 1, createdAt: -1 });
ProjectSchema.index({ moderationStatus: 1, createdAt: -1 });
ProjectSchema.index({ city: 1, moderationStatus: 1 });
ProjectSchema.index({ city: 1, lat: 1, lng: 1 }); // NEW: geo index

const Project: Model<IProject> =
  models.Project || model<IProject>("Project", ProjectSchema);

export default Project;