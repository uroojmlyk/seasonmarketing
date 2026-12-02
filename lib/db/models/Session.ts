import mongoose, { Schema, model, models, type Document, type Model } from "mongoose";

/**
 * Session model.
 * Har login pe ek session create hota hai with refresh token.
 * Logout ya "sign out all devices" pe session delete hota hai.
 */

export interface ISession extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  refreshTokenHash: string; // Hashed refresh token
  userAgent?: string;
  ipAddress?: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SessionSchema = new Schema<ISession>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    refreshTokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false, // Never expose
    },
    userAgent: {
      type: String,
      maxlength: 500,
    },
    ipAddress: {
      type: String,
      maxlength: 100,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // MongoDB TTL index — auto-delete expired
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Cleanup queries ke liye
SessionSchema.index({ userId: 1, expiresAt: -1 });

const Session: Model<ISession> =
  models.Session || model<ISession>("Session", SessionSchema);

export default Session;