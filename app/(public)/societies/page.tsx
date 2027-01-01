// FILE PATH: app/(public)/societies/page.tsx   (REPLACE)
// All societies page: SocietyDirectory (tasveer wala header, filters, cards), neeche madad.
// Metadata me WhatsApp / Facebook preview card bhi.
import type { Metadata } from "next";
import Link from "next/link";
import { getActiveCities, SOCIETY_REGISTRY } from "@/lib/constants/societies/registry";
import { SEASON, whatsappLink } from "@/lib/constants/season";
import { btnSoft, chipGlass, h2, pageBg, wrap } from "@/components/ui/PageKit";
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
    <div className={pageBg}>
      <SocietyDirectory
        list={list}
        showCity={!active}
        title={active ? `Housing societies in ${active.label}` : "Housing societies"}
        cities={
          <nav key="cities" className="mt-4 flex flex-wrap gap-2" aria-label="Filter by city">
          {[{ slug: "", label: "All cities" }, ...cities].map((c) => {
            const on = (active?.slug ?? "") === c.slug;
            return (
              <Link key={c.slug || "all"} href={c.slug ? `/societies?city=${c.slug}` : "/societies"} aria-current={on ? "page" : undefined} className={chipGlass(on)}>
                {c.label}
              </Link>
            );
          })}
        </nav>
        }
      />

      <div className={`${wrap} pb-12 lg:pb-20`}>
        {/* Madad: WhatsApp / call */}
        <section className="mt-12 flex flex-col gap-5 rounded-2xl bg-brand-500 p-6 text-white sm:p-8 lg:mt-16 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className={h2}>Not sure which society to choose?</h2>
            <p className="mt-1.5 max-w-xl text-[16px] leading-relaxed text-white lg:text-[17px]">Send us your budget and city. We will help you compare prices and approval.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={whatsappLink("Hi Season Marketing, please help me compare housing societies for my budget.")} target="_blank" rel="noopener noreferrer" className={`${btnSoft} max-sm:w-full`}>
              Ask on WhatsApp
            </a>
            <a href={SEASON.phoneHref} className={`${btnSoft} max-sm:w-full`}>
              Call {SEASON.phone.replace(/^\+92(\d{3})(\d{7})$/, "0$1 $2")}
            </a>
          </div>
        </section>
      </div>

      <FloatingWhatsApp />
    </div>
  );
}