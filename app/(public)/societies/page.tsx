// FILE PATH: app/(public)/societies/page.tsx   (REPLACE)
// All societies page:
// 1) Bara naam aur sheher (safed page, koi tasveer nahi: neeche har society ki apni tasveer hai)
// 2) SocietyDirectory: talash, approval, tarteeb, phir ek qeemat-list: tasveer, naam, shuru ki qeemat, NOC aamne saamne
// 3) Neeche madad: WhatsApp aur call. Metadata me WhatsApp / Facebook preview card bhi.
import type { Metadata } from "next";
import Link from "next/link";
import { getActiveCities, SOCIETY_REGISTRY } from "@/lib/constants/societies/registry";
import { SEASON, whatsappLink } from "@/lib/constants/season";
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

  // A se Z (sort ab toolbar me bhi badal sakte hain)
  const list = (active ? SOCIETY_REGISTRY.filter((s) => s.city === active.slug) : [...SOCIETY_REGISTRY]).sort((a, b) =>
    a.name.localeCompare(b.name, "en", { sensitivity: "base" })
  );

  return (
    <div className="bg-white">
      <header className="mx-auto max-w-7xl px-4 pt-[112px] sm:px-6 lg:px-8 lg:pt-[160px]">
        <h1 className="max-w-6xl font-wide text-[clamp(2.75rem,8vw,7rem)] leading-[0.94] text-ink">{active ? `Housing societies in ${active.label}` : "Housing societies"}</h1>
        <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-neutral-800 lg:text-[21px]">Payment plans, plot prices, approval status and developer details, checked before we list them.</p>
        <nav className="mt-8 flex flex-wrap gap-x-8 gap-y-2 lg:mt-12" aria-label="Filter by city">
          {[{ slug: "", label: "All cities" }, ...cities].map((c) => {
            const on = (active?.slug ?? "") === c.slug;
            return (
              <Link key={c.slug || "all"} href={c.slug ? `/societies?city=${c.slug}` : "/societies"} aria-current={on ? "page" : undefined} className={`border-b-4 pb-1.5 font-wide text-[1.5rem] leading-tight transition-colors lg:text-[2rem] ${on ? "border-brand-500 text-ink" : "border-transparent text-neutral-600 hover:text-ink"}`}>
                {c.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8 lg:pb-32 lg:pt-12">
        {list.length === 0 ? <p className="py-20 text-[18px] text-neutral-800">No societies listed yet for this city.</p> : <SocietyDirectory list={list} showCity={!active} />}
      </div>

      {/* Madad: WhatsApp / call */}
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-32">
          <h2 className="max-w-4xl font-wide text-[2.5rem] leading-[1] sm:text-[3.5rem] lg:text-[5rem]">Can&apos;t decide between societies?</h2>
          <p className="mt-5 max-w-xl text-[18px] leading-relaxed text-white/90">Send us your budget and city on WhatsApp and we will help you compare payment plans and approval status.</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href={whatsappLink("Hi Season Marketing, please help me compare housing societies for my budget.")} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center justify-center rounded-xl bg-brand-500 px-8 text-[17px] font-bold text-white transition-colors hover:bg-white hover:text-ink">
              Compare on WhatsApp
            </a>
            <a href={SEASON.phoneHref} className="inline-flex h-14 items-center justify-center rounded-xl border-2 border-white px-8 text-[17px] font-bold transition-colors hover:bg-white hover:text-ink">
              Call {SEASON.phone.replace(/^\+92(\d{3})(\d{7})$/, "0$1 $2")}
            </a>
          </div>
        </div>
      </section>

      <FloatingWhatsApp />
    </div>
  );
}