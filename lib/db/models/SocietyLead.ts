// FILE PATH: lib/db/models/SocietyLead.ts   (NEW)
import { Schema, model, models, type Document, type Model } from "mongoose";

export const SOCIETY_LEAD_STATUSES = ["new", "contacted", "closed"] as const;
export type SocietyLeadStatus = (typeof SOCIETY_LEAD_STATUSES)[number];

export interface ISocietyLead extends Document {
  societySlug: string;
  societyName: string;
  name: string;
  phone: string;
  cityCountry?: string;
  block?: string;
  plotSize?: string;
  paymentType?: string;
  buyerType: "local" | "overseas";
  message?: string;
  sourcePath?: string;
  status: SocietyLeadStatus;
  createdAt: Date;
  updatedAt: Date;
}

const SocietyLeadSchema = new Schema<ISocietyLead>(
  {
    societySlug: { type: String, required: true, index: true, maxlength: 120 },
    societyName: { type: String, required: true, maxlength: 160 },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    cityCountry: { type: String, trim: true, maxlength: 100 },
    block: { type: String, trim: true, maxlength: 160 },
    plotSize: { type: String, trim: true, maxlength: 60 },
    paymentType: { type: String, trim: true, maxlength: 40 },
    buyerType: { type: String, enum: ["local", "overseas"], default: "local" },
    message: { type: String, trim: true, maxlength: 1500 },
    sourcePath: { type: String, maxlength: 200 },
    status: { type: String, enum: SOCIETY_LEAD_STATUSES, default: "new", index: true },
  },
  { timestamps: true, versionKey: false }
);

SocietyLeadSchema.index({ status: 1, createdAt: -1 });

const SocietyLead: Model<ISocietyLead> =
  models.SocietyLead || model<ISocietyLead>("SocietyLead", SocietyLeadSchema);

export default SocietyLead;