// FILE PATH: features/societies/components/SocietyHero.tsx   (REPLACE)
//
// 1) SocietyHero: tasveer ki patti. Naam, NOC, shuru ki qeemat aur do buttons, sab tasveer par.
//    Neeche ka kinara khali: us par payment plan chadha hota hai (PaymentSections).
// 2) SocietyGlance: payment plan ke baad khulasa, 8 facts aur "Before you invest".

import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { coverOf } from "@/lib/constants/societies/covers";
import type { Society } from "@/lib/constants/societies/types";
import { SEASON, whatsappLink } from "@/lib/constants/season";
import { NocChip, WhatsAppIcon, expandUnits } from "./SocietyUI";

export function SocietyHero({ society }: { society: Society }) {
  const wa = whatsappLink(`Hi Season Marketing, I want the payment plan for ${society.name}.`);
  const cover = coverOf(society.slug);
  return (
    <section className="relative overflow-hidden bg-night text-white">
      {cover && <Image src={cover.hero} alt={cover.label ?? society.name} fill priority sizes="100vw" className="object-cover object-center" />}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-night/85 via-night/50 to-night/10" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night/75 via-transparent to-night/55" />
      <div className="relative mx-auto max-w-6xl px-4 pb-24 pt-24 sm:px-6 sm:pb-28 sm:pt-28 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-[13px] text-white/80">
          <Link href="/societies" className="hover:text-white">
            Societies
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={`/societies?city=${society.city}`} className="hover:text-white">
            {society.cityLabel}
          </Link>
        </nav>
        <h1 className="mt-2 max-w-3xl break-words font-wide text-[2rem] font-semibold leading-[1.05] [text-shadow:0_2px_24px_rgba(0,0,0,0.45)] sm:text-[2.7rem]">{society.name}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3">
          <span className="rounded-full bg-white">
            <NocChip state={society.nocState} label={society.nocLabel} light />
          </span>
          <p className="text-[15px] text-white/85">
            {expandUnits(society.startsFrom.label)} <span className="font-semibold text-white">{society.startsFrom.value}</span>
          </p>
        </div>
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-brand-500 px-5 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-brand-600"
        >
          <WhatsAppIcon className="h-4 w-4" />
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
    <section className="pt-10 sm:pt-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 className="font-wide text-[1.45rem] font-semibold leading-tight text-night sm:text-[1.7rem]">About {society.name}</h2>
        <p className="mt-3 max-w-3xl text-[15.5px] leading-relaxed text-night/75">{society.summary}</p>
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-night/10 py-6 lg:grid-cols-4">
          {society.heroFacts.map((f, i) => (
            <div key={`${f.label}-${i}`} className="min-w-0">
              <dt className="text-[13px] text-night/55">{f.label}</dt>
              <dd className="mt-0.5 break-words text-[15px] font-semibold leading-snug text-night">{expandUnits(f.value)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-night/55">
          {trust.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </p>
        {society.caution && (
          <div className="mt-6 flex gap-3 rounded-2xl bg-[#b7791f]/10 px-5 py-4 text-[14.5px] leading-relaxed text-[#6b4a14]">
            <FontAwesomeIcon icon={faTriangleExclamation} className="mt-1 h-4 w-4 shrink-0" />
            <p>
              <span className="font-semibold">Before you invest: </span>
              {society.caution}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}