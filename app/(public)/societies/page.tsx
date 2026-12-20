// FILE PATH: app/(public)/societies/page.tsx   (REPLACE)
// Societies list (naya design): night header (ginti ke sath), city tabs, phir search + status filter
// aur cards (SocietyDirectory). Metadata me WhatsApp / Facebook preview card bhi.
import type { Metadata } from "next";
import Link from "next/link";
import { getActiveCities, SOCIETY_REGISTRY } from "@/lib/constants/societies/registry";
import { SocietyDirectory } from "@/features/societies/components/SocietyDirectory";
import { FloatingWhatsApp } from "@/features/societies/components/FloatingWhatsApp";

export const metadata: Metadata = {
  title: "Housing Societies in Pakistan: Payment Plans, NOC | Season Marketing",
  description: "Compare housing societies with payment plans, NOC status, maps and developer track record. Lahore and Islamabad.",
  alternates: { canonical: "/societies" },
  openGraph: {
    title: "Housing societies: payment plans and NOC status",
    description: "Plot prices, instalment plans and approval status for societies in Islamabad and Lahore.",
    url: "/societies",
    images: [{ url: "/og/og-societies.jpg", width: 1200, height: 630, alt: "Season Marketing housing societies" }],
  },
};

export default async function SocietiesPage({ searchParams }: { searchParams: Promise<{ city?: string }> }) {
  const { city } = await searchParams;
  const cities = getActiveCities();
  const active = cities.find((c) => c.slug === city);

  // A se Z
  const list = (active ? SOCIETY_REGISTRY.filter((s) => s.city === active.slug) : [...SOCIETY_REGISTRY]).sort((a, b) =>
    a.name.localeCompare(b.name, "en", { sensitivity: "base" })
  );
  const approved = list.filter((s) => s.nocState === "approved" || s.nocState === "government").length;

  const tab = (isActive: boolean) =>
    `inline-flex h-10 items-center rounded-full px-4 text-[14px] font-semibold transition-colors ${
      isActive ? "bg-white text-night" : "text-white/70 ring-1 ring-white/20 hover:text-white hover:ring-white/50"
    }`;

  return (
    <div className="min-h-screen bg-marble">
      <header className="bg-night text-white">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-28 sm:px-6 sm:pt-36 lg:px-8 lg:pb-14">
          <h1 className="font-wide text-[2.2rem] font-semibold leading-[1.02] sm:text-5xl">
            {active ? `Housing societies in ${active.label}` : "Housing societies"}
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-white/70 sm:text-[17px]">
            Payment plans, plot prices, approval status and developer details, checked before we list them.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-6">
            <nav className="flex flex-wrap items-center gap-2" aria-label="Filter by city">
              <Link href="/societies" className={tab(!active)}>
                All cities
              </Link>
              {cities.map((c) => (
                <Link key={c.slug} href={`/societies?city=${c.slug}`} className={tab(active?.slug === c.slug)}>
                  {c.label}
                </Link>
              ))}
            </nav>
            <dl className="flex gap-8 text-sm">
              <div>
                <dt className="text-white/50">Societies</dt>
                <dd className="font-wide text-2xl font-semibold">{list.length}</dd>
              </div>
              <div>
                <dt className="text-white/50">Approved</dt>
                <dd className="font-wide text-2xl font-semibold">{approved}</dd>
              </div>
            </dl>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {list.length === 0 ? (
          <p className="rounded-[22px] border border-dashed border-night/20 bg-white p-10 text-center text-sm text-night/60">No societies listed yet for this city.</p>
        ) : (
          <SocietyDirectory list={list} showCity={!active} />
        )}
      </main>

      <FloatingWhatsApp />
    </div>
  );
}