// FILE PATH: app/(public)/properties/page.tsx   (REPLACE)
import { Suspense } from "react";
import type { Metadata } from "next";
import PropertyGrid from "@/features/properties/components/PropertyGrid";

export const metadata: Metadata = {
  title: "Search Properties | Season Marketing",
};

async function SearchResults({ searchParams }: { searchParams: Promise<any> }) {
  const params = (await searchParams) || {};
  
  const city = params.city ? params.city.charAt(0).toUpperCase() + params.city.slice(1) : "Pakistan";
  const intent = params.intent ? params.intent.charAt(0).toUpperCase() + params.intent.slice(1) : "Buy";
  const category = params.category ? ` - ${params.category.charAt(0).toUpperCase() + params.category.slice(1)}` : "";

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Bara naam, seedha kaam: neeche foran filters */}
      <header className="mx-auto max-w-7xl px-4 pt-[104px] sm:px-6 lg:px-8 lg:pt-[140px]">
        <h1 className="max-w-5xl font-wide text-[clamp(2.25rem,5.6vw,5rem)] leading-[0.96] text-ink">
          {intent === "Project" ? "New projects" : intent === "Rent" ? "Property for rent" : "Property for sale"} in {city}
        </h1>
        <p className="mt-4 text-[17px] text-neutral-800 lg:text-[19px]">
          {category && <span className="font-bold text-ink">{category.replace(" - ", "")}. </span>}
          Real, approved listings always come first.
        </p>
      </header>

      {/* Main Content */}
      <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <PropertyGrid />
      </div>
      
    </div>
  );
}

export default function PropertiesPage({ searchParams }: { searchParams: Promise<any> }) {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-white text-[17px] font-medium text-neutral-700">
        Loading properties...
      </div>
    }>
      <SearchResults searchParams={searchParams} />
    </Suspense>
  );
}