// FILE PATH: features/societies/components/SocietyHero.tsx   (REPLACE)
//
// 1) SocietyHero: tasveer ki patti. Naam, NOC, shuru ki qeemat aur do buttons, sab tasveer par.
//    Neeche ka kinara khali: us par payment plan chadha hota hai (PaymentSections).
// 2) SocietyGlance: payment plan ke baad khulasa, 8 facts aur "Before you invest".

import Image from "next/image";
import Link from "next/link";
import { coverOf } from "@/lib/constants/societies/covers";
import type { Society } from "@/lib/constants/societies/types";
import { SEASON, whatsappLink } from "@/lib/constants/season";
import { NocChip, expandUnits } from "./SocietyUI";

export function SocietyHero({ society }: { society: Society }) {
  const wa = whatsappLink(`Hi Season Marketing, I want the payment plan for ${society.name}.`);
  const cover = coverOf(society.slug);
  return (
    <section className="relative overflow-hidden bg-night text-white">
      {cover && <Image src={cover.hero} alt={cover.label ?? society.name} fill priority sizes="100vw" className="object-cover object-center" />}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-night/85 via-night/50 to-night/10" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night/75 via-transparent to-night/55" />
      <div className="relative mx-auto max-w-7xl px-4 pb-28 pt-[120px] sm:px-6 sm:pb-32 lg:px-8 lg:pb-44 lg:pt-[190px]">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-[16px] text-white/85">
          <Link href="/societies" className="hover:text-white">
            Societies
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/societies?city=${society.city}`} className="hover:text-white">
            {society.cityLabel}
          </Link>
        </nav>
        <h1 className="mt-3 max-w-5xl break-words font-wide text-[clamp(2.5rem,7.4vw,6.5rem)] leading-[0.94]">{society.name}</h1>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
          <span className="rounded-full bg-white">
            <NocChip state={society.nocState} label={society.nocLabel} light />
          </span>
          <p className="text-[18px] text-white/90">
            {expandUnits(society.startsFrom.label)} <span className="font-semibold text-white">{society.startsFrom.value}</span>
          </p>
        </div>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-7 inline-flex h-14 items-center rounded-xl bg-brand-500 px-8 text-[17px] font-bold text-white transition-colors duration-200 hover:bg-white hover:text-ink"
        >
          Get the payment plan
        </a>
        {cover?.label && !cover.photo && <p className="absolute right-4 top-24 text-[11.5px] text-white/70 sm:right-6 sm:top-28 lg:right-8">{cover.label}</p>}
      </div>
    </section>
  );
}

export function SocietyGlance({ society }: { society: Society }) {
  const trust = [
    SEASON.legalName,
    SEASON.agentRegNo && `Agent registration ${SEASON.agentRegNo}`,
    SEASON.secpNo && `SECP company ${SEASON.secpNo}`,
    SEASON.office,
    "Free site visit",
  ].filter(Boolean) as string[];
  return (
    <section className="pt-14 lg:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-wide text-[2.25rem] leading-[1.02] text-ink lg:text-[4rem]">About {society.name}</h2>
        <p className="mt-5 max-w-4xl text-[18px] leading-relaxed text-neutral-800 lg:text-[21px]">{society.summary}</p>
        <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-7 border-t-2 border-ink pt-7 lg:mt-14 lg:gap-y-10 lg:pt-9 lg:grid-cols-4">
          {society.heroFacts.map((f, i) => (
            <div key={`${f.label}-${i}`} className="min-w-0">
              <dt className="text-[15px] text-neutral-700">{f.label}</dt>
              <dd className="mt-1 break-words text-[17px] font-bold leading-snug text-ink lg:text-[20px]">{expandUnits(f.value)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-9 flex flex-wrap gap-x-6 gap-y-1 text-[15px] text-neutral-700">
          {trust.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </p>
        {society.caution && (
          <div className="mt-8 rounded-xl bg-[#fff1e6] px-6 py-5 text-[17px] leading-relaxed text-ink">
            <p>
              <span className="font-bold">Before you invest: </span>
              {society.caution}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}