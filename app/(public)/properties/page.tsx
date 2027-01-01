// FILE PATH: app/(public)/properties/page.tsx   (REPLACE)
import { Suspense } from "react";
import type { Metadata } from "next";
import { PhotoTop } from "@/components/ui/PageKit";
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
    <div className="min-h-screen bg-[#f1f0ee] pb-16">
      <PhotoTop
        image={intent === "Rent" ? "/images/hero/hero-interior.jpg" : "/images/societies/etihad-town-lahore.webp"}
        position="50% 45%"
        title={`${intent === "Project" ? "New projects" : intent === "Rent" ? "Property for rent" : "Property for sale"} in ${city}`}
        text={
          <>
            {category && <span className="font-bold">{category.replace(" - ", "")}. </span>}
            Real, approved listings always come first.
          </>
        }
      />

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