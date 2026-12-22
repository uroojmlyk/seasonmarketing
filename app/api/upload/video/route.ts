// FILE PATH: app/api/upload/video/route.ts   (NEW)
import { NextRequest } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { requireAuth } from "@/lib/auth/session";
import { LISTING_ROLE_IDS } from "@/lib/auth/role-config";
import { apiError, apiServerError, apiSuccess } from "@/lib/utils/api-response";
import { enforceRateLimit } from "@/lib/utils/rate-limit";

/**
 * POST /api/upload/video
 * Video bari hoti hai aur Vercel 4.5MB se bari request nahi leta, is liye video hamare server se nahi guzarti.
 * Ye route sirf ek dastakhat (signature) deta hai, phir browser video seedhi Cloudinary par bhejta hai.
 * API secret kabhi browser me nahi jata.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();
    if (!(LISTING_ROLE_IDS as readonly string[]).includes(user.role)) {
      return apiError("Your account type cannot post property listings.", 403, "FORBIDDEN");
    }
    const limited = enforceRateLimit(req, "listing-video", 10, 60 * 60 * 1000, user.id);
    if (limited) return limited;

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const secret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !secret) return apiError("Video upload is not set up yet. Please paste a video link.", 503, "NO_CLOUDINARY");

    const params = {
      allowed_formats: "mp4,mov,webm,3gp",
      folder: `season_marketing/properties/videos/${user.id}`,
      timestamp: Math.round(Date.now() / 1000),
    };
    return apiSuccess({
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`,
      fields: { ...params, api_key: apiKey, signature: cloudinary.utils.api_sign_request(params, secret) },
    });
  } catch (err) {
    return apiServerError(err, "VIDEO_SIGNATURE");
  }
}