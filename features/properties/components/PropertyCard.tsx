// FILE PATH: features/properties/components/PropertyCard.tsx   (REPLACE)
// Property card (home, search results, buy / rent pages).
// - Tasveer saaf: us par sirf ek nishan (For sale / For rent) aur map ka button.
//   Jo property available nahi, us par poori chaurai ki laal patti "SOLD OUT" aur map ka button.
// - Neeche tarteeb hamesha ek: qeemat, naam, jagah, phir beds / baths / size.
// - SOLD OUT kis par: demo listings (isDummy) aur asli listings jo admin ne sold / rented ki hon. Nayi asli listing par nahi.
// - Link prefetch band: pehle screen par aane wala har card apna poora page background me mangwata tha.
// Purani (constants) shape aur DB shape dono chalti hain, jaise pehle.
import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBath, faBed, faCircleCheck, faLocationDot, faRulerCombined } from "@fortawesome/free-solid-svg-icons";
import { getTypeLabel } from "@/lib/constants/dropdowns";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyProperty = any;

function formatPrice(price: number): string {
  if (!price) return "Price on request";
  if (price >= 10000000) return `${Number((price / 10000000).toFixed(2))} Crore`;
  if (price >= 100000) return `${Number((price / 100000).toFixed(2))} Lakh`;
  return price.toLocaleString("en-US");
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

  const image: string | undefined = property?.images?.[0];
  const isVerified = property?.verified || property?.verificationStatus === "verified";
  const isRent = property?.purpose === "For Rent";
  const soldOut = Boolean(property?.isDummy || property?.closed || property?.status === "sold" || property?.status === "rented");
  const price = Number(property?.price) || 0;

  const beds = Number(property?.beds) || 0;
  const baths = Number(property?.baths) || 0;
  const areaStr = property?.areaValue && property?.areaUnit ? `${property.areaValue} ${property.areaUnit}` : property?.area ?? "";
  const place =
    [property?.society || property?.locality, property?.city ? String(property.city).replace(/^\w/, (c: string) => c.toUpperCase()) : ""]
      .filter(Boolean)
      .join(", ");
  const where = (property?.society || property?.locality ? place : property?.location) || place || "Location not specified";

  const key = String(property?._id ?? property?.id ?? property?.slug ?? "");
  const mapHref = "/map-search?" + new URLSearchParams({ focus: key, intent: isRent ? "rent" : "buy" }).toString();

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-shadow duration-200 hover:shadow-[0_16px_36px_-20px_rgba(0,0,0,0.35)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
        {image && (
          <Image
            src={image}
            alt={property?.title ?? "Property"}
            fill
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 300px"
            className={`object-cover ${soldOut ? "brightness-[0.72]" : ""}`}
            unoptimized={image.startsWith("data:")}
          />
        )}
        {soldOut ? (
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-[#E11D26] py-2.5 text-center font-display text-2xl font-extrabold leading-none tracking-wide text-white">SOLD OUT</span>
        ) : (
          <span className="absolute left-3 top-3 rounded-md bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-sm">
            {isRent ? "For rent" : "For sale"}
          </span>
        )}
        {isVerified && !soldOut && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-xs font-bold text-emerald-700 shadow-sm">
            <FontAwesomeIcon icon={faCircleCheck} className="h-3 w-3" /> Verified
          </span>
        )}
        <Link
          href={mapHref}
          prefetch={false}
          aria-label="Show on map"
          title="Show on map"
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-red-600 shadow-sm transition-colors hover:bg-red-600 hover:text-white"
        >
          <FontAwesomeIcon icon={faLocationDot} className="h-4 w-4" />
        </Link>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="font-display text-xl font-extrabold leading-none text-ink">
          {price ? "PKR " : ""}
          {formatPrice(price)}
          {isRent && price ? <span className="ml-1 text-sm font-medium text-neutral-600">a month</span> : null}
        </p>
        <h3 className="mt-2.5 line-clamp-1 text-[15px] font-semibold text-ink">
          {/* Poora card clickable (stretched link) */}
          <Link href={`/properties/${key}`} prefetch={false} className="after:absolute after:inset-0 after:content-[''] group-hover:text-brand-700">
            {property?.title ?? "Untitled property"}
          </Link>
        </h3>
        <p className="mt-1 truncate text-sm text-neutral-600">{where}</p>

        <div className="mt-auto pt-4">
          <div className="flex items-center gap-4 border-t border-neutral-200 pt-3 text-sm font-medium text-neutral-800 [&>span]:inline-flex [&>span]:items-center [&>span]:gap-1.5">
            {beds > 0 && (
              <span title="Bedrooms">
                <FontAwesomeIcon icon={faBed} className="h-3.5 w-3.5 text-brand-500" />
                {beds} <span className="sr-only">beds</span>
              </span>
            )}
            {baths > 0 && (
              <span title="Bathrooms">
                <FontAwesomeIcon icon={faBath} className="h-3.5 w-3.5 text-brand-500" />
                {baths} <span className="sr-only">baths</span>
              </span>
            )}
            {areaStr && (
              <span title="Size" className="min-w-0">
                <FontAwesomeIcon icon={faRulerCombined} className="h-3.5 w-3.5 text-brand-500" />
                <span className="truncate">{areaStr}</span>
              </span>
            )}
            {!beds && !baths && <span className="ml-auto truncate text-neutral-600">{getTypeLabel(property?.category, property?.type)}</span>}
          </div>
        </div>
      </div>
    </article>
  );
}