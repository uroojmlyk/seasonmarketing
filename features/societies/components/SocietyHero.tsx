// FILE PATH: features/societies/components/SocietyHero.tsx   (REPLACE)
//
// Hero (PDF jaisa): chip, period, two-tone title, price, buttons + facts cards, trust strip, caution, jump pills.

import Link from "next/link";
import type { Society } from "@/lib/constants/societies/types";
import { SEASON, whatsappLink } from "@/lib/constants/season";
import { NocChip, WhatsAppIcon } from "./SocietyUI";

function TwoToneTitle({ name }: { name: string }) {
  const words = name.split(" ");
  if (words.length < 2) return <>{name}</>;
  const last = words.pop();
  return (
    <>
      {words.join(" ")} <span className="text-brand-500">{last}</span>
    </>
  );
}

export function SocietyHero({
  society,
  jump,
}: {
  society: Society;
  jump: { id: string; label: string }[];
}) {
  const wa = whatsappLink(`Hi Season Marketing, I want the payment plan for ${society.name}.`);
  const trust = [
    SEASON.legalName,
    SEASON.agentRegNo && `Agent registration: ${SEASON.agentRegNo}`,
    SEASON.secpNo && `SECP company: ${SEASON.secpNo}`,
    SEASON.office && `Office: ${SEASON.office}`,
    "Free site visit",
  ].filter(Boolean) as string[];

  return (
    <>
      <section className="bg-ink text-white">
        <div className="mx-auto max-w-7xl px-4 pb-10 pt-28 sm:px-6 sm:pb-14 sm:pt-36 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-neutral-400">
            <Link href="/societies" className="hover:text-white">Societies</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/societies?city=${society.city}`} className="hover:text-white">{society.cityLabel}</Link>
          </nav>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
            <div className="min-w-0">
              <NocChip state={society.nocState} label={society.nocLabel} />
              <p className="mt-3 inline-block max-w-full rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-neutral-200 sm:text-xs">
                {society.plansPeriod} · checked {society.updated}
              </p>
              <h1 className="mt-4 break-words text-[34px] font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                <TwoToneTitle name={society.name} />
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-neutral-300 sm:text-base">{society.summary}</p>

              <div className="mt-6 flex flex-wrap items-end gap-x-8 gap-y-3">
                <div>
                  <p className="text-[11px] font-semibold text-neutral-400">{society.startsFrom.label}</p>
                  <p className="text-3xl font-black leading-none tracking-tight text-brand-500 sm:text-4xl">{society.startsFrom.value}</p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-brand-500 px-6 text-sm font-bold text-white transition hover:bg-brand-600 sm:flex-none"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  WhatsApp Now
                </a>
                <a
                  href="#payment"
                  className="inline-flex h-12 flex-1 items-center justify-center rounded-full border border-white/25 px-6 text-sm font-bold text-white transition hover:bg-white/10 sm:flex-none"
                >
                  See Prices
                </a>
              </div>
            </div>

            <dl className="grid grid-cols-2 content-start gap-2.5 sm:gap-3">
              {society.heroFacts.map((f, i) => (
                <div key={`${f.label}-${i}`} className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 sm:p-4">
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">{f.label}</dt>
                  <dd className="mt-1 break-words text-[13px] font-bold leading-snug text-white sm:text-sm">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Trust strip */}
        <div className="border-t border-white/10 bg-black">
          <a
            href="#why"
            className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-[11px] font-semibold text-neutral-300 sm:px-6 sm:text-xs lg:px-8"
          >
            {trust.map((t, i) => (
              <span key={i} className="inline-flex items-center gap-2">
                {i > 0 && <span className="hidden h-1 w-1 rounded-full bg-brand-500 sm:inline-block" />}
                {t}
              </span>
            ))}
            <span className="font-bold text-brand-400 sm:ml-auto">Why book with us</span>
          </a>
        </div>
      </section>

      {/* Caution + jump pills */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {society.caution && (
            <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-[13px] leading-relaxed text-neutral-800 sm:text-sm">
              <span className="font-extrabold text-ink">Before you invest: </span>
              {society.caution}
            </div>
          )}
          <nav aria-label="Page sections" className={`flex flex-wrap gap-2 ${society.caution ? "mt-5" : ""}`}>
            {jump.map((j, i) => (
              <a
                key={j.id}
                href={`#${j.id}`}
                className="rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-neutral-700 transition hover:border-brand-500 hover:text-brand-700 sm:text-[13px]"
              >
                {i + 1}. {j.label}
              </a>
            ))}
          </nav>
        </div>
      </section>
    </>
  );
}