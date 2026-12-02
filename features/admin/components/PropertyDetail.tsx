"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBed,
  faBath,
  faRulerCombined,
  faLocationDot,
  faCheckCircle,
  faBuilding,
  faCouch,
  faKey,
  faPhone,
  faEnvelope,
  faShareNodes,
  faHeart,
  faStar,
} from "@fortawesome/free-solid-svg-icons";
import PropertyGallery from "@/features/admin/components/PropertyGallery";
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

export default function PropertyDetail({ property }: { property: AnyProperty }) {
  const [saved, setSaved] = useState(false);
  const [showContact, setShowContact] = useState(false);

  const images = useMemo(
    () => (property?.images?.length ? property.images : []),
    [property?.images]
  );

  const isVerified =
    property?.verified || property?.verificationStatus === "verified";
  const isFeatured = property?.featured;
  const typeLabel = getTypeLabel(property?.category, property?.type);

  const specs = [
    property?.beds && { icon: faBed, label: `${property.beds} Bedrooms` },
    property?.baths && { icon: faBath, label: `${property.baths} Bathrooms` },
    property?.area && { icon: faRulerCombined, label: property.area },
    property?.furnishing && { icon: faCouch, label: property.furnishing },
    property?.possessionStatus && { icon: faKey, label: property.possessionStatus },
  ].filter(Boolean) as { icon: typeof faBed; label: string }[];

  const owner = property?.owner ?? property?.user ?? {};
  const ownerName = owner?.name ?? "Property Owner";

  return (
    <article className="grid gap-8 lg:grid-cols-[1fr_360px]">
      {/* LEFT */}
      <div>
        <PropertyGallery images={images} title={property?.title ?? "Property"} />

        {/* Header */}
        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-2">
            {isFeatured && (
              <span className="flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-black uppercase text-amber-950">
                <FontAwesomeIcon icon={faStar} className="h-2.5 w-2.5" /> Featured
              </span>
            )}
            {isVerified && (
              <span className="flex items-center gap-1 rounded-full bg-green-500 px-2.5 py-1 text-[10px] font-black uppercase text-white">
                <FontAwesomeIcon icon={faCheckCircle} className="h-2.5 w-2.5" /> Verified
              </span>
            )}
            <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] font-black uppercase text-neutral-700">
              {property?.purpose === "For Rent" ? "For Rent" : "For Sale"}
            </span>
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-black uppercase text-brand-700">
              {typeLabel}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-black text-ink sm:text-3xl">
            {property?.title ?? "Untitled Property"}
          </h1>

          <p className="mt-2 flex items-center gap-2 text-sm text-neutral-500">
            <FontAwesomeIcon icon={faLocationDot} className="h-3.5 w-3.5" />
            {[property?.location, property?.locality, property?.city]
              .filter(Boolean)
              .join(", ")}
          </p>

          <p className="mt-4 text-3xl font-black text-brand-600">
            PKR {formatPrice(Number(property?.price), property?.purpose)}
          </p>
        </div>

        {/* Specs grid */}
        {specs.length > 0 && (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {specs.map((s, i) => (
              <div
                key={i}
                className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 py-2.5"
              >
                <FontAwesomeIcon icon={s.icon} className="h-4 w-4 text-brand-500" />
                <span className="text-sm font-medium text-ink">{s.label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Description */}
        {property?.description && (
          <section className="mt-8">
            <h2 className="mb-3 text-lg font-black text-ink">Description</h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-600">
              {property.description}
            </p>
          </section>
        )}

        {/* Amenities */}
        {property?.amenities?.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 text-lg font-black text-ink">Amenities</h2>
            <div className="flex flex-wrap gap-2">
              {property.amenities.map((a: string) => (
                <span
                  key={a}
                  className="flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700"
                >
                  <FontAwesomeIcon
                    icon={faCheckCircle}
                    className="h-3 w-3 text-green-500"
                  />
                  {a}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Details table */}
        <section className="mt-8">
          <h2 className="mb-3 text-lg font-black text-ink">Property Details</h2>
          <div className="grid grid-cols-1 gap-x-6 gap-y-2 rounded-xl border border-neutral-200 bg-white p-4 text-sm sm:grid-cols-2">
            {[
              ["Category", property?.category],
              ["Type", typeLabel],
              ["Purpose", property?.purpose],
              ["Province", property?.province],
              ["City", property?.city],
              ["District", property?.district],
              ["Locality", property?.locality],
              ["Society", property?.society],
              ["Area", property?.area],
              ["Furnishing", property?.furnishing],
              ["Possession", property?.possessionStatus],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div
                  key={String(k)}
                  className="flex justify-between gap-3 border-b border-neutral-100 py-1.5 last:border-0"
                >
                  <span className="text-neutral-500">{k}</span>
                  <span className="font-medium text-ink capitalize">{String(v)}</span>
                </div>
              ))}
          </div>
        </section>
      </div>

      {/* RIGHT — Sticky sidebar */}
      <aside className="lg:sticky lg:top-24 lg:h-fit">
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-600">
              <FontAwesomeIcon icon={faBuilding} className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-ink">{ownerName}</p>
              <p className="text-xs text-neutral-500">
                {isVerified ? "Verified Seller" : "Seller"}
              </p>
            </div>
          </div>

          {showContact ? (
            <div className="mt-4 space-y-2">
              {owner?.phone && (
                <a
                  href={`tel:${owner.phone}`}
                  className="flex items-center justify-center gap-2 rounded-lg bg-green-500 px-4 py-3 text-sm font-bold text-white hover:bg-green-600"
                >
                  <FontAwesomeIcon icon={faPhone} className="h-4 w-4" />
                  {owner.phone}
                </a>
              )}
              {owner?.email && (
                <a
                  href={`mailto:${owner.email}`}
                  className="flex items-center justify-center gap-2 rounded-lg border border-neutral-200 px-4 py-3 text-sm font-bold text-ink hover:bg-neutral-50"
                >
                  <FontAwesomeIcon icon={faEnvelope} className="h-4 w-4" />
                  Email
                </a>
              )}
              {!owner?.phone && !owner?.email && (
                <p className="rounded-lg bg-neutral-50 p-3 text-center text-xs text-neutral-500">
                  Contact info available after login.
                </p>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowContact(true)}
              className="mt-4 w-full rounded-lg bg-brand-500 px-4 py-3 text-sm font-bold text-white hover:bg-brand-600"
            >
              Show Contact Info
            </button>
          )}

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSaved((s) => !s)}
              className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-bold transition ${
                saved
                  ? "border-red-200 bg-red-50 text-red-600"
                  : "border-neutral-200 text-neutral-600 hover:bg-neutral-50"
              }`}
            >
              <FontAwesomeIcon icon={faHeart} className="h-3.5 w-3.5" />
              {saved ? "Saved" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: property?.title,
                    url: window.location.href,
                  });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                  alert("Link copied!");
                }
              }}
              className="flex items-center justify-center gap-2 rounded-lg border border-neutral-200 px-3 py-2.5 text-xs font-bold text-neutral-600 hover:bg-neutral-50"
            >
              <FontAwesomeIcon icon={faShareNodes} className="h-3.5 w-3.5" />
              Share
            </button>
          </div>

          <Link
            href="/properties"
            className="mt-4 block text-center text-xs text-neutral-500 hover:text-brand-600 hover:underline"
          >
            ← Back to all properties
          </Link>
        </div>
      </aside>
    </article>
  );
}