// FILE PATH: app/api/account/profile/route.ts   (REPLACE)
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import User from "@/lib/db/models/User";
import { requireAuth } from "@/lib/auth/session";
import { isPublicRoleId, ROLE_META } from "@/lib/auth/role-config";
import { checkRoleProfile, profileUpdateSchema } from "@/lib/validations/auth.schema";
import { profileSet } from "@/lib/auth/profile-fields";
import { findCategory } from "@/lib/constants/registration-forms";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { enforceRateLimit } from "@/lib/utils/rate-limit";

/**
 * GET   /api/account/profile -> apni business profile (CNIC hamesha masked)
 * PATCH /api/account/profile -> profile update (sirf jo fields bheje)
 *
 * Security:
 * - Sirf logged-in user, sirf apna record (id session se, body se nahi)
 * - Role, status, email, mobile, CNIC yahan se change nahi ho sakte
 * - Naya WhatsApp number kisi aur account par pehle se na ho
 * - details keys role ki allowlist se check
 * - Rate limit: 30 updates / ghanta per user
 * - Naye sign up form ki details ("enrolment") bhi yahin se, hissa hissa update hoti hain
 */

function maskCnic(cnic?: string): string | null {
  if (!cnic) return null;
  return `${cnic.slice(0, 5)}-*******-${cnic.slice(-1)}`;
}

function hasKey(body: unknown, key: string): boolean {
  return typeof body === "object" && body !== null && Object.prototype.hasOwnProperty.call(body, key);
}

export async function GET() {
  try {
    const session = await requireAuth();
    await connectDB();

    const user = await User.findById(session.id)
      .select("name email phone role status verificationStatus verificationRejectionReason cnic profile avatarUrl verificationDocuments createdAt")
      .lean();
    if (!user) return apiError("Account not found", 404, "NOT_FOUND");

    return apiSuccess({
      profile: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone ?? null,
        role: user.role,
        roleLabel: ROLE_META[user.role]?.label ?? user.role,
        status: user.status,
        verificationStatus: user.verificationStatus,
        cnicMasked: maskCnic(user.cnic),
        createdAt: user.createdAt,
        avatarUrl: user.avatarUrl ?? null,
        rejectionReason: user.verificationStatus === "rejected" ? user.verificationRejectionReason ?? "" : "",
        /** Kaunse documents upload ho chuke (private files ka link nahi) */
        documents: (user.verificationDocuments ?? []).map((d) => ({
          id: d.publicId ?? "",
          kind: d.type,
          fileName: d.fileName ?? "",
          private: !!d.private,
          url: d.private ? null : d.url ?? null,
          uploadedAt: d.uploadedAt ?? null,
        })),
        business: {
          businessName: user.profile?.businessName ?? "",
          whatsapp: user.profile?.whatsapp ?? "",
          province: user.profile?.province ?? "",
          city: user.profile?.city ?? "",
          areas: user.profile?.areas ?? "",
          yearsExperience: user.profile?.yearsExperience ?? "",
          dealsIn: user.profile?.dealsIn ?? [],
          about: user.profile?.about ?? "",
          details: user.profile?.details ?? {},
          jobRole: user.profile?.jobRole ?? "",
          officeAddress: user.profile?.officeAddress ?? "",
          mapLink: user.profile?.mapLink ?? "",
          officeHours: user.profile?.officeHours ?? "",
          specialities: user.profile?.specialities ?? "",
          languages: user.profile?.languages ?? [],
          facebook: user.profile?.facebook ?? "",
          instagramTiktok: user.profile?.instagramTiktok ?? "",
          youtube: user.profile?.youtube ?? "",
          website: user.profile?.website ?? "",
          praNo: user.profile?.praNo ?? "",
          reraNo: user.profile?.reraNo ?? "",
          plan: user.profile?.plan ?? "",
          interests: user.profile?.interests ?? [],
          team: user.profile?.team ?? [],
          teamShareLeads: !!user.profile?.teamShareLeads,
          trialEndsAt: user.profile?.trialEndsAt ?? null,
          /** Naye sign up form ki details (purane users ke liye null) */
          enrolment: user.profile?.enrolment ?? null,
        },
      },
    });
  } catch (err) {
    return apiServerError(err, "ACCOUNT_PROFILE_GET");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await requireAuth();

    const limited = enforceRateLimit(req, "account-profile", 30, 60 * 60 * 1000, session.id);
    if (limited) return limited;

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    const role = session.role;
    // Staff (admin team) sirf naam badal sakte hain; baqi keys ignore
    const input = isPublicRoleId(role) ? body : { name: (body as { name?: unknown } | null)?.name };
    const schema = profileUpdateSchema.superRefine((data, ctx) => {
      if (isPublicRoleId(role)) checkRoleProfile(role, data, ctx, false);
    });

    const parsed = schema.safeParse(input);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0].message, code: "VALIDATION_ERROR", fieldErrors },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const set: Record<string, unknown> = {};
    if (d.name) set.name = d.name;

    await connectDB();

    if (isPublicRoleId(role)) {
      // WhatsApp: naya number kisi aur account ka na ho
      if (hasKey(body, "whatsapp")) {
        if (!d.whatsapp) {
          return NextResponse.json(
            { success: false, error: "WhatsApp number is required.", code: "VALIDATION_ERROR", fieldErrors: { whatsapp: "WhatsApp number is required." } },
            { status: 400 }
          );
        }
        const current = await User.findById(session.id).select("profile.whatsapp").lean();
        if (d.whatsapp !== current?.profile?.whatsapp) {
          const taken = await User.exists({
            _id: { $ne: session.id },
            $or: [{ phone: d.whatsapp }, { "profile.whatsapp": d.whatsapp }],
          });
          if (taken) return apiError("This WhatsApp number is already linked to another account.", 409, "PHONE_EXISTS");
        }
      }

      // Registration form ki category sirf apne hi account type (role) ki ho sakti hai
      const cat = d.enrolment?.category;
      if (cat && findCategory(cat)?.category.role !== role) {
        return NextResponse.json(
          { success: false, error: "This category does not match your account type.", code: "VALIDATION_ERROR", fieldErrors: { category: "This category does not match your account type." } },
          { status: 400 }
        );
      }

      // Baqi sab fields ek jagah se (lib/auth/profile-fields.ts)
      Object.assign(set, profileSet(role, d, body, { enrolment: true }));
    }

    if (Object.keys(set).length === 0) return apiSuccess({ updated: false });

    const updated = await User.findByIdAndUpdate(session.id, { $set: set }, { new: true, runValidators: true })
      .select("_id")
      .lean();
    if (!updated) return apiError("Account not found", 404, "NOT_FOUND");

    return apiSuccess({ updated: true });
  } catch (err) {
    return apiServerError(err, "ACCOUNT_PROFILE_PATCH");
  }
}