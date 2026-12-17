// FILE PATH: features/home/components/FeaturedSection.tsx   (REPLACE)
// Featured listings. Data logic pehle jaisa (DB ki approved listings pehle, phir promoted).
// Design: sand background, Buy/Rent tabs, 8 chhote cards (desktop 4 column, tablet 3 column me 6 card).
// Mobile par cards ek line me swipe hote hain (page bohat lamba nahi hota).
"use client";

import { useEffect, useState } from "react";
import { BODY_GAP, FadeIn, Section, SectionHeader } from "./HomeUI";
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
  
  // Real (approved) pehle, phir promoted dummy. Kul 8 cards.
  const featuredReal = realFiltered.slice(0, 8);
  const featuredDummy = pickDiverse(dummyFiltered.filter((p) => p.promoted), 8);
  
  // Promoted listings na hon to aam listings se bhar do, warna section khali dikhta tha
  const combinedFeatured =
    featuredReal.length + featuredDummy.length > 0 ? [...featuredReal, ...featuredDummy] : pickDiverse(dummyFiltered, 8);

  return (
    <Section tone="sand">
      <SectionHeader
        eyebrow="Featured this week"
        title={
          <>
            Homes people are <span className="text-brand-600">asking about</span>
          </>
        }
        text="Newly approved listings and promoted properties from across Pakistan."
        action={{ label: "View all", href: `/properties?intent=${tab}` }}
      />

      <div role="tablist" aria-label="For sale or for rent" className={`${BODY_GAP} inline-flex rounded-full bg-white p-1 ring-1 ring-black/5`}>
        {(["buy", "rent"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`h-9 rounded-full px-5 text-sm font-semibold transition-colors ${tab === t ? "bg-ink text-white" : "text-neutral-700 hover:text-ink"}`}
          >
            {t === "buy" ? "For sale" : "For rent"}
          </button>
        ))}
      </div>

      {/* Mobile: swipe row. sm+: grid (2 / 4 column) */}
      <div className="-mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 md:grid-cols-3 lg:grid-cols-4 lg:gap-5 [&::-webkit-scrollbar]:hidden">
        {isLoading && combinedFeatured.length === 0
          ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-[330px] w-[78%] shrink-0 animate-pulse rounded-2xl bg-white sm:w-auto" />)
          : combinedFeatured.slice(0, 8).map((p, idx) => (
              <FadeIn key={`${p.slug}-${idx}`} delay={(idx % 4) * 60} className={`relative w-[78%] shrink-0 snap-start sm:w-auto ${idx >= 6 ? "md:hidden lg:block" : ""}`}>
                {idx < featuredReal.length && (
                  <span className="absolute -top-2 left-3 z-20 rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white shadow">
                    Newly approved
                  </span>
                )}
                <PropertyCard property={p} />
              </FadeIn>
            ))}
      </div>
    </Section>
  );
}