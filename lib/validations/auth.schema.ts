// FILE PATH: lib/validations/auth.schema.ts   (REPLACE)
import { z } from "zod";
import { ROLES } from "@/lib/db/models/User";
import { PUBLIC_ROLE_IDS, type PublicRoleId } from "@/lib/auth/role-config";
import { ALL_CATEGORY_LABELS, BUILD_PROJECT_STATUS, BUILD_TYPES, PROJECT_AUTHORISED_FOR, SERVICES_NEEDED, SITE_OFFICE_OPTIONS, findCategory, normalizeCategory } from "@/lib/constants/registration-forms";
import {
  DEALS_IN,
  DEALS_IN_VALUES,
  INTEREST_VALUES,
  JOB_ROLES,
  LANGUAGE_VALUES,
  PLAN_VALUES,
  PROVINCE_VALUES,
  ROLE_FORMS,
  SOURCE_OPTIONS,
  TEAM_MAX,
  TEAM_ROLE_VALUES,
  YEARS_OPTIONS,
  showsPlan,
} from "@/lib/auth/role-fields";
import {
  ALL_DEAL_OPTIONS,
  BUDGET_RANGES,
  BUSINESS_ROLES,
  EXPERIENCE_TYPES,
  PROPERTY_TYPES,
  QUALIFICATION_LEVELS,
  SOCIAL_VALUES,
  isIndividualEnrolRole,
} from "@/lib/constants/enrolment-options";

export const CNIC_REGEX = /^\d{5}-\d{7}-\d$/;
export const NTN_REGEX = /^\d{7}-\d$/;
export const PHONE_REGEX = /^\+?[0-9\s-]{10,15}$/;

/**
 * Server-side auth validation schemas.
 * Client-side validation already exists (features/auth/schemas/auth.schemas.ts)
 * - ye server-side ka gatekeeper hai. Client kabhi trust nahi.
 */

/* ============================================
   PASSWORD RULES
   ============================================ */

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number");

/* ============================================
   SIGN UP (12 public roles)
   Common fields + role-specific "details".
   details ki keys aur select options lib/auth/role-fields.ts ki allowlist se check hote hain,
   is liye koi extra / ajeeb key (jaise "$where") database tak nahi pohanchti.
   ============================================ */

/** Pakistani mobile: 03XXXXXXXXX (spaces / dash allowed, save hote waqt saaf ho jate hain) */
export const PK_MOBILE_REGEX = /^03\d{9}$/;

export function normalizePkMobile(value: string): string {
  let v = value.replace(/[\s-]/g, "");
  if (v.startsWith("+92")) v = "0" + v.slice(3);
  else if (v.startsWith("92") && v.length === 12) v = "0" + v.slice(2);
  return v;
}

const pkMobile = z
  .string()
  .trim()
  .transform(normalizePkMobile)
  .refine((v) => PK_MOBILE_REGEX.test(v), "Enter a valid mobile number, for example 0300 1234567");

const shortText = (max: number) => z.string().trim().max(max, `Maximum ${max} characters`);

const optionalText = (max: number) =>
  shortText(max)
    .optional()
    .transform((v) => (v ? v : undefined));

/** Link field: khali = undefined, warna https:// se shuru */
const optionalUrl = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Maximum ${max} characters`)
    .optional()
    .transform((v) => (v ? v : undefined))
    .refine((v) => !v || /^https?:\/\/[^\s]+\.[^\s]+$/i.test(v), "Link must start with https://");

/** Team member (agency, marketing company, builder, contractor, property manager) */
export const teamMemberSchema = z.object({
  name: z.string().trim().min(2, "Enter the team member's name").max(100),
  mobile: pkMobile,
  role: z.enum(TEAM_ROLE_VALUES, { message: "Choose a role" }),
});

/** Profile ke common fields (sign up aur profile edit dono me) */
const profileShape = {
  businessName: optionalText(150),
  whatsapp: pkMobile.optional().or(z.literal("").transform(() => undefined)),
  province: z.enum(PROVINCE_VALUES, { message: "Please choose a province" }).optional(),
  city: z
    .string()
    .trim()
    .min(2, "Please enter your city")
    .max(60)
    .regex(/^[A-Za-z .'-]+$/, "City can only contain letters")
    .optional(),
  areas: optionalText(300),
  yearsExperience: z.enum(YEARS_OPTIONS).optional(),
  dealsIn: z.array(z.enum(DEALS_IN_VALUES)).max(DEALS_IN.length).optional(),
  about: optionalText(600),
  details: z.record(z.string().max(40), z.string().trim().max(300)).optional(),

  /* Enrolment form ke baqi fields */
  jobRole: z.enum(JOB_ROLES).optional().or(z.literal("").transform(() => undefined)),
  officeAddress: optionalText(200),
  mapLink: optionalUrl(500),
  officeHours: optionalText(100),
  specialities: optionalText(200),
  languages: z.array(z.enum(LANGUAGE_VALUES)).max(10).optional(),
  facebook: optionalUrl(300),
  instagramTiktok: optionalUrl(300),
  youtube: optionalUrl(300),
  website: optionalUrl(300),
  praNo: optionalText(60),
  reraNo: optionalText(60),
  interests: z.array(z.enum(INTEREST_VALUES)).max(10).optional(),
};

/* ============================================
   INDIVIDUAL ENROLMENT (naya 3 step form)
   Buyer, Property / Direct Owner, Agent, Consultant, Online Individual.
   Sab lists allowlist se check hoti hain (koi ajeeb value DB tak nahi jati).
   ============================================ */

const placeText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Maximum ${max} characters`)
    .regex(/^[\p{L}\p{N} .,'()&/-]*$/u, "Please use letters and numbers only");

const textList = (maxItems: number, maxLen: number) => z.array(placeText(maxLen).min(1)).max(maxItems);
const dealList = z.array(z.enum(ALL_DEAL_OPTIONS)).max(ALL_DEAL_OPTIONS.length);
/** Professional experience: type -> kitne deals / projects */
const countMap = z.partialRecord(z.enum(EXPERIENCE_TYPES), z.number().int().min(0, "Enter 0 or more").max(100000));
const isoDate = z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Please enter a valid date");
const optionalYear = z
  .string()
  .trim()
  .regex(/^(19|20)\d{2}$/, "Please enter a valid year, like 2018")
  .refine((v) => +v <= new Date().getFullYear(), "This year has not come yet")
  .optional()
  .or(z.literal("").transform(() => undefined));
const optionalCount = (maxDigits: number) =>
  z
    .string()
    .trim()
    .regex(new RegExp(`^\\d{1,${maxDigits}}$`), "Enter a number")
    .optional()
    .or(z.literal("").transform(() => undefined));

/** Form D: ek authorised project */
const projectSchema = z.object({
  name: placeText(150).min(2, "Please enter the project or society name"),
  developer: placeText(150).min(2, "Please enter the developer name"),
  code: optionalText(60),
  authorisedFor: z.array(z.enum(PROJECT_AUTHORISED_FOR)).max(PROJECT_AUTHORISED_FOR.length).optional(),
  unitsSold: optionalCount(6),
  salesStaff: optionalCount(5),
  siteOffice: z.enum(SITE_OFFICE_OPTIONS).optional().or(z.literal("").transform(() => undefined)),
});

/** Form C: "Your Main Projects" ki ek row */
const mainProjectSchema = z.object({
  name: placeText(150).min(2, "Please enter the project name"),
  location: optionalText(150),
  status: z.enum(BUILD_PROJECT_STATUS).optional().or(z.literal("").transform(() => undefined)),
});

export const enrolmentSchema = z.object({
  /** 1 = purana 3 step form, 2 = 8 section enrollment form, 3 = registration forms A / B / C / D */
  version: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  /** Version 3: kaunsa form aur asal category (jaise "Sub-Dealer") */
  form: z.enum(["A", "B", "C", "D", "E"]).optional(),
  // Purana naam ("Property Consultant") khud naye naam me badal jata hai
  category: z.preprocess(normalizeCategory, z.enum(ALL_CATEGORY_LABELS as [string, ...string[]]).optional()),
  fatherName: z.string().trim().min(2, "Please enter your father's name").max(100),
  dob: isoDate
    .refine((v) => {
      const t = Date.parse(v);
      return !Number.isNaN(t) && t < Date.now() && t > Date.parse("1900-01-01");
    }, "Please enter a valid date of birth")
    .optional()
    .or(z.literal("").transform(() => undefined)),
  district: placeText(60).min(2, "Please choose your district"),
  address: z.string().trim().min(5, "Please enter your address").max(250),
  businessPhone: pkMobile.optional().or(z.literal("").transform(() => undefined)),
  qualification: z
    .object({
      level: z.enum(QUALIFICATION_LEVELS),
      subject: placeText(80).optional().transform((v) => (v ? v : undefined)),
      year: z
        .string()
        .trim()
        .regex(/^(19|20)\d{2}$/, "Please enter a valid passing year")
        .optional()
        .or(z.literal("").transform(() => undefined)),
    })
    .optional(),
  business: z
    .object({
      name: optionalText(150),
      establishedOn: z
        .string()
        .trim()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Please enter a valid date")
        .optional()
        .or(z.literal("").transform(() => undefined)),
      email: z.string().trim().toLowerCase().max(254).email("Please enter a valid business email").optional().or(z.literal("").transform(() => undefined)),
      yearsExperience: z
        .string()
        .trim()
        .regex(/^\d{1,2}$/, "Enter years as a number")
        .optional()
        .or(z.literal("").transform(() => undefined)),
      role: z.enum(BUSINESS_ROLES).optional().or(z.literal("").transform(() => undefined)),
      address: optionalText(250),
      workArea: optionalText(250),
      phone: pkMobile.optional().or(z.literal("").transform(() => undefined)),
      officeAddress: optionalText(250),
      societies: textList(40, 100).optional(),
      /** Version 3: "Established Since (Year)" */
      establishedYear: optionalYear,
      /** Form B: head office ka shehar */
      city: placeText(60).optional().or(z.literal("").transform(() => undefined)),
      /** Form B: "Number of Agents / Staff" */
      staff: optionalCount(6),
      /** Business forms (B / C / D): business ka WhatsApp, province aur district */
      whatsapp: pkMobile.optional().or(z.literal("").transform(() => undefined)),
      /** Business forms: optional personal contact number (business ka number "phone" me) */
      personalPhone: pkMobile.optional().or(z.literal("").transform(() => undefined)),
      province: optionalText(60),
      district: optionalText(60),
    })
    .optional(),
  /** Form D: "Project Authorisation" (pehla lazmi, baqi "+ Add another authorised project") */
  projects: z.array(projectSchema).max(10).optional(),
  /** Form D: "Other Projects You Are Authorised For" */
  otherProjects: textList(30, 150).optional(),
  /** Form C: "What do you build?" */
  buildTypes: z.array(z.enum(BUILD_TYPES)).max(BUILD_TYPES.length).optional(),
  /** Form C: "Your Main Projects" (+ Add project) */
  mainProjects: z.array(mainProjectSchema).max(20).optional(),
  /** Form C: "Services Needed" */
  servicesNeeded: z.array(z.enum(SERVICES_NEEDED)).max(SERVICES_NEEDED.length).optional(),
  deals: z
    .object({
      buying: dealList.optional(),
      selling: dealList.optional(),
      rent: dealList.optional(),
      construction: dealList.optional(),
    })
    .optional(),
  experience: z
    .object({
      buySell: countMap.optional(),
      rent: countMap.optional(),
      construction: countMap.optional(),
    })
    .optional(),
  social: z
    .array(
      z.object({
        platform: z.enum(SOCIAL_VALUES),
        // Link, www.… ya @username sab chalte hain (sirf khali jagah aur < > " nahi)
        url: z
          .string()
          .trim()
          .min(2)
          .max(300)
          .regex(/^[^\s<>"]+$/, "Please enter a valid link or username"),
      })
    )
    .max(10)
    .optional(),
  interest: z
    .object({
      cities: textList(40, 60).optional(),
      propertyTypes: z.array(z.enum(PROPERTY_TYPES)).max(PROPERTY_TYPES.length).optional(),
      societies: textList(80, 100).optional(),
      budget: z.enum(BUDGET_RANGES).optional().or(z.literal("").transform(() => undefined)),
      /** Business interest type (list se ya khud likha hua) */
      types: textList(20, 80).optional(),
    })
    .optional(),
});

export type EnrolmentInput = z.infer<typeof enrolmentSchema>;

/** Dashboard se tukron me update (har hissa optional) */
export const enrolmentPatchSchema = enrolmentSchema.partial();
export const ENROLMENT_KEYS = [
  "category",
  "projects",
  "otherProjects",
  "buildTypes",
  "mainProjects",
  "servicesNeeded",
  "fatherName",
  "dob",
  "district",
  "address",
  "businessPhone",
  "qualification",
  "business",
  "deals",
  "experience",
  "social",
  "interest",
] as const;

/** Sirf sign up aur admin edit me (user khud profile se nahi badalta) */
const accountExtras = {
  plan: z.enum(PLAN_VALUES).optional().or(z.literal("").transform(() => undefined)),
  team: z.array(teamMemberSchema).max(TEAM_MAX, `Maximum ${TEAM_MAX} team members`).optional(),
  teamShareLeads: z.boolean().optional(),
};

export const registerSchema = z
  .object({
    role: z.enum(PUBLIC_ROLE_IDS, { message: "Please choose your account type" }),
    name: z.string().trim().min(2, "Please enter your full name").max(100, "Name is too long"),
    email: z.string().trim().toLowerCase().max(254).email("Please enter a valid email address"),
    phone: pkMobile,
    password: passwordSchema,
    cnic: z
      .string()
      .trim()
      .regex(CNIC_REGEX, "CNIC must be in format 00000-0000000-0")
      .optional()
      .or(z.literal("").transform(() => undefined)),
    ...profileShape,
    whatsapp: pkMobile,
    source: z.enum(SOURCE_OPTIONS).optional(),
    referralCode: z
      .string()
      .trim()
      .max(40)
      .regex(/^[A-Za-z0-9-]*$/, "Referral code can only contain letters, numbers and dashes")
      .optional(),
    whatsappUpdates: z.boolean().optional(),
    /** Naya individual form ye bhejta hai (business roles ka purana form nahi) */
    enrolment: enrolmentSchema.optional(),
    ...accountExtras,
    agreeTruth: z.literal(true, { message: "Please confirm your information is true" }),
    agreeConduct: z.literal(true, { message: "Please accept the Code of Conduct" }),
    acceptTerms: z.literal(true, { message: "Please accept the terms to continue" }),
  })
  .superRefine((data, ctx) => {
    if (data.enrolment) {
      const e = data.enrolment;
      const add = (path: (string | number)[], message: string) => ctx.addIssue({ code: "custom", path, message });
      if (e.version === 3) {
        // Registration forms A / B / D: category us form ki ho aur role usi category ka
        const found = findCategory(e.category);
        if (!found || found.form.id !== e.form) add(["enrolment", "category"], "Please choose what you are registering as");
        else if (found.category.role !== data.role) add(["role"], "This category does not match the account type");
        // Qualification ab har form me optional hai
        if (e.form === "B") {
          if (!e.business?.name) add(["enrolment", "business", "name"], "Please enter your company name");
          if (!e.business?.establishedYear) add(["enrolment", "business", "establishedYear"], "Please enter the year you started");
          if (!e.business?.address) add(["enrolment", "business", "address"], "Please enter your head office address");
          if (!e.business?.city) add(["enrolment", "business", "city"], "Please choose the city of your head office");
        }
        if (e.form === "C") {
          if (!e.business?.name) add(["enrolment", "business", "name"], "Please enter your company or society name");
          if (!e.business?.establishedYear) add(["enrolment", "business", "establishedYear"], "Please enter the year you started");
          if (!e.business?.address) add(["enrolment", "business", "address"], "Please enter your head office address");
          if (!e.business?.city) add(["enrolment", "business", "city"], "Please choose the city of your head office");
          if (!e.buildTypes?.length) add(["enrolment", "buildTypes"], "Please choose what you build");
          if (!e.mainProjects?.length) add(["enrolment", "mainProjects"], "Please add at least one of your main projects");
          if (!e.servicesNeeded?.length) add(["enrolment", "servicesNeeded"], "Please choose the services you need");
        }
        if (e.form === "D") {
          if (!e.business?.name) add(["enrolment", "business", "name"], "Please enter your dealer or firm name");
          if (!e.business?.address) add(["enrolment", "business", "address"], "Please enter your office address");
          if (!e.projects?.length) add(["enrolment", "projects"], "Please add the project you are authorised to sell");
          e.projects?.forEach((p, i) => {
            if (!p.unitsSold) add(["enrolment", "projects", i, "unitsSold"], "Please enter how many units or files you sold");
          });
        }
      } else if (!isIndividualEnrolRole(data.role)) {
        // Purana individual form: purane role "details" ke required sawal nahi poochte
        ctx.addIssue({ code: "custom", path: ["role"], message: "This form is only for individual accounts" });
      }
      checkRoleProfile(data.role, data, ctx, false);
      if (!data.cnic) ctx.addIssue({ code: "custom", path: ["cnic"], message: "Please enter your CNIC number" });
      if (!data.province) ctx.addIssue({ code: "custom", path: ["province"], message: "Please choose a province" });
      if (!data.city) ctx.addIssue({ code: "custom", path: ["city"], message: "Please choose your city" });
      return;
    }
    checkRoleProfile(data.role, data, ctx, true);
    if (showsPlan(data.role) && !data.plan) {
      ctx.addIssue({ code: "custom", path: ["plan"], message: "Please choose a plan" });
    }
  });

export type RegisterInput = z.infer<typeof registerSchema>;

/** Dashboard se profile edit (sab optional, phir bhi role rules apply) */
export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  ...profileShape,
  /** Naye sign up form ki details (father name, qualification, business, interests) */
  enrolment: enrolmentPatchSchema.optional(),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

/** Admin edit: profile ke sab fields + email, mobile, CNIC, plan, team */
export const adminUserEditSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(100).optional(),
  email: z.string().trim().toLowerCase().max(254).email("Enter a valid email address").optional(),
  phone: pkMobile.optional(),
  cnic: z
    .string()
    .trim()
    .regex(CNIC_REGEX, "CNIC must be in format 00000-0000000-0")
    .optional()
    .or(z.literal("").transform(() => undefined)),
  ...profileShape,
  ...accountExtras,
  source: z.enum(SOURCE_OPTIONS).optional().or(z.literal("").transform(() => undefined)),
  referralCode: optionalText(40),
  enrolment: enrolmentPatchSchema.optional(),
});

export type AdminUserEditInput = z.infer<typeof adminUserEditSchema>;

/**
 * Role ke hisab se required fields aur details allowlist check.
 * `requireAll` = sign up (required fields lazmi); profile edit par sirf jo bheja wo check hota hai.
 */
export function checkRoleProfile(
  role: PublicRoleId,
  data: {
    businessName?: string;
    province?: string;
    city?: string;
    areas?: string;
    cnic?: string;
    details?: Record<string, string>;
  },
  ctx: z.RefinementCtx,
  requireAll: boolean
) {
  const cfg = ROLE_FORMS[role];
  const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });

  if (requireAll) {
    if (cfg.businessName?.required && !data.businessName) issue("businessName", `Please enter your ${cfg.businessName.label.toLowerCase()}`);
    if (!data.province) issue("province", "Please choose a province");
    if (!data.city) issue("city", "Please enter your city");
    if (cfg.areas?.required && !data.areas) issue("areas", `Please fill: ${cfg.areas.label.toLowerCase()}`);
    if (cfg.cnicRequired && !data.cnic) issue("cnic", "CNIC is required to verify this account type");
  }

  const details = data.details ?? {};
  const allowed = new Map(cfg.fields.map((f) => [f.name, f]));

  for (const [key, value] of Object.entries(details)) {
    const field = allowed.get(key);
    if (!field) {
      issue("details", "Unknown field in business details");
      continue;
    }
    if (!value) continue;
    if (value.length > (field.max ?? 120)) issue(`details.${key}`, `${field.label} is too long`);
    if (field.type === "select" && field.options && !field.options.includes(value)) {
      issue(`details.${key}`, `Please choose a valid option for ${field.label.toLowerCase()}`);
    }
    if (field.type === "url" && !/^https:\/\/[^\s]+\.[^\s]+$/.test(value)) {
      issue(`details.${key}`, `${field.label} must start with https://`);
    }
  }

  if (requireAll) {
    for (const f of cfg.fields) {
      if (f.required && !details[f.name]) issue(`details.${f.name}`, `Please fill: ${f.label.toLowerCase()}`);
    }
  }
}

/** Khali details values hata do (DB me saaf data) */
export function cleanDetails(details?: Record<string, string>): Record<string, string> | undefined {
  if (!details) return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(details)) if (v) out[k] = v;
  return Object.keys(out).length ? out : undefined;
}

/* ============================================
   LOGIN
   ============================================ */

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;

/* ============================================
   PROFILE COMPLETION
   Agent / Agency / Developer ke business fields.
   Buyers/Owners ke liye optional (sirf profileCompleted flip karna).
   ============================================ */


export const profileCompletionSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z
    .string()
    .trim()
    .regex(PHONE_REGEX, "Please enter a valid phone number")
    .optional(),

  /* Business identifiers */
  cnic: z
    .string()
    .trim()
    .regex(CNIC_REGEX, "CNIC must be in format 00000-0000000-0")
    .optional(),
  ntn: z
    .string()
    .trim()
    .regex(NTN_REGEX, "NTN must be in format 0000000-0")
    .optional(),
  licenseNumber: z
    .string()
    .trim()
    .min(3, "License number is too short")
    .max(60)
    .optional(),

  /* Agency (for agency_admin) */
  agencyName: z.string().trim().min(2).max(150).optional(),
  agencyCity: z.string().trim().max(60).optional(),
  agencyAddress: z.string().trim().max(300).optional(),

  /* Developer (for developer) */
  companyName: z.string().trim().min(2).max(150).optional(),
});

export type ProfileCompletionInput = z.infer<typeof profileCompletionSchema>;

/* ============================================
   PASSWORD CHANGE
   ============================================ */

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: passwordSchema,
});

export type PasswordChangeInput = z.infer<typeof passwordChangeSchema>;

/* ============================================
   ROLE VALIDATION HELPER
   ============================================ */

export function isValidRole(value: unknown): value is (typeof ROLES)[number] {
  return (
    typeof value === "string" &&
    (ROLES as readonly string[]).includes(value)
  );
}