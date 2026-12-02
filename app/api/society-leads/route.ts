// FILE PATH: app/api/society-leads/route.ts   (NEW)
//
// POST: public lead form (login ki zaroorat nahi). Rate limited + honeypot.
// GET : admin / moderator ke liye leads list (CRM inbox).

import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import SocietyLead, { SOCIETY_LEAD_STATUSES } from "@/lib/db/models/SocietyLead";
import { requireRole } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { enforceRateLimit } from "@/lib/utils/rate-limit";
import { getSocietyMeta } from "@/lib/constants/societies/registry";

const clean = (v: unknown, max: number): string | undefined => {
  if (typeof v !== "string") return undefined;
  const t = v.trim().slice(0, max);
  return t || undefined;
};

/* ============================================
   POST /api/society-leads
   ============================================ */

export async function POST(req: NextRequest) {
  try {
    const limited = enforceRateLimit(req, "society-lead", 5, 60 * 60 * 1000);
    if (limited) return limited;

    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    // Honeypot: bot ne bhar diya to chup chaap success (kuch save nahi)
    if (typeof body.website === "string" && body.website.trim() !== "") {
      return apiSuccess({ received: true }, 201);
    }

    const societySlug = clean(body.societySlug, 120);
    const meta = societySlug ? getSocietyMeta(societySlug) : undefined;
    if (!meta) return apiError("Unknown society.", 400, "INVALID_SOCIETY");

    const name = clean(body.name, 100);
    const phone = clean(body.phone, 30);
    if (!name || name.length < 2) return apiError("Please enter your name.", 400, "VALIDATION_ERROR");
    if (!phone || phone.replace(/\D/g, "").length < 10 || !/^[+\d\s()-]+$/.test(phone)) {
      return apiError("Please enter a valid phone number.", 400, "VALIDATION_ERROR");
    }

    await connectDB();

    await SocietyLead.create({
      societySlug: meta.slug,
      societyName: meta.name,
      name,
      phone,
      cityCountry: clean(body.cityCountry, 100),
      block: clean(body.block, 160),
      plotSize: clean(body.plotSize, 60),
      paymentType: clean(body.paymentType, 40),
      buyerType: body.buyerType === "overseas" ? "overseas" : "local",
      message: clean(body.message, 1500),
      sourcePath: clean(body.sourcePath, 200),
    });

    return apiSuccess({ received: true }, 201);
  } catch (err) {
    return apiServerError(err, "SOCIETY_LEAD_CREATE");
  }
}

/* ============================================
   GET /api/society-leads?status=new&page=1&limit=20
   ============================================ */

export async function GET(req: NextRequest) {
  try {
    await requireRole("super_admin", "moderator");

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 20));

    const filter: Record<string, unknown> = {};
    if (status && (SOCIETY_LEAD_STATUSES as readonly string[]).includes(status)) filter.status = status;

    await connectDB();

    const [leads, total] = await Promise.all([
      SocietyLead.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      SocietyLead.countDocuments(filter),
    ]);

    return apiSuccess({ leads, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    return apiServerError(err, "SOCIETY_LEAD_LIST");
  }
}