// FILE PATH: app/(public)/societies/page.tsx   (NEW)
import type { Metadata } from "next";
import Link from "next/link";
import { getActiveCities, SOCIETY_REGISTRY } from "@/lib/constants/societies/registry";
import { SocietyCard } from "@/features/societies/components/SocietyCard";
import { FloatingWhatsApp } from "@/features/societies/components/FloatingWhatsApp";

export const metadata: Metadata = {
  title: "Housing Societies in Pakistan: Payment Plans, NOC | Season Marketing",
  description:
    "Compare housing societies with payment plans, NOC status, maps and developer track record. Lahore now, more cities soon.",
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

  const chip = (isActive: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
      isActive
        ? "border-ink bg-ink text-white shadow-sm"
        : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400 hover:text-ink"
    }`;

  return (
    <div className="min-h-screen bg-neutral-50">
      <section className="relative overflow-hidden bg-ink pb-12 pt-32 text-white sm:pb-16 sm:pt-40">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-brand-300">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            Housing societies
          </p>
          <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
            {active ? `${active.label} Housing Societies` : "Housing Societies"}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-neutral-300 sm:text-lg">
            Payment plans, NOC status, location and developer track record for every society, with the
            approval status stated exactly as published.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Filter by city">
          <Link href="/societies" className={chip(!active)}>
            All cities
          </Link>
          {cities.map((c) => (
            <Link key={c.slug} href={`/societies?city=${c.slug}`} className={chip(active?.slug === c.slug)}>
              {c.label}
            </Link>
          ))}
        </div>

        {list.length === 0 ? (
          <p className="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm font-semibold text-neutral-500">
            No societies listed yet for this city.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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