// FILE PATH: app/(public)/societies/page.tsx   (REPLACE)
// All societies page (professional design):
// 1) Header: baayen title, ek line, city tabs aur 3 bharose ki baatein. Daayen ginti ka card
//    (societies, approved, cities). Peeche 3 societies ki tasveerein, gehra saya.
// 2) SocietyDirectory: header par chadha hua toolbar (search, approval filter ginti ke saath, sort),
//    NOC rangon ka matlab, phir cards.
// 3) Neeche narangi patti: "Can't decide?" WhatsApp aur call.
// Metadata me WhatsApp / Facebook preview card bhi.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faPhone } from "@fortawesome/free-solid-svg-icons";
import { getActiveCities, SOCIETY_REGISTRY } from "@/lib/constants/societies/registry";
import { SEASON, whatsappLink } from "@/lib/constants/season";
import { SocietyDirectory } from "@/features/societies/components/SocietyDirectory";
import { FloatingWhatsApp } from "@/features/societies/components/FloatingWhatsApp";
import { WhatsAppIcon } from "@/features/societies/components/SocietyUI";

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

/** Header ke peeche ki 3 tasveerein */
const HEADER_COVERS = ["park-view-city-islamabad", "etihad-town-lahore", "faisal-hills-islamabad"];

const TRUST = ["Date of last price update on every page", "NOC status shown for every society", "Free site visit"];

export default async function SocietiesPage({ searchParams }: { searchParams: Promise<{ city?: string }> }) {
  const { city } = await searchParams;
  const cities = getActiveCities();
  const active = cities.find((c) => c.slug === city);

  // A se Z (sort ab toolbar me bhi badal sakte hain)
  const list = (active ? SOCIETY_REGISTRY.filter((s) => s.city === active.slug) : [...SOCIETY_REGISTRY]).sort((a, b) =>
    a.name.localeCompare(b.name, "en", { sensitivity: "base" })
  );
  const approved = list.filter((s) => s.nocState === "approved" || s.nocState === "government").length;
  const cityCount = active ? 1 : new Set(list.map((s) => s.city)).size;

  const tab = (isActive: boolean) =>
    `inline-flex h-10 items-center rounded-full px-4 text-[14px] font-semibold transition-[background-color,color,box-shadow] duration-200 ${
      isActive ? "bg-brand-500 text-white shadow-[0_8px_22px_-8px_rgba(255,106,0,0.9)]" : "bg-white/5 text-white/85 ring-1 ring-white/25 hover:bg-white/15 hover:text-white hover:ring-brand-400"
    }`;

  const stats = [
    { label: "Societies", value: list.length, accent: true },
    { label: "Approved", value: approved },
    { label: active ? "City" : "Cities", value: cityCount },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fff4ea] via-marble to-marble">
      <header className="relative overflow-hidden bg-night text-white">
        <div aria-hidden="true" className="absolute inset-0 grid grid-cols-3">
          {HEADER_COVERS.map((slug) => (
            <div key={slug} className="relative">
              <Image src={`/images/societies/${slug}-card.webp`} alt="" fill priority sizes="34vw" className="animate-kenburns object-cover" />
            </div>
          ))}
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-night via-night/85 to-night/50" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night via-night/20 to-night/70" />
        {/* halki narangi roshni */}
        <div aria-hidden="true" className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-brand-500/25 blur-[110px]" />

        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-24 pt-28 sm:px-6 sm:pt-32 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:px-8 lg:pb-28">
          <div className="min-w-0">
            <span aria-hidden="true" className="mb-4 block h-1 w-14 rounded-full bg-gradient-to-r from-brand-500 to-[#ffb37a]" />
            <h1 className="font-wide text-[2.2rem] font-semibold leading-[1.02] sm:text-5xl lg:text-[3.4rem]">
              {active ? `Housing societies in ${active.label}` : "Housing societies"}
            </h1>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/85 sm:text-[17px]">
              Payment plans, plot prices, approval status and developer details, checked before we list them.
            </p>

            <nav className="mt-7 flex flex-wrap items-center gap-2" aria-label="Filter by city">
              <Link href="/societies" className={tab(!active)}>
                All cities
              </Link>
              {cities.map((c) => (
                <Link key={c.slug} href={`/societies?city=${c.slug}`} className={tab(active?.slug === c.slug)}>
                  {c.label}
                </Link>
              ))}
            </nav>

            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] text-white/80">
              {TRUST.map((t) => (
                <li key={t} className="inline-flex items-center gap-2">
                  <FontAwesomeIcon icon={faCircleCheck} className="h-3.5 w-3.5 text-brand-400" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Ginti ka card */}
          <dl className="grid w-full grid-cols-3 overflow-hidden rounded-2xl bg-white/[0.07] ring-1 ring-white/15 backdrop-blur-md lg:w-[360px]">
            {stats.map((s, i) => (
              <div key={s.label} className={`px-4 py-5 sm:px-5 ${i ? "border-l border-white/10" : ""}`}>
                <dt className="text-[12.5px] text-white/60">{s.label}</dt>
                <dd className={`mt-1 font-wide text-[1.9rem] font-semibold leading-none tabular-nums ${s.accent ? "text-brand-400" : "text-white"}`}>{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:px-8 lg:pb-20">
        {list.length === 0 ? (
          <p className="-mt-12 rounded-[22px] border border-dashed border-night/20 bg-white p-10 text-center text-sm text-night/60">No societies listed yet for this city.</p>
        ) : (
          <SocietyDirectory list={list} showCity={!active} />
        )}
      </main>

      {/* Neeche narangi patti */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-brand-500 via-brand-600 to-[#c94a00] px-6 py-10 text-white shadow-[0_40px_80px_-40px_rgba(255,106,0,0.9)] sm:px-10 sm:py-12">
          <div aria-hidden="true" className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div aria-hidden="true" className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-black/10 blur-2xl" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="font-wide text-[1.6rem] font-semibold leading-tight sm:text-[1.9rem]">Can&apos;t decide between societies?</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-white/90 sm:text-base">
                Send us your budget and city on WhatsApp and we will help you compare payment plans and approval status.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3 lg:flex-nowrap">
              <a
                href={whatsappLink("Hi Season Marketing, please help me compare housing societies for my budget.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-brand-700 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.5)] transition-transform duration-200 hover:-translate-y-0.5"
              >
                <WhatsAppIcon className="h-4 w-4" />
                Compare on WhatsApp
              </a>
              <a
                href={SEASON.phoneHref}
                className="inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-semibold text-white ring-1 ring-white/50 transition-colors duration-200 hover:bg-white/10"
              >
                <FontAwesomeIcon icon={faPhone} className="h-3.5 w-3.5" />
                Call {SEASON.phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      <FloatingWhatsApp />
    </div>
  );
}