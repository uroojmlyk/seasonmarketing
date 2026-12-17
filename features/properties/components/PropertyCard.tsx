// FILE PATH: features/properties/components/PropertyCard.tsx   (REPLACE)
// Property card (home, search results, buy / rent pages).
// - Price sab se upar aur sab se bara (log pehle price dekhte hain)
// - Badges saaf: Sale/Rent, Verified, Featured. Pehle "map" button aur "Sale" pill
//   ek hi jagah (top right) par the aur ek doosre ke upar aa jate the.
// - Compact: chhoti image (16:11), beds / baths / size ek patli line me, kam padding.
//   Desktop grid me 4 card ek row me aate hain.
// - "Map" button: /map-search par isi property par focus
// Purani (constants) shape aur DB shape dono chalti hain, jaise pehle.
"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBath,
  faBed,
  faCircleCheck,
  faLocationDot,
  faMapLocationDot,
  faRulerCombined,
  faStar,
} from "@fortawesome/free-solid-svg-icons";
import { getTypeLabel } from "@/lib/constants/dropdowns";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyProperty = any;

function formatPrice(price: number): string {
  if (!price) return "Price on request";
  if (price >= 10000000) return `${Number((price / 10000000).toFixed(2))} Crore`;
  if (price >= 100000) return `${Number((price / 100000).toFixed(2))} Lakh`;
  return price.toLocaleString("en-PK");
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

  const image = property?.images?.[0] ?? "https://placehold.co/600x400/e5e7eb/9ca3af?text=No+Image";
  const photoCount = Array.isArray(property?.images) ? property.images.length : 0;

  const isVerified = property?.verified || property?.verificationStatus === "verified";
  const isFeatured = property?.featured;
  const isRent = property?.purpose === "For Rent";
  const price = Number(property?.price) || 0;

  const beds = Number(property?.beds) || 0;
  const baths = Number(property?.baths) || 0;
  const areaStr = property?.areaValue && property?.areaUnit ? `${property.areaValue} ${property.areaUnit}` : property?.area ?? "";

  const typeLabel = getTypeLabel(property?.category, property?.type);
  const place =
    [property?.society || property?.locality, property?.city ? String(property.city).replace(/^\w/, (c: string) => c.toUpperCase()) : ""]
      .filter(Boolean)
      .join(", ") ||
    property?.location ||
    "Location not specified";

  const router = useRouter();
  const mapKey = String(property?._id ?? property?.id ?? property?.slug ?? "");
  const mapHref = "/map-search?" + new URLSearchParams({ focus: mapKey, intent: isRent ? "rent" : "buy" }).toString();
  const href = `/properties/${property?._id ?? property?.id}`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.07] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_40px_-24px_rgba(0,0,0,0.35)] hover:ring-black/15">
      {/* Image */}
      <div className="relative aspect-[16/11] overflow-hidden bg-neutral-100">
        <Image
          src={image}
          alt={property?.title ?? "Property"}
          fill
          sizes="(max-width: 640px) 80vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-700 group-hover:scale-[1.04]"
          unoptimized={image.startsWith("data:") || image.includes("placehold.co")}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        {/* Top left: badges */}
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {property?.purpose && (
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide shadow-sm ${isRent ? "bg-white text-ink" : "bg-ink text-white"}`}>
              {isRent ? "For rent" : "For sale"}
            </span>
          )}
          {isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white shadow-sm">
              <FontAwesomeIcon icon={faStar} className="h-2 w-2" /> Featured
            </span>
          )}
        </div>

        {/* Bottom: verified + photos */}
        <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2">
          {isVerified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 shadow-sm">
              <FontAwesomeIcon icon={faCircleCheck} className="h-2.5 w-2.5" /> Verified
            </span>
          ) : (
            <span />
          )}
          {photoCount > 1 && <span className="rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur">{photoCount} photos</span>}
        </div>

        {/* Top right: map */}
        <button
          type="button"
          aria-label="Show on map"
          title="Show on map"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            router.push(mapHref);
          }}
          className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-ink shadow-sm transition hover:bg-brand-500 hover:text-white"
        >
          <FontAwesomeIcon icon={faMapLocationDot} className="h-3 w-3" />
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-display text-lg font-bold leading-none tracking-tight text-ink">
            {price ? <span className="mr-1 text-xs font-semibold text-neutral-600">PKR</span> : null}
            {formatPrice(price)}
            {isRent && price ? <span className="ml-1 text-xs font-medium text-neutral-600">/ month</span> : null}
          </p>
          <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-600">{typeLabel}</span>
        </div>

        <h3 className="mt-2 line-clamp-1 text-sm font-semibold text-ink">
          {/* Poora card clickable (stretched link) */}
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {property?.title ?? "Untitled property"}
          </Link>
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-[13px] text-neutral-600">
          <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3 shrink-0 text-brand-500" />
          <span className="truncate">{place}</span>
        </p>

        {/* Specs: ek line */}
        <div className="mt-auto pt-3">
        <div className="flex items-center gap-3 border-t border-neutral-100 pt-3 text-[13px] font-medium text-neutral-700 [&>span]:inline-flex [&>span]:items-center [&>span]:gap-1.5">
          {beds > 0 && (
            <span title="Bedrooms">
              <FontAwesomeIcon icon={faBed} className="h-3 w-3 text-neutral-400" />
              {beds} <span className="sr-only">beds</span>
            </span>
          )}
          {baths > 0 && (
            <span title="Bathrooms">
              <FontAwesomeIcon icon={faBath} className="h-3 w-3 text-neutral-400" />
              {baths} <span className="sr-only">baths</span>
            </span>
          )}
          {areaStr && (
            <span title="Size" className="min-w-0">
              <FontAwesomeIcon icon={faRulerCombined} className="h-3 w-3 text-neutral-400" />
              <span className="truncate">{areaStr}</span>
            </span>
          )}
        </div>
        </div>
      </div>
    </article>
  );
}