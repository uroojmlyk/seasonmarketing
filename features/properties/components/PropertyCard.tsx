"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBed,
  faBath,
  faRulerCombined,
  faLocationDot,
  faCheckCircle,
  faStar,
  faMapLocationDot,
} from "@fortawesome/free-solid-svg-icons";
import { getTypeLabel } from "@/lib/constants/dropdowns";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyProperty = any;

function formatPrice(price: number, purpose?: string): string {
  if (!price) return "—";
  const unit = purpose === "For Rent" ? "/month" : "";
  if (price >= 10000000) return `${(price / 10000000).toFixed(2)} Crore${unit}`;
  if (price >= 100000) return `${(price / 100000).toFixed(2)} Lakh${unit}`;
  return `${price.toLocaleString("en-PK")}${unit}`;
}

export default function PropertyCard({ property: raw }: { property: AnyProperty }) {
  // Purani (constants) shape: image / slug / price string. Isay card ki shape me badlo.
  const property: AnyProperty =
    raw?.images || !raw?.image
      ? raw
      : {
          ...raw,
          _id: raw._id ?? raw.id ?? raw.slug,
          images: [raw.image],
          price: Number(raw.priceValue) || Number(raw.price) || 0,
          _isReal: raw._isReal ?? false,
        };

  const image =
    property?.images?.[0] ??
    "https://placehold.co/600x400/e5e7eb/9ca3af?text=No+Image";

  const isVerified =
    property?.verified || property?.verificationStatus === "verified";
  const isFeatured = property?.featured;
  const isReal = property?._isReal ?? true;

  const beds = Number(property?.beds) || 0;
  const baths = Number(property?.baths) || 0;
  const areaStr =
    property?.areaValue && property?.areaUnit
      ? `${property.areaValue} ${property.areaUnit}`
      : property?.area ?? "";

  const typeLabel = getTypeLabel(property?.category, property?.type);

  // Map icon: /map-search par isi property par focus karke kholta hai
  const router = useRouter();
  const mapKey = String(property?._id ?? property?.id ?? property?.slug ?? "");
  const mapHref =
    "/map-search?" +
    new URLSearchParams({
      focus: mapKey,
      intent: property?.purpose === "For Rent" ? "rent" : "buy",
    }).toString();

  return (
    <Link
      href={`/properties/${property?._id ?? property?.id}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
        <Image
          src={image}
          alt={property?.title ?? "Property"}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
          unoptimized={image.startsWith("data:") || image.includes("placehold.co")}
        />

        {/* Map icon (card ek Link hai, isliye nested <a> ki jagah button + router) */}
        <button
          type="button"
          aria-label="View on map"
          title="View on map"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            router.push(mapHref);
          }}
          className="absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-brand-600 shadow ring-1 ring-black/5 transition hover:bg-brand-500 hover:text-white"
        >
          <FontAwesomeIcon icon={faMapLocationDot} className="h-4 w-4" />
        </button>

        {/* Badges */}
        <div className="absolute left-2 top-2 flex flex-col gap-1.5">
          {isFeatured && (
            <span className="flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black uppercase text-amber-950 shadow">
              <FontAwesomeIcon icon={faStar} className="h-2.5 w-2.5" /> Featured
            </span>
          )}
          {isVerified && (
            <span className="flex items-center gap-1 rounded-full bg-green-500 px-2 py-0.5 text-[10px] font-black uppercase text-white shadow">
              <FontAwesomeIcon icon={faCheckCircle} className="h-2.5 w-2.5" /> Verified
            </span>
          )}
       
        </div>

        {/* Purpose pill */}
        {property?.purpose && (
          <span className="absolute right-2 top-2 rounded-full bg-brand-500 px-2.5 py-1 text-[10px] font-black uppercase text-white shadow">
            {property.purpose === "For Rent" ? "Rent" : "Sale"}
          </span>
        )}

        {/* Price overlay */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-8">
          <p className="text-lg font-black text-white drop-shadow">
            PKR {formatPrice(Number(property?.price), property?.purpose)}
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-black uppercase tracking-wider text-brand-600">
          {typeLabel}
        </p>
        <h3 className="mt-1 line-clamp-2 text-sm font-bold text-ink group-hover:text-brand-600">
          {property?.title ?? "Untitled Property"}
        </h3>
        <p className="mt-1.5 flex items-center gap-1 text-xs text-neutral-500">
          <FontAwesomeIcon
            icon={faLocationDot}
            className="h-3 w-3 shrink-0 text-neutral-400"
          />
          <span className="truncate">
            {[property?.locality, property?.city]
              .filter(Boolean)
              .join(", ") || property?.location || "Location not specified"}
          </span>
        </p>

        {/* Specs */}
        <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-neutral-100 pt-3 text-xs text-neutral-600">
          {beds > 0 && (
            <span className="flex items-center gap-1">
              <FontAwesomeIcon icon={faBed} className="h-3 w-3 text-neutral-400" />
              {beds} bed{beds !== 1 ? "s" : ""}
            </span>
          )}
          {baths > 0 && (
            <span className="flex items-center gap-1">
              <FontAwesomeIcon icon={faBath} className="h-3 w-3 text-neutral-400" />
              {baths} bath{baths !== 1 ? "s" : ""}
            </span>
          )}
          {areaStr && (
            <span className="flex items-center gap-1">
              <FontAwesomeIcon
                icon={faRulerCombined}
                className="h-3 w-3 text-neutral-400"
              />
              {areaStr}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}