// FILE PATH: lib/db/models/User.ts   (REPLACE)
import mongoose, { Schema, model, models, type Document, type Model } from "mongoose";
import { ALL_ROLE_IDS } from "@/lib/auth/role-config";

// Saare roles lib/auth/role-config.ts se (12 public + staff + super admin)
export const ROLES = ALL_ROLE_IDS;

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
  type: string; // cnic, ntn, license, ownership, profile_photo, logo, visiting_card, licence_doc
  /** Public file ka URL. Private (CNIC, licence) me khali: admin ko signed link milta hai */
  url?: string;
  /** Cloudinary public id (private files ke liye zaroori) */
  publicId?: string;
  resourceType?: "image" | "raw";
  private?: boolean;
  fileName?: string;
  uploadedAt: Date;
}

export interface ITeamMember {
  name: string;
  mobile: string;
  role: string; // admin / agent / viewer
}

/** Sign up par li gayi business / profile details (enrolment form ke mutabiq) */
export interface IUserProfile {
  businessName?: string;
  whatsapp?: string;
  province?: string;
  city?: string;
  areas?: string;
  yearsExperience?: string;
  dealsIn?: string[];
  about?: string;
  /** Role-specific jawab. Keys lib/auth/role-fields.ts ki allowlist se validate hoti hain. */
  details?: Record<string, string>;
  source?: string;
  referralCode?: string;
  whatsappUpdates?: boolean;
  termsAcceptedAt?: Date;

  /* Enrolment form ke baqi fields */
  jobRole?: string;
  officeAddress?: string;
  mapLink?: string;
  officeHours?: string;
  specialities?: string;
  languages?: string[];
  facebook?: string;
  instagramTiktok?: string;
  youtube?: string;
  website?: string;
  praNo?: string;
  reraNo?: string;
  plan?: string;
  interests?: string[];
  team?: ITeamMember[];
  teamShareLeads?: boolean;
  truthAcceptedAt?: Date;
  conductAcceptedAt?: Date;
  /** Free 6 months plan: approval ki tareekh + 6 mahine */
  trialEndsAt?: Date;
  /** Individual enrolment form (3 steps) ki poori detail: father name, district, address,
   *  qualification, business experience, deals, social links, interests. */
  enrolment?: IEnrolment;
}

export interface IEnrolment {
  /** 1 = purana 3 step form, 2 = 8 section enrollment form, 3 = registration forms A / B / C / D / E */
  version: number;
  /** Version 3: form aur asal category (jaise "Sub-Dealer") */
  form?: "A" | "B" | "C" | "D" | "E";
  category?: string;
  /** Form D: authorised projects */
  projects?: {
    name: string;
    developer: string;
    code?: string;
    authorisedFor?: string[];
    unitsSold?: string;
    salesStaff?: string;
    siteOffice?: string;
  }[];
  otherProjects?: string[];
  /** Form C: kya banate hain, main projects aur Season Marketing se kaunsi services chahiye */
  buildTypes?: string[];
  mainProjects?: { name: string; location?: string; status?: string }[];
  servicesNeeded?: string[];
  fatherName?: string;
  dob?: string;
  district?: string;
  address?: string;
  businessPhone?: string;
  qualification?: { level: string; subject?: string; year?: string };
  business?: {
    name?: string;
    establishedOn?: string;
    yearsExperience?: string;
    email?: string;
    role?: string;
    address?: string;
    workArea?: string;
    phone?: string;
    officeAddress?: string;
    societies?: string[];
    establishedYear?: string;
    city?: string;
    staff?: string;
    /** Business forms (B / C / D): business WhatsApp, optional personal number, office ka province / district */
    whatsapp?: string;
    personalPhone?: string;
    province?: string;
    district?: string;
  };
  deals?: Partial<Record<"buying" | "selling" | "rent" | "construction", string[]>>;
  /** Professional experience: type -> kitne deals / projects */
  experience?: Partial<Record<"buySell" | "rent" | "construction", Record<string, number>>>;
  social?: { platform: string; url: string }[];
  interest?: { cities?: string[]; propertyTypes?: string[]; societies?: string[]; budget?: string; types?: string[] };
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
  profile?: IUserProfile;

  lastLoginAt?: Date;
  failedLoginAttempts: number;
  lockedUntil?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const VerificationDocumentSchema = new Schema<IVerificationDocument>(
  {
    type: { type: String, required: true },
    url: { type: String },
    publicId: { type: String },
    resourceType: { type: String, enum: ["image", "raw"] },
    private: { type: Boolean },
    fileName: { type: String, maxlength: 200 },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const TeamMemberSchema = new Schema<ITeamMember>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    mobile: { type: String, required: true, trim: true, maxlength: 20 },
    role: { type: String, required: true, trim: true, maxlength: 20 },
  },
  { _id: false }
);

const UserProfileSchema = new Schema<IUserProfile>(
  {
    businessName: { type: String, trim: true, maxlength: 150 },
    whatsapp: { type: String, trim: true, maxlength: 20 },
    province: { type: String, trim: true, maxlength: 60 },
    city: { type: String, trim: true, maxlength: 60, index: true },
    areas: { type: String, trim: true, maxlength: 300 },
    yearsExperience: { type: String, trim: true, maxlength: 40 },
    dealsIn: { type: [String], default: undefined },
    about: { type: String, trim: true, maxlength: 600 },
    details: { type: Schema.Types.Mixed },
    source: { type: String, trim: true, maxlength: 60 },
    referralCode: { type: String, trim: true, maxlength: 40 },
    whatsappUpdates: { type: Boolean },
    termsAcceptedAt: { type: Date },

    jobRole: { type: String, trim: true, maxlength: 60 },
    officeAddress: { type: String, trim: true, maxlength: 200 },
    mapLink: { type: String, trim: true, maxlength: 500 },
    officeHours: { type: String, trim: true, maxlength: 100 },
    specialities: { type: String, trim: true, maxlength: 200 },
    languages: { type: [String], default: undefined },
    facebook: { type: String, trim: true, maxlength: 300 },
    instagramTiktok: { type: String, trim: true, maxlength: 300 },
    youtube: { type: String, trim: true, maxlength: 300 },
    website: { type: String, trim: true, maxlength: 300 },
    praNo: { type: String, trim: true, maxlength: 60 },
    reraNo: { type: String, trim: true, maxlength: 60 },
    plan: { type: String, trim: true, maxlength: 30 },
    interests: { type: [String], default: undefined },
    team: { type: [TeamMemberSchema], default: undefined },
    teamShareLeads: { type: Boolean },
    truthAcceptedAt: { type: Date },
    conductAcceptedAt: { type: Date },
    trialEndsAt: { type: Date },
    // Zod se pehle hi check ho chuka hota hai (lib/validations/auth.schema.ts enrolmentSchema)
    enrolment: { type: Schema.Types.Mixed, default: undefined },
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
    profile: { type: UserProfileSchema, default: undefined },

    lastLoginAt: { type: Date },
    failedLoginAttempts: { type: Number, default: 0, select: false },
    lockedUntil: { type: Date, select: false },
  },
  { timestamps: true, versionKey: false }
);

UserSchema.index({ role: 1, status: 1 });
UserSchema.index({ verificationStatus: 1, role: 1 });
// Duplicate mobile / CNIC check fast rahe (unique nahi: purane data me duplicates ho sakte hain)
UserSchema.index({ phone: 1 }, { sparse: true });
UserSchema.index({ cnic: 1 }, { sparse: true });

const User: Model<IUser> =
  models.User || model<IUser>("User", UserSchema);

export default User;