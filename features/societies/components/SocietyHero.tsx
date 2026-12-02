// FILE PATH: features/societies/components/SocietyHero.tsx   (NEW)
//
// Hero (starting price + NOC chip + facts + buttons) aur Season trust strip.

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronRight, faCommentDots, faFileInvoiceDollar, faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import type { Society } from "@/lib/constants/societies/types";
import { SEASON, whatsappLink } from "@/lib/constants/season";
import { NocChip } from "./SocietyUI";

export function SocietyHero({ society }: { society: Society }) {
  const wa = whatsappLink(`Hi Season Marketing, I want the payment plan for ${society.name}.`);

  return (
    <section className="relative overflow-hidden bg-ink pb-12 pt-32 text-white sm:pb-16 sm:pt-40">
      <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-neutral-400">
          <Link href="/" className="hover:text-white">Home</Link>
          <FontAwesomeIcon icon={faChevronRight} className="h-2.5 w-2.5" />
          <Link href="/societies" className="hover:text-white">Societies</Link>
          <FontAwesomeIcon icon={faChevronRight} className="h-2.5 w-2.5" />
          <Link href={`/societies?city=${society.city}`} className="hover:text-white">{society.cityLabel}</Link>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <div>
            <NocChip state={society.nocState} label={society.nocLabel} />
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              {society.name}
            </h1>
            <p className="mt-2 text-sm font-bold uppercase tracking-widest text-brand-400">
              {society.cityLabel} · {society.plansPeriod}
            </p>
            <p className="mt-5 max-w-3xl text-base leading-relaxed text-neutral-300 sm:text-lg">{society.summary}</p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-bold text-white transition hover:bg-brand-600"
              >
                <FontAwesomeIcon icon={faCommentDots} className="h-5 w-5" />
                WhatsApp Now
              </a>
              <a
                href="#payment"
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 text-sm font-bold text-white transition hover:bg-white/10"
              >
                <FontAwesomeIcon icon={faFileInvoiceDollar} className="h-4 w-4" />
                See Prices
              </a>
            </div>
          </div>

          {/* Starting price: payment tables ki ek row se match hona zaroori hai */}
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <p className="text-xs font-bold uppercase tracking-widest text-neutral-400">Starting from</p>
            <p className="mt-2 text-4xl font-black tracking-tight text-white">{society.startsFrom.value}</p>
            <p className="mt-1 text-sm font-semibold text-brand-300">{society.startsFrom.label}</p>
            <p className="mt-4 border-t border-white/10 pt-4 text-xs font-semibold text-neutral-400">
              Prices updated: {society.updated}
            </p>
          </div>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {society.heroFacts.map((f) => (
            <div key={f.label} className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">{f.label}</dt>
              <dd className="mt-1 text-sm font-bold text-white">{f.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex items-start gap-3 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4">
          <FontAwesomeIcon icon={faTriangleExclamation} className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p className="text-sm leading-relaxed text-amber-100">
            <span className="font-black">Before you invest: </span>
            {society.caution}
          </p>
        </div>
      </div>

      <TrustStrip />
    </section>
  );
}

/** Season ki apni trust line. Jo number Season ke paas nahi (khali), wo dikhaya nahi jata. */
export function TrustStrip() {
  const items = [
    SEASON.legalName,
    SEASON.agentRegNo && `Agent registration: ${SEASON.agentRegNo}`,
    SEASON.secpNo && `SECP company: ${SEASON.secpNo}`,
    SEASON.office && `Office: ${SEASON.office}`,
    "Free site visit",
  ].filter(Boolean) as string[];

  return (
    <div className="relative mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
      <a
        href="#why"
        className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-xs font-semibold text-neutral-300 transition hover:border-brand-500/50"
      >
        {items.map((t, i) => (
          <span key={i} className="inline-flex items-center gap-2">
            {i > 0 && <span className="h-1 w-1 rounded-full bg-brand-500" />}
            {t}
          </span>
        ))}
        <span className="ml-auto font-bold text-brand-400">Why book with us</span>
      </a>
    </div>
  );
}