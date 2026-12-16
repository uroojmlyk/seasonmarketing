// FILE PATH: app/api/properties/documents/route.ts   (NEW)
import { NextRequest } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { requireAuth } from "@/lib/auth/session";
import { LISTING_ROLE_IDS } from "@/lib/auth/role-config";
import { LISTING_DOC_TYPES } from "@/lib/constants/listing-docs";
import { apiError, apiServerError, apiSuccess } from "@/lib/utils/api-response";
import { enforceRateLimit } from "@/lib/utils/rate-limit";
import { DOC_MAX_BYTES, sniffFile } from "@/lib/uploads/user-documents";

/**
 * POST /api/properties/documents
 * Listing ka ek verification document (multipart: type + file).
 *
 * - Pehle CNIC / registry /api/upload se PUBLIC folder me jati thi (koi bhi link se dekh sakta tha).
 *   Ab Cloudinary "authenticated" (private) me jati hai. Wapas sirf signed link milta hai,
 *   jo listing ke sath save hota hai aur sirf admin ko dikhta hai.
 * - JPG / PNG / WebP / PDF, max 4MB, magic bytes check
 * - Sirf woh roles jo listing post kar sakte hain
 * - Rate limit: 40 / 10 min per user
 */

const isDocType = (v: unknown): v is (typeof LISTING_DOC_TYPES)[number] =>
  typeof v === "string" && (LISTING_DOC_TYPES as readonly string[]).includes(v);

const MIME = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp", pdf: "application/pdf" } as const;

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    if (!(LISTING_ROLE_IDS as readonly string[]).includes(user.role)) {
      return apiError("Your account type cannot post property listings.", 403, "FORBIDDEN");
    }

    const limited = enforceRateLimit(req, "listing-docs", 40, 10 * 60 * 1000, user.id);
    if (limited) return limited;

    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      return apiError("Invalid upload request", 400, "INVALID_FORM");
    }

    const type = form.get("type");
    const file = form.get("file");
    if (!isDocType(type)) return apiError("Unknown document type", 400, "INVALID_KIND");
    if (!(file instanceof File)) return apiError("Please choose a file", 400, "NO_FILE");
    if (file.size > DOC_MAX_BYTES) return apiError("File must be 4MB or smaller.", 400, "FILE_TOO_LARGE");

    const buf = Buffer.from(await file.arrayBuffer());
    const kind = sniffFile(buf);
    if (!kind) return apiError("Only JPG, PNG, WebP or PDF files are allowed.", 400, "INVALID_TYPE");

    const isPdf = kind === "pdf";
    const resourceType = isPdf ? "raw" : "image";
    const stamp = `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const result = await cloudinary.uploader.upload(`data:${MIME[kind]};base64,${buf.toString("base64")}`, {
      folder: `season_marketing/private/listings/${user.id}`,
      public_id: isPdf ? `${stamp}.pdf` : stamp,
      resource_type: resourceType,
      type: "authenticated",
      overwrite: false,
      ...(isPdf ? {} : { transformation: [{ width: 1800, height: 1800, crop: "limit" }, { quality: "auto" }] }),
    });

    const url = cloudinary.url(result.public_id, {
      type: "authenticated",
      resource_type: resourceType,
      sign_url: true,
      secure: true,
      ...(isPdf ? {} : { format: result.format }),
    });

    return apiSuccess(
      {
        document: {
          type,
          url,
          fileName: (file.name || type).slice(0, 120),
          isPdf,
          uploadedAt: new Date().toISOString(),
        },
      },
      201
    );
  } catch (err) {
    return apiServerError(err, "LISTING_DOC_UPLOAD");
  }
}