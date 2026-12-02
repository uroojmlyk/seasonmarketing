import mongoose, { Schema, model, models, type Document, type Model } from "mongoose";

export const ENQUIRY_STATUSES = ["pending", "replied", "closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export interface IEnquiry extends Document {
  _id: mongoose.Types.ObjectId;
  propertyId: mongoose.Types.ObjectId;
  buyerId: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  message: string;
  status: EnquiryStatus;
  replyMessage?: string;
  repliedAt?: Date;
  repliedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    propertyId: { type: Schema.Types.ObjectId, ref: "Property", required: true, index: true },
    buyerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    message: { type: String, required: true, maxlength: 2000 },
    status: { type: String, enum: ENQUIRY_STATUSES, default: "pending", index: true },
    replyMessage: { type: String, maxlength: 2000 },
    repliedAt: { type: Date },
    repliedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, versionKey: false }
);

// Dashboard & owner inbox queries
EnquirySchema.index({ buyerId: 1, createdAt: -1 });
EnquirySchema.index({ ownerId: 1, status: 1, createdAt: -1 });

const Enquiry: Model<IEnquiry> =
  models.Enquiry || model<IEnquiry>("Enquiry", EnquirySchema);

export default Enquiry;