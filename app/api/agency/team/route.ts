import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import User from "@/lib/db/models/User";
import { requireRole } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { z } from "zod";

const MAX_AGENTS_PER_AGENCY = 50;

const createAgentSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().toLowerCase().email("Invalid email"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{10,15}$/, "Invalid phone")
    .optional(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128)
    .regex(/[A-Z]/, "Password must contain uppercase")
    .regex(/[a-z]/, "Password must contain lowercase")
    .regex(/[0-9]/, "Password must contain a number"),
});

/* ============================================
   GET /api/agency/team
   ============================================ */

export async function GET(_req: NextRequest) {
  try {
    const user = await requireRole("agency_admin", "super_admin");
    await connectDB();

    const query = user.role === "agency_admin" ? { agencyId: user.id } : {};

    const team = await User.find(query)
      .select("-passwordHash -failedLoginAttempts -lockedUntil")
      .sort({ createdAt: -1 })
      .lean();

    return apiSuccess({ team });
  } catch (err) {
    return apiServerError(err, "GET_AGENCY_TEAM");
  }
}

/* ============================================
   POST /api/agency/team
   Naya agent add
   ============================================ */

export async function POST(req: NextRequest) {
  try {
    const admin = await requireRole("agency_admin", "super_admin");

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    const parsed = createAgentSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues[0].message, 400, "VALIDATION_ERROR");
    }

    await connectDB();

    // Email check
    const existing = await User.findOne({ email: parsed.data.email });
    if (existing) {
      return apiError("This email is already registered.", 400, "EMAIL_EXISTS");
    }

    // Agent limit (agency_admin ke liye)
    if (admin.role === "agency_admin") {
      const currentCount = await User.countDocuments({ agencyId: admin.id });
      if (currentCount >= MAX_AGENTS_PER_AGENCY) {
        return apiError(
          `Your agency has reached the maximum limit of ${MAX_AGENTS_PER_AGENCY} agents.`,
          400,
          "AGENT_LIMIT_REACHED"
        );
      }
    }

    const passwordHash = await hashPassword(parsed.data.password);

    const newAgent = await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      passwordHash,
      role: "agent",
      status: "active",
      emailVerified: false, // FIX: pehle true tha — ab user verify karega
      agencyId: admin.role === "agency_admin" ? admin.id : undefined,
      verificationStatus: "unverified",
      profileCompleted: false,
    });

    return apiSuccess(
      {
        agent: {
          _id: newAgent._id,
          name: newAgent.name,
          email: newAgent.email,
          role: newAgent.role,
          status: newAgent.status,
        },
      },
      201
    );
  } catch (err) {
    return apiServerError(err, "CREATE_AGENT");
  }
}