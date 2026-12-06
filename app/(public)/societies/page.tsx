// FILE PATH: app/(public)/societies/page.tsx   (FINAL)
import type { Metadata } from "next";
import Link from "next/link";
import { getActiveCities, SOCIETY_REGISTRY } from "@/lib/constants/societies/registry";
import { SocietyCard } from "@/features/societies/components/SocietyCard";
import { FloatingWhatsApp } from "@/features/societies/components/FloatingWhatsApp";

export const metadata: Metadata = {
  title: "Housing Societies in Pakistan: Payment Plans, NOC | Season Marketing",
  description:
    "Compare housing societies with payment plans, NOC status, maps and developer track record. Lahore and Islamabad.",
  alternates: { canonical: "/societies" },
};

export default async function SocietiesPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const { city } = await searchParams;
  const cities = getActiveCities();
  const active = cities.find((c) => c.slug === city);

  // A se Z sorted
  const list = (
    active ? SOCIETY_REGISTRY.filter((s) => s.city === active.slug) : [...SOCIETY_REGISTRY]
  ).sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));

  const tab = (isActive: boolean) =>
    `inline-flex h-9 items-center rounded-full border px-4 text-sm font-bold transition-colors ${
      isActive
        ? "border-ink bg-ink text-white"
        : "border-neutral-300 bg-white text-neutral-800 hover:border-neutral-500"
    }`;

  return (
    <div className="min-h-screen bg-neutral-100">
      {/* Header */}
      <header className="border-b border-neutral-300 bg-white">
        <div className="mx-auto max-w-6xl px-4 pb-4 pt-24 sm:px-6 sm:pt-32 lg:px-8">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            {active ? `${active.label} Housing Societies` : "Housing Societies"}
          </h1>
          <p className="mt-1 max-w-3xl text-[15px] font-medium text-neutral-700">
            Payment plans, NOC status, location and developer details for each society.
          </p>
          <div
            className="mt-4 flex flex-wrap items-center gap-2"
            role="navigation"
            aria-label="Filter by city"
          >
            <Link href="/societies" className={tab(!active)}>
              All cities
            </Link>
            {cities.map((c) => (
              <Link
                key={c.slug}
                href={`/societies?city=${c.slug}`}
                className={tab(active?.slug === c.slug)}
              >
                {c.label}
              </Link>
            ))}
            <span className="ml-1 text-sm font-semibold text-neutral-600">
              {list.length} societies, A to Z
            </span>
          </div>
        </div>
      </header>

      {/* Grid — 6 cards per screen (3 columns × 2 rows) */}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {list.length === 0 ? (
          <p className="rounded-lg border border-dashed border-neutral-400 bg-white p-8 text-center text-sm font-semibold text-neutral-600">
            No societies listed yet for this city.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((s) => (
              <SocietyCard key={s.slug} society={s} showCity={!active} />
            ))}
          </div>
        )}
      </main>

      <FloatingWhatsApp />
    </div>
  );
}