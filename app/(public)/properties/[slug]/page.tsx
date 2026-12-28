// FILE PATH: app/(public)/properties/[slug]/page.tsx   (REPLACE)
//
// Ek hi detail route: dummy (constants) listing slug se, aur real (DB) listing
// slug ya _id se. PropertyCard `/properties/${_id}` link karta hai, isliye ObjectId bhi chalti hai.
// Pehle [id] aur [slug] dono folder the, Next.js isko build error deta hai.

import { Suspense, cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import mongoose from "mongoose";
import PropertyDetail from "@/features/properties/components/detail/PropertyDetail";
import { allProperties } from "@/lib/constants/data";
import { getSimilar } from "@/features/properties/lib/propertyDetail";
import { dbToProperty, type DetailProperty } from "@/features/properties/lib/dbToProperty";
import { connectDB } from "@/lib/db/mongodb";
import PropertyModel from "@/lib/db/models/Property";
import { getSession } from "@/lib/auth/session";

type Params = Promise<{ slug: string }>;

/**
 * 1) constants (dummy) me slug se dhundo
 * 2) DB me _id ya slug se dhundo
 *    - approved, sold aur rented listing sab ko dikhti hai
 *    - pending/rejected sirf owner ya admin/moderator ko
 */
const loadProperty = cache(async (key: string): Promise<DetailProperty | null> => {
  const fromConstants = allProperties.find((p) => p.slug === key);
  if (fromConstants) return fromConstants;

  try {
    await connectDB();

    const filter = mongoose.isValidObjectId(key)
      ? { _id: key }
      : { slug: key.toLowerCase() };

    const doc = await PropertyModel.findOne({
      ...filter,
      deletedAt: { $exists: false },
    }).lean();

    if (!doc) return null;

    if (!["approved", "sold", "rented"].includes(String(doc.status))) {
      const user = await getSession();
      const isAdmin = user?.role === "super_admin" || user?.role === "moderator";
      const isOwner = user && String(doc.ownerId) === user.id;
      if (!isAdmin && !isOwner) return null;
    } else {
      // View count (fire-and-forget, page ko slow nahi karta)
      PropertyModel.updateOne({ _id: doc._id }, { $inc: { views: 1 } }).catch(() => {});
    }

    return dbToProperty(doc);
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const p = await loadProperty(slug);
  if (!p) return { title: "Property not found | Season Marketing" };

  return {
    // Namoona listing Google me nahi aani chahiye
    robots: p.isDummy ? { index: false } : undefined,
    title: `${p.title} | ${p.price} | Season Marketing`,
    description: `${p.title} ${p.purpose.toLowerCase()} in ${p.location}. ${p.area}${
      p.beds ? `, ${p.beds} bedrooms` : ""
    }. ${p.price}.`,
    openGraph: {
      title: p.title,
      description: `${p.price} · ${p.location}`,
      images: [p.image],
    },
  };
}

async function PropertyContent({ params }: { params: Params }) {
  const { slug } = await params;
  const property = await loadProperty(slug);

  if (!property) notFound();

  return <PropertyDetail property={property} similar={getSimilar(property, 6)} />;
}

function DetailSkeleton() {
  return (
    <div className="min-h-screen bg-neutral-50 px-4 pt-28 sm:px-6 lg:px-8" aria-busy="true">
      <div className="mx-auto max-w-7xl animate-pulse space-y-5">
        <div className="h-4 w-64 rounded bg-neutral-200" />
        <div className="h-9 w-3/4 rounded bg-neutral-200" />
        <div className="h-[260px] rounded-2xl bg-neutral-200 sm:h-[360px] lg:h-[480px]" />
        <div className="h-40 rounded-2xl bg-neutral-200" />
      </div>
    </div>
  );
}

export default function PropertyDetailPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <PropertyContent params={params} />
    </Suspense>
  );
}