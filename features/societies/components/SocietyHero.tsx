// FILE PATH: features/societies/components/SocietyHero.tsx   (FINAL)
//
// Black hero. Subtle 3D animation in background (rotating rings). Simple text. Tight structure.

import Link from "next/link";
import type { Society } from "@/lib/constants/societies/types";
import { SEASON, whatsappLink } from "@/lib/constants/season";
import { NocChip, WhatsAppIcon, expandUnits } from "./SocietyUI";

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
  const wa = whatsappLink(
    `Hi Season Marketing, I want the payment plan for ${society.name}.`
  );
  const trust = [
    SEASON.legalName,
    SEASON.agentRegNo && `Agent registration: ${SEASON.agentRegNo}`,
    SEASON.secpNo && `SECP company: ${SEASON.secpNo}`,
    SEASON.office && `Office: ${SEASON.office}`,
    "Free site visit",
  ].filter(Boolean) as string[];

  return (
    <>
      {/* HERO — black bg, 3D rings background */}
      <section className="relative overflow-hidden bg-ink text-white">
        {/* 3D rotating rings animation */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.08]">
          <div className="hero-ring hero-ring-1" />
          <div className="hero-ring hero-ring-2" />
          <div className="hero-ring hero-ring-3" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 pb-6 pt-24 sm:px-6 sm:pb-8 sm:pt-32 lg:px-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex flex-wrap items-center gap-x-2 text-[12px] font-semibold text-neutral-400"
          >
            <Link href="/societies" className="hover:text-white">
              Societies
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={`/societies?city=${society.city}`}
              className="hover:text-white"
            >
              {society.cityLabel}
            </Link>
          </nav>

          <div className="grid gap-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-8">
            {/* Left: chip, title, summary, price, buttons */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <NocChip state={society.nocState} label={society.nocLabel} />
                <span className="rounded-full border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-neutral-300">
                  {society.plansPeriod} · checked {society.updated}
                </span>
              </div>

              <h1 className="mt-3 break-words text-3xl font-black leading-[1.1] tracking-tight sm:text-4xl lg:text-[2.5rem]">
                <TwoToneTitle name={society.name} />
              </h1>

              <p className="mt-2 max-w-xl text-[14px] font-medium leading-relaxed text-neutral-300">
                {society.summary}
              </p>

              {/* Price — clean, border accent */}
              <div className="mt-4 border-l-4 border-brand-500 pl-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-brand-400">
                  {expandUnits(society.startsFrom.label)}
                </p>
                <p className="mt-0.5 text-2xl font-black leading-none tracking-tight text-white sm:text-3xl">
                  {society.startsFrom.value}
                </p>
              </div>

              {/* Buttons */}
              <div className="mt-4 flex flex-wrap gap-2.5">
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-bold text-white transition-colors hover:bg-brand-600 sm:flex-none"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  WhatsApp Now
                </a>
                <a
                  href="#payment"
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-lg border border-white/30 px-5 text-sm font-bold text-white transition-colors hover:bg-white/10 sm:flex-none"
                >
                  See Prices
                </a>
              </div>
            </div>

            {/* Right: facts */}
            <dl className="grid grid-cols-2 gap-x-5 gap-y-3 self-start border-l border-white/10 pl-5">
              {society.heroFacts.map((f, i) => (
                <div key={`${f.label}-${i}`} className="min-w-0">
                  <dt className="text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-400">
                    {f.label}
                  </dt>
                  <dd className="mt-0.5 break-words text-[13px] font-bold text-white">
                    {expandUnits(f.value)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Trust strip */}
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/10 pt-3 text-[11px] font-semibold text-neutral-400">
            {trust.map((t, i) => (
              <span key={i} className="inline-flex items-center gap-2">
                {i > 0 && (
                  <span className="hidden h-1 w-1 rounded-full bg-neutral-600 sm:inline-block" />
                )}
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* CAUTION + JUMP */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6 lg:px-8">
          {society.caution && (
            <div className="border-l-4 border-amber-500 bg-amber-50 px-3 py-2">
              <p className="text-[12px] font-medium leading-relaxed text-amber-900">
                <span className="font-extrabold">Before you invest: </span>
                {society.caution}
              </p>
            </div>
          )}
          <nav
            aria-label="Page sections"
            className={`flex flex-wrap gap-1.5 ${society.caution ? "mt-2" : ""}`}
          >
            {jump.map((j, i) => (
              <a
                key={j.id}
                href={`#${j.id}`}
                className="inline-flex items-center gap-1 rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-[12px] font-semibold text-neutral-700 transition-colors hover:border-ink hover:bg-ink hover:text-white"
              >
                <span className="text-[10px] font-bold text-neutral-500">{i + 1}.</span>
                {j.label}
              </a>
            ))}
          </nav>
        </div>
      </section>
    </>
  );
}