
// FILE PATH: app/(public)/societies/page.tsx   (REPLACE)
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
  const list = active ? SOCIETY_REGISTRY.filter((s) => s.city === active.slug) : SOCIETY_REGISTRY;

  const tab = (isActive: boolean) =>
    `inline-flex h-10 items-center rounded-full border px-4 text-sm font-semibold transition-colors ${
      isActive
        ? "border-ink bg-ink text-white"
        : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-500"
    }`;

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-28 sm:px-6 sm:pb-10 sm:pt-36 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">Housing societies</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {active ? `${active.label} Housing Societies` : "Housing Societies"}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-base">
            Payment plans, NOC status, location and developer details for each society. Approval status is shown
            exactly as published, with the date we checked it.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2" role="navigation" aria-label="Filter by city">
            <Link href="/societies" className={tab(!active)}>All cities</Link>
            {cities.map((c) => (
              <Link key={c.slug} href={`/societies?city=${c.slug}`} className={tab(active?.slug === c.slug)}>
                {c.label}
              </Link>
            ))}
            <span className="ml-1 text-sm text-neutral-500">{list.length} societies</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {list.length === 0 ? (
          <p className="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm font-semibold text-neutral-500">
            No societies listed yet for this city.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            {list.map((s) => (
              <SocietyCard key={s.slug} society={s} />
            ))}
          </div>
        )}
      </main>

      <FloatingWhatsApp />
    </div>
  );
}