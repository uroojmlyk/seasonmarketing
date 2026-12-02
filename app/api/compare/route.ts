import { NextRequest } from "next/server";
import { connectDB } from "@/lib/db/mongodb";
import Comparison from "@/lib/db/models/Comparison";
import Property from "@/lib/db/models/Property";
import { requireAuth } from "@/lib/auth/session";
import { apiSuccess, apiError, apiServerError } from "@/lib/utils/api-response";
import { allProperties } from "@/lib/constants/data";
import { enforceRateLimit } from "@/lib/utils/rate-limit";

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;
const PROPERTY_ID_RE = /^[a-zA-Z0-9_-]{1,120}$/;

// Dummy data ko ek baar Map me rakho
const dummyBySlug = new Map(allProperties.map((p) => [p.slug, p]));

export async function GET(_req: NextRequest) {
  try {
    const user = await requireAuth();
    await connectDB();

    const comparison = await Comparison.findOne({ userId: user.id }).lean();

    if (!comparison) return apiSuccess({ properties: [] });

    // PERFORMANCE: pehle har id ke liye alag query thi (N+1). Ab ek hi $in query.
    const realIds = comparison.propertyIds.filter((id) => OBJECT_ID_RE.test(id));
    const realProps = realIds.length
      ? await Property.find({ _id: { $in: realIds } })
          .select("title price location city images purpose type beds baths area")
          .lean()
      : [];
    const realById = new Map(realProps.map((p) => [p._id.toString(), p]));

    // Order wahi rakho jo user ne add kiya tha
    const validProperties = comparison.propertyIds
      .map((id) => {
        if (OBJECT_ID_RE.test(id)) {
          const dbProp = realById.get(id);
          if (!dbProp) return null;
          return {
            _id: dbProp._id,
            title: dbProp.title,
            price: dbProp.price,
            location: dbProp.location,
            city: dbProp.city,
            images: dbProp.images,
            purpose: dbProp.purpose,
            type: dbProp.type,
            beds: dbProp.beds,
            baths: dbProp.baths,
            area: dbProp.area,
          };
        }

        const dummyProp = dummyBySlug.get(id);
        if (!dummyProp) return null;
        return {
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
        };
      })
      .filter((p) => p !== null);

    return apiSuccess({ properties: validProperties });
  } catch (err) {
    return apiServerError(err, "GET_COMPARISON");
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireAuth();

    const limited = enforceRateLimit(req, "compare", 60, 60 * 1000, user.id);
    if (limited) return limited;

    let body: { propertyId?: unknown };
    try {
      body = await req.json();
    } catch {
      return apiError("Invalid request body", 400, "INVALID_JSON");
    }

    // SECURITY: propertyId sirf safe string ho
    const propertyId = body?.propertyId;
    if (typeof propertyId !== "string" || !PROPERTY_ID_RE.test(propertyId)) {
      return apiError("Valid property ID required", 400);
    }

    await connectDB();

    let comparison = await Comparison.findOne({ userId: user.id });

    if (!comparison) {
      try {
        comparison = await Comparison.create({
          userId: user.id,
          propertyIds: [propertyId],
        });
      } catch (e) {
        // Race: do requests ek saath aayin, unique index ne ek rok di
        if ((e as { code?: number }).code !== 11000) throw e;
        comparison = await Comparison.findOne({ userId: user.id });
        if (!comparison) throw e;
      }
      return apiSuccess({ action: "added", properties: comparison.propertyIds });
    }

    const isAlreadyIn = comparison.propertyIds.some(
      (id) => id.toString() === propertyId
    );

    if (isAlreadyIn) {
      comparison.propertyIds = comparison.propertyIds.filter(
        (id) => id.toString() !== propertyId
      );
      await comparison.save();
      return apiSuccess({ action: "removed", properties: comparison.propertyIds });
    } else {
      if (comparison.propertyIds.length >= 4) {
        return apiError("You can compare a maximum of 4 properties at once.", 400);
      }

      comparison.propertyIds.push(propertyId);
      await comparison.save();
      return apiSuccess({ action: "added", properties: comparison.propertyIds });
    }
  } catch (err) {
    return apiServerError(err, "TOGGLE_COMPARISON");
  }
}