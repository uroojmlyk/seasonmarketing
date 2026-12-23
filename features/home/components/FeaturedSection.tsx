// FILE PATH: features/home/components/FeaturedSection.tsx   (REPLACE)
// Featured listings. Data logic pehle jaisa (DB ki approved listings pehle, phir promoted).
// Design: apricot background, "For sale / For rent" tabs, ek horizontal rail (8 cards).
// Desktop par 4 card nazar aate hain aur teer buttons se aage peeche, mobile par ungli se swipe.
"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { BODY_GAP, Section, SectionHeader } from "./HomeUI";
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

// Pehli dafa aane wali har tasveer ek dafa. Kam pare to baqi se bhar do.
function uniqueImages(list: Property[], n: number): Property[] {
  const seen = new Set<string>();
  const slugs = new Set<string>();
  const out: Property[] = [];
  for (const p of list) {
    if (out.length >= n) break;
    if (seen.has(p.image) || slugs.has(p.slug)) continue;
    seen.add(p.image);
    slugs.add(p.slug);
    out.push(p);
  }
  for (const p of list) {
    if (out.length >= n) break;
    if (!slugs.has(p.slug)) {
      slugs.add(p.slug);
      out.push(p);
    }
  }
  return out;
}

export default function FeaturedSection() {
  const [tab, setTab] = useState<Tab>("buy");
  const [realProperties, setRealProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const railRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const updateEdge = () => {
    const r = railRef.current;
    if (!r) return;
    setEdge({ start: r.scrollLeft < 8, end: r.scrollLeft + r.clientWidth >= r.scrollWidth - 8 });
  };
  const slide = (dir: 1 | -1) => {
    const r = railRef.current;
    if (r) r.scrollBy({ left: dir * r.clientWidth * 0.9, behavior: "smooth" });
  };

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
  
  // Real (approved) pehle, phir promoted dummy. Kul 8 cards.
  const featuredReal = realFiltered.slice(0, 8);
  // Dummy cards: alag alag tasveerein (ek hi ghar ki 4 tasveerein saath saath bura lagta tha).
  // Pehle promoted, phir zaroorat ho to baqi dummy listings se, har city se barabar.
  const featuredDummy = uniqueImages(
    [...pickDiverse(dummyFiltered.filter((p) => p.promoted), 40), ...pickDiverse(dummyFiltered, 80)],
    8
  );
  
  // Promoted listings na hon to aam listings se bhar do, warna section khali dikhta tha
  const combinedFeatured =
    featuredReal.length + featuredDummy.length > 0 ? [...featuredReal, ...featuredDummy] : pickDiverse(dummyFiltered, 8);

  const cards = isLoading && combinedFeatured.length === 0 ? null : combinedFeatured.slice(0, 8);

  return (
    <Section tone="apricot">
      <SectionHeader
        title="Homes people are asking about"
        text="Newly approved listings first, then promoted homes from across Pakistan."
        action={{ label: tab === "buy" ? "See all homes for sale" : "See all rentals", href: `/properties?intent=${tab}` }}
      />

      <div className={`${BODY_GAP} flex items-center justify-between gap-4`}>
        <div role="tablist" aria-label="For sale or for rent" className="flex gap-6 border-b border-night/15">
          {(["buy", "rent"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => {
                setTab(t);
                railRef.current?.scrollTo({ left: 0 });
                setEdge({ start: true, end: false });
              }}
              className={`-mb-px border-b-2 pb-3 text-[15px] font-semibold transition-colors ${tab === t ? "border-brand-500 text-night" : "border-transparent text-night/70 hover:text-night"}`}
            >
              {t === "buy" ? "For sale" : "For rent"}
            </button>
          ))}
        </div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" aria-label="Previous listings" disabled={edge.start} onClick={() => slide(-1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-night/20 text-night transition-colors hover:border-night hover:bg-night hover:text-white disabled:pointer-events-none disabled:opacity-30">
            <FontAwesomeIcon icon={faChevronLeft} className="h-3.5 w-3.5" />
          </button>
          <button type="button" aria-label="Next listings" disabled={edge.end} onClick={() => slide(1)} className="flex h-11 w-11 items-center justify-center rounded-full border border-night/20 text-night transition-colors hover:border-night hover:bg-night hover:text-white disabled:pointer-events-none disabled:opacity-30">
            <FontAwesomeIcon icon={faChevronRight} className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        onScroll={updateEdge}
        className="rail -mx-4 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:gap-5 lg:px-0"
      >
        {cards === null
          ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-[330px] w-[80%] shrink-0 animate-pulse rounded-2xl bg-white/70 sm:w-[46%] lg:w-[calc((100%-60px)/4)]" />)
          : cards.map((p, idx) => (
              <div key={`${p.slug}-${idx}`} style={{ "--i": Math.min(idx, 3) } as CSSProperties} className="rv rv-right relative w-[80%] shrink-0 snap-start sm:w-[46%] md:w-[31%] lg:w-[calc((100%-60px)/4)]">
                {idx < featuredReal.length && (
                  <span className="absolute -top-2 left-3 z-20 rounded-full bg-brand-500 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow">Newly approved</span>
                )}
                <PropertyCard property={p} />
              </div>
            ))}
      </div>
    </Section>
  );
}