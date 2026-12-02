"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faLocationDot, faClock } from "@fortawesome/free-solid-svg-icons";
import Reveal from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import PropertyCard from "@/features/properties/components/PropertyCard";
import { allProperties } from "@/lib/constants/data";
import type { Property } from "@/lib/constants/data";
import { pickDiverse } from "@/lib/constants/home";

type Tab = "buy" | "rent";

// Helper to calculate days ago from ISO string
const getDaysAgo = (dateStr: string) => {
  const diff = new Date().getTime() - new Date(dateStr).getTime();
  return Math.floor(diff / (1000 * 3600 * 24));
};

export default function FeaturedSection() {
  const [tab, setTab] = useState<Tab>("buy");
  const [realProperties, setRealProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch new approved properties from DB
  useEffect(() => {
    async function fetchRealListings() {
      try {
        // Fetch recent approved listings
        const res = await fetch("/api/properties?limit=12&scope=public");
        const data = await res.json();
        if (data.success) {
          // Map MongoDB property to match the frontend `Property` interface expectations
          const formatted = data.data.properties.map((p: any) => ({
            slug: p._id, // Using ID as slug for DB listings
            title: p.title,
            price: `PKR ${(p.price / 10000000).toFixed(2)} Crore`, // Format as Crore
            priceValue: p.price,
            location: `${p.location}, ${p.city}`,
            image: p.images[0],
            beds: p.beds,
            baths: p.baths,
            area: p.area,
            purpose: p.purpose,
            intent: p.purpose === "For Sale" ? "buy" : "rent",
            city: p.city.toLowerCase(),
            category: p.category,
            type: p.type,
            availability: "confirmed",
            updated: p.createdAt ? `Updated ${getDaysAgo(p.createdAt)} days ago` : "Recently added",
          }));
          setRealProperties(formatted);
        }
      } catch (err) {
        console.error("Failed to fetch real listings", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchRealListings();
  }, []);

  // Merge Real (Approved) properties on top, then Dummy properties
  const dummyFiltered = allProperties.filter((p) => p.intent === tab);
  const realFiltered = realProperties.filter((p) => p.intent === tab);
  
  // We want 6 real + 6 dummy on home page for the featured section
  const featuredReal = realFiltered.slice(0, 6);
  const featuredDummy = pickDiverse(dummyFiltered.filter((p) => p.promoted), 6);
  
  const combinedFeatured = [...featuredReal, ...featuredDummy];

  // Fresh properties (recently added)
  // If we have real properties, they are already the freshest. 
  // Then we append dummy ones.
  const freshReal = realFiltered.slice(6, 12); // Next 6 real
  const freshDummy = pickDiverse(
    dummyFiltered.filter((p) => !combinedFeatured.some(c => c.slug === p.slug)).sort((a, b) => Number(a.updated.match(/\d+/)?.[0] ?? 9) - Number(b.updated.match(/\d+/)?.[0] ?? 9)),
    6
  );
  const combinedFresh = [...freshReal, ...freshDummy];

  return (
    <>
      {/* Featured (Top) Section */}
      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Featured"
              title="Featured properties"
              subtitle="Our latest approved listings and top promoted properties from across Pakistan."
              href={`/properties?intent=${tab}&promoted=1`}
              hrefLabel="View all"
            />
          </Reveal>

          <div role="tablist" aria-label="Buy or rent" className="mb-8 inline-flex rounded-full bg-neutral-100 p-1">
            {(["buy", "rent"] as const).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`rounded-full px-6 py-2 text-sm font-bold transition ${
                  tab === t ? "bg-ink text-white shadow" : "text-neutral-600 hover:text-ink"
                }`}
              >
                {t === "buy" ? "For Sale" : "For Rent"}
              </button>
            ))}
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {combinedFeatured.map((p, idx) => (
              <div key={`${p.slug}-${idx}`} className="relative">
                {/* Badge for Real Listings */}
                {idx < featuredReal.length && (
                  <div className="absolute -top-3 -right-2 z-10 rotate-3 rounded-md bg-brand-500 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow-lg">
                    Newly Approved
                  </div>
                )}
                <PropertyCard property={p} />
              </div>
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <Link
              href={`/properties?intent=${tab}`}
              className="group inline-flex h-12 items-center gap-2 rounded-full border border-neutral-300 px-7 text-sm font-bold text-ink transition hover:border-ink hover:bg-ink hover:text-white"
            >
              Browse all properties
              <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* Recently added Section */}
      <section className="bg-neutral-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Recently added"
              title="New on Season Marketing"
              subtitle="The freshest listings from every city. Tap one to see it on the map."
              href={`/properties?intent=${tab}&sort=newest`}
              hrefLabel="View all new listings"
            />
          </Reveal>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {combinedFresh.map((p, idx) => (
              <Link
                key={`${p.slug}-fresh-${idx}`}
                href={`/map-search?property=${p.slug}`}
                className="group flex gap-4 rounded-2xl border border-neutral-200 bg-white p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg"
              >
                <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-neutral-200 sm:h-28 sm:w-32">
                  <Image
                    src={p.image}
                    alt={p.title}
                    fill
                    sizes="128px"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                  <div>
                    <p className="font-display text-base font-extrabold text-brand-600">{p.price}</p>
                    <h3 className="mt-0.5 line-clamp-1 text-sm font-bold text-ink group-hover:text-brand-600">{p.title}</h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-neutral-500">
                      <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3 shrink-0 text-brand-500" />
                      <span className="line-clamp-1">{p.location}</span>
                    </p>
                  </div>
                  <p className="flex items-center gap-1 text-[11px] font-semibold text-neutral-400">
                    <FontAwesomeIcon icon={faClock} className="h-2.5 w-2.5" />
                    {p.updated}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}