import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import Favorite from "@/lib/db/models/Favorite";
import Property from "@/lib/db/models/Property";
import { requireAuth } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { allProperties } from "@/lib/constants/data";
import { enforceRateLimit } from "@/lib/utils/rate-limit";

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;
// Real MongoDB id ya dummy slug (sirf letters, numbers, dash, underscore)
const PROPERTY_ID_RE = /^[a-zA-Z0-9_-]{1,120}$/;
const MAX_FAVORITES = 200;

// Dummy data ko ek baar Map me rakho (har request par array.find nahi)
const dummyBySlug = new Map(allProperties.map((p) => [p.slug, p]));

export async function GET(_req: NextRequest) {
  try {
    const user = await requireAuth();
    await connectDB();

    const favorites = await Favorite.find({ userId: user.id })
      .sort({ createdAt: -1 })
      .limit(MAX_FAVORITES)
      .lean();

    // PERFORMANCE: pehle har favorite ke liye alag DB query thi (N+1).
    // Ab saari real properties ek hi query me ($in) aati hain.
    const realIds = favorites
      .map((f) => f.propertyId)
      .filter((id) => OBJECT_ID_RE.test(id));

    const realProps = realIds.length
      ? await Property.find({ _id: { $in: realIds } })
          .select("title price location city images purpose type beds baths area status")
          .lean()
      : [];
    const realById = new Map(realProps.map((p) => [p._id.toString(), p]));

    const validFavorites = favorites
      .map((fav) => {
        let propData: unknown = null;

        if (OBJECT_ID_RE.test(fav.propertyId)) {
          propData = realById.get(fav.propertyId) ?? null;
        } else {
          const dummyProp = dummyBySlug.get(fav.propertyId);
          if (dummyProp) {
            propData = {
              _id: dummyProp.slug,
              title: dummyProp.title,
              price: dummyProp.priceValue,
              location: dummyProp.location.split(",")[0].trim(),
              city: dummyProp.city,
              images: [dummyProp.image],
              purpose: dummyProp.purpose,
              type: dummyProp.type,
              beds: dummyProp.beds,
              baths: dummyProp.baths,
              area: dummyProp.area,
              status: "approved",
            };
          }
        }

        return propData ? { ...fav, propertyId: propData } : null;
      })
      .filter((f) => f !== null);

    return apiSuccess({ favorites: validFavorites });
  } catch (err) {
    return apiServerError(err, "GET_FAVORITES");
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();

    const limited = enforceRateLimit(req, "favorites", 60, 60 * 1000, user.id);
    if (limited) return limited;

    let body: { propertyId?: unknown };
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    // SECURITY: propertyId sirf string ho (object/operator inject na ho sake)
    const propertyId = body?.propertyId;
    if (typeof propertyId !== "string" || !PROPERTY_ID_RE.test(propertyId)) {
      return apiError("Valid property ID required", 400);
    }

    await connectDB();

    // Ek hi query se remove try karo (agar tha to remove ho gaya)
    const removed = await Favorite.findOneAndDelete({ userId: user.id, propertyId });
    if (removed) {
      return apiSuccess({ isSaved: false, message: "Removed from favorites" });
    }

    const count = await Favorite.countDocuments({ userId: user.id });
    if (count >= MAX_FAVORITES) {
      return apiError(`You can save up to ${MAX_FAVORITES} properties.`, 400);
    }

    try {
      await Favorite.create({ userId: user.id, propertyId });
    } catch (e) {
      // Double click / race: unique index ne rok diya, matlab already saved hai
      if ((e as { code?: number }).code !== 11000) throw e;
    }
    return apiSuccess({ isSaved: true, message: "Added to favorites" });
  } catch (err) {
    return apiServerError(err, "TOGGLE_FAVORITE");
  }
}