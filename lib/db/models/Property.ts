// FILE PATH: lib/db/models/Property.ts   (REPLACE)
import mongoose, { Schema, model, models, type Document, type Model } from "mongoose";
import { SECTORS, type Sector } from "@/lib/constants/listing-options";

export const PROPERTY_STATUSES = ["pending", "approved", "rejected", "sold", "rented", "paused", "expired"] as const;
export type PropertyStatus = (typeof PROPERTY_STATUSES)[number];

export const PROPERTY_PURPOSES = ["For Sale", "For Rent"] as const;
export type PropertyPurpose = (typeof PROPERTY_PURPOSES)[number];

export const PROPERTY_LISTING_SOURCES = ["owner", "agent", "agency", "developer", "admin"] as const;
export type PropertyListingSource = (typeof PROPERTY_LISTING_SOURCES)[number];

export const PROPERTY_AREA_UNITS = ["Marla", "Kanal", "Sq. Ft.", "Sq. Yd.", "Sq. M.", "Acre"] as const;
export type PropertyAreaUnit = (typeof PROPERTY_AREA_UNITS)[number];

export interface IVerificationDoc {
  type: string; // e.g. "cnic", "ownership", "allotment", "authority_letter"
  url: string;
  uploadedAt: Date;
}

export interface IProperty extends Document {
  _id: mongoose.Types.ObjectId;
  ownerId: mongoose.Types.ObjectId;
  slug: string; // SEO URL — unique
  title: string;
  description: string;
  price: number;

  // Geography (PDF requirement)
  province?: string;
  city: string;
  district?: string;
  locality?: string;
  society?: string;
  location: string; // free-text address line

  sector?: Sector; // Residential / Commercial / Agricultural / Industrial
  category: string; // website search: homes / plots / commercial
  type: string; // House / Flat / Shop / etc.
  purpose: PropertyPurpose;

  // Area with unit
  area: string; // display string e.g. "10 Marla"
  areaUnit?: PropertyAreaUnit;
  areaValue?: number; // normalised for sorting/filtering

  beds?: number;
  baths?: number;
  furnishing?: string;
  possessionStatus?: string;
  propertyCondition?: string; // lib/constants/listing-options.ts

  // Map ka pin (form me pate se khud lagta hai)
  lat?: number;
  lng?: number;

  amenities: string[];
  images: string[];

  // Professional listing fields (listing form)
  ownershipType?: "owner" | "authorized";
  block?: string; // Block / Phase / Sector
  unitNumber?: string; // House / plot / unit no. (sirf admin ko, public par nahi)
  kitchens?: number;
  floors?: number;
  yearBuilt?: number;
  priceNegotiable?: boolean;
  installmentAvailable?: boolean;
  advanceAmount?: number;
  monthlyInstallment?: number;
  installmentMonths?: number;
  securityDeposit?: number;
  availableFrom?: Date;
  videoUrl?: string;
  /** User ne kab maana ke ghalat maloomat ki zimmedari us ki hai */
  declarationAcceptedAt?: Date;

  // Listing source & linkage
  listingSource: PropertyListingSource;
  agencyId?: mongoose.Types.ObjectId;
  developerId?: mongoose.Types.ObjectId;
  projectId?: mongoose.Types.ObjectId;

  // Moderation
  status: PropertyStatus;
  rejectionReason?: string;
  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;

  // Verification
  verificationDocuments: IVerificationDoc[];

  // Lifecycle
  views: number;
  lastReconfirmedAt?: Date;
  deletedAt?: Date; // soft delete

  isDemo?: boolean;
  isDummy?: boolean; // frontend compatibility

  createdAt: Date;
  updatedAt: Date;
}

const VerificationDocSchema = new Schema<IVerificationDoc>(
  {
    type: { type: String, required: true },
    url: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const PropertySchema = new Schema<IProperty>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 5000 },
    price: { type: Number, required: true, min: 0 },

    province: { type: String, trim: true },
    city: { type: String, required: true, trim: true, index: true },
    district: { type: String, trim: true },
    locality: { type: String, trim: true },
    society: { type: String, trim: true },
    location: { type: String, required: true, trim: true },

    sector: { type: String, enum: SECTORS, index: true },
    category: { type: String, required: true, trim: true },
    type: { type: String, required: true, trim: true },
    purpose: { type: String, enum: PROPERTY_PURPOSES, required: true, index: true },

    area: { type: String, required: true },
    areaUnit: { type: String, enum: PROPERTY_AREA_UNITS },
    areaValue: { type: Number, index: true },

    beds: { type: Number, min: 0 },
    baths: { type: Number, min: 0 },
    furnishing: { type: String },
    possessionStatus: { type: String },
    propertyCondition: { type: String },
    lat: { type: Number, min: -90, max: 90 },
    lng: { type: Number, min: -180, max: 180 },

    amenities: [{ type: String }],
    images: { type: [String], default: [] },

    ownershipType: { type: String, enum: ["owner", "authorized"] },
    block: { type: String, trim: true, maxlength: 80 },
    unitNumber: { type: String, trim: true, maxlength: 40 },
    kitchens: { type: Number, min: 0, max: 20 },
    floors: { type: Number, min: 0, max: 100 },
    yearBuilt: { type: Number, min: 1900, max: 2100 },
    priceNegotiable: { type: Boolean },
    installmentAvailable: { type: Boolean },
    advanceAmount: { type: Number, min: 0 },
    monthlyInstallment: { type: Number, min: 0 },
    installmentMonths: { type: Number, min: 0, max: 600 },
    securityDeposit: { type: Number, min: 0 },
    availableFrom: { type: Date },
    videoUrl: { type: String, trim: true, maxlength: 400 },
    declarationAcceptedAt: { type: Date },

    listingSource: {
      type: String,
      enum: PROPERTY_LISTING_SOURCES,
      default: "owner",
      index: true,
    },
    agencyId: { type: Schema.Types.ObjectId, ref: "Agency", index: true },
    developerId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    projectId: { type: Schema.Types.ObjectId, ref: "Project", index: true },

    status: {
      type: String,
      enum: PROPERTY_STATUSES,
      default: "pending",
      index: true,
    },
    rejectionReason: { type: String },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },

    verificationDocuments: { type: [VerificationDocSchema], default: [] },

    views: { type: Number, default: 0, index: true },
    lastReconfirmedAt: { type: Date },
    deletedAt: { type: Date, index: true },

    isDemo: { type: Boolean, default: false },
    isDummy: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, versionKey: false }
);

// Existing indexes
PropertySchema.index({ status: 1, createdAt: -1 });
PropertySchema.index({ city: 1, purpose: 1, status: 1 });

// New indexes (admin queue, ordering, search)
PropertySchema.index({ isDummy: 1, status: 1, createdAt: -1 });
PropertySchema.index({ status: 1, listingSource: 1, createdAt: -1 });
PropertySchema.index({ ownerId: 1, status: 1, createdAt: -1 });
PropertySchema.index({ developerId: 1, status: 1, createdAt: -1 });
PropertySchema.index({ city: 1, type: 1, status: 1 });

const Property: Model<IProperty> =
  models.Property || model<IProperty>("Property", PropertySchema);

export default Property;