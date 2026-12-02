import { NextRequest } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { requireAuth } from "@/lib/auth/session";
import { apiError, apiServerError, apiSuccess } from "@/lib/utils/api-response";
import { enforceRateLimit } from "@/lib/utils/rate-limit";

/**
 * POST /api/upload
 * Receives images from the form, uploads to Cloudinary, and returns the secure URLs.
 * Requires authentication (only logged-in users can upload).
 *
 * Security:
 * - Rate limit (user par 30 uploads / 10 min)
 * - Sirf JPG / PNG / WebP / AVIF, har file max 5MB, ek baar me max 10 files
 * - File ke andar ke bytes (magic bytes) check, sirf extension/MIME par bharosa nahi
 * - resource_type "image" (pehle "auto" tha, jis se video/raw files bhi ja sakti thin)
 */

const MAX_FILES = 10;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

function looksLikeImage(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true;
  // WebP: "RIFF....WEBP"
  if (
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    return true;
  }
  // AVIF: "....ftypavif"
  if (buf.toString("ascii", 4, 12) === "ftypavif") return true;
  return false;
}

export async function POST(req: NextRequest) {
  try {
    // 1. Ensure user is logged in
    const user = await requireAuth();

    const limited = enforceRateLimit(req, "upload", 30, 10 * 60 * 1000, user.id);
    if (limited) return limited;

    // 2. Parse form data
    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      return apiError("Invalid upload request", 400, "INVALID_FORM");
    }

    const files = formData.getAll("images").filter((f): f is File => f instanceof File);

    if (files.length === 0) {
      return apiError("No images provided", 400, "NO_IMAGES");
    }
    if (files.length > MAX_FILES) {
      return apiError(`You can upload up to ${MAX_FILES} images at a time.`, 400, "TOO_MANY_FILES");
    }

    // 3. Validate + read all files
    const buffers: { buffer: Buffer; type: string }[] = [];
    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type)) {
        return apiError("Only JPG, PNG, WebP or AVIF images are allowed.", 400, "INVALID_TYPE");
      }
      if (file.size > MAX_FILE_BYTES) {
        return apiError("Each image must be 5MB or smaller.", 400, "FILE_TOO_LARGE");
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      if (!looksLikeImage(buffer)) {
        return apiError("One of the files is not a valid image.", 400, "INVALID_IMAGE");
      }
      buffers.push({ buffer, type: file.type });
    }

    // 4. Upload images to Cloudinary (parallel)
    const uploadedUrls = await Promise.all(
      buffers.map(async ({ buffer, type }) => {
        const base64Image = `data:${type};base64,${buffer.toString("base64")}`;
        const result = await cloudinary.uploader.upload(base64Image, {
          folder: "season_marketing/properties",
          resource_type: "image",
          transformation: [
            { width: 1200, crop: "limit" }, // Resize large images
            { quality: "auto" }, // Auto compress
            { fetch_format: "auto" }, // WebP/AVIF where supported
          ],
        });
        return result.secure_url;
      })
    );

    // 5. Return URLs
    return apiSuccess({ urls: uploadedUrls }, 201);
  } catch (error) {
    return apiServerError(error, "UPLOAD_IMAGES");
  }
}