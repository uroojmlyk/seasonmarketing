// FILE PATH: features/societies/components/SocietyHero.tsx   (REPLACE)
//
// Society page ka upar wala hissa (tasveer ke saath):
// 1) Bari tasveer ki patti (covers.ts): breadcrumb, NOC chip aur naam tasveer par, neeche gehra saya
//    taake naam har tasveer par parha jaye. Tasveer baaki saaf dikhti hai.
// 2) Neeche safed hissa: summary, price, buttons (baayen) aur "At a glance" card (daayen, tasveer par
//    thora chadha hua). Saara data safed par, parhna aasan.
// 3) "Before you invest" note, phir sticky section nav.

import Image from "next/image";
import Link from "next/link";
import { coverOf } from "@/lib/constants/societies/covers";
import type { Society } from "@/lib/constants/societies/types";
import { SEASON, whatsappLink } from "@/lib/constants/season";
import { BlueprintGrid, FactList, NocChip, WhatsAppIcon, expandUnits } from "./SocietyUI";
import { JumpNav } from "./JumpNav";

export function SocietyHero({
  society,
  jump,
  toggle,
}: {
  society: Society;
  jump: { id: string; label: string }[];
  /** Standard / overseas view ka link (sticky nav ke daayen) */
  toggle?: { href: string; label: string };
}) {
  const wa = whatsappLink(`Hi Season Marketing, I want the payment plan for ${society.name}.`);
  const trust = [
    SEASON.legalName,
    SEASON.agentRegNo && `Agent registration ${SEASON.agentRegNo}`,
    SEASON.secpNo && `SECP company ${SEASON.secpNo}`,
    SEASON.office,
    "Free site visit",
  ].filter(Boolean) as string[];

  const cover = coverOf(society.slug);

  return (
    <>
      {/* 1) Tasveer ki bari patti: naam aur NOC tasveer par (neeche gehra saya), baaki tasveer saaf dikhe */}
      <section className="relative overflow-hidden bg-night text-white">
        {cover && <Image src={cover.hero} alt={`${society.name}, ${cover.photo ? "photo" : "illustration"}`} fill priority sizes="100vw" className="animate-kenburns object-cover object-center" />}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-night/85 via-night/45 to-transparent" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-night/50" />
        {/* Content navbar ke foran neeche se shuru (pehle tasveer ke neeche tak jata tha) */}
        <div className="relative mx-auto flex min-h-[340px] max-w-6xl flex-col px-4 pb-24 pt-24 sm:min-h-[380px] sm:px-6 sm:pt-28 lg:min-h-[400px] lg:px-8 lg:pb-28">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-[13px] text-white/80">
            <Link href="/societies" className="hover:text-white">
              Societies
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={`/societies?city=${society.city}`} className="hover:text-white">
              {society.cityLabel}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white">{society.name}</span>
          </nav>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/95">
              <NocChip state={society.nocState} label={society.nocLabel} light />
            </span>
            <span className="hidden rounded-full bg-night/55 px-3 py-1.5 text-[12.5px] text-white/90 backdrop-blur sm:inline-block">
              {society.plansPeriod}, checked {society.updated}
            </span>
          </div>
          <h1 className="mt-4 max-w-4xl break-words font-wide text-[2.3rem] font-semibold leading-[1.02] [text-shadow:0_2px_24px_rgba(0,0,0,0.45)] sm:text-5xl lg:text-[3.6rem]">{society.name}</h1>
          <span aria-hidden="true" className="mt-5 block h-1 w-16 rounded-full bg-gradient-to-r from-brand-500 to-[#ffb37a]" />
          {cover && !cover.photo && <span className="absolute bottom-4 left-4 hidden text-[11px] font-medium text-white/70 sm:left-6 sm:block lg:left-8">Illustration, not an actual photo</span>}
        </div>
      </section>

      {/* 2) Saaf safed hissa: summary, price, buttons, aur "At a glance" (tasveer ke upar thora chadha hua) */}
      <section className="bg-gradient-to-b from-[#fff4ea] to-marble">
        <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6 lg:px-8 lg:pb-14">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
            <div className="min-w-0 pt-8 lg:pt-10">
              <p className="mb-3 text-[12.5px] text-night/55 sm:hidden">
                {society.plansPeriod}, checked {society.updated}
                {cover && !cover.photo ? ". Top picture is an illustration." : ""}
              </p>
              <p className="max-w-xl text-[15.5px] leading-relaxed text-night/80 sm:text-[17px]">{society.summary}</p>

              <div className="mt-7 flex flex-wrap items-end gap-x-8 gap-y-5">
                <div>
                  <p className="text-[13px] text-night/55">{expandUnits(society.startsFrom.label)}</p>
                  <p className="mt-1 font-wide text-3xl font-semibold tabular-nums text-brand-600 sm:text-[2.4rem]">{society.startsFrom.value}</p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-500 px-6 text-[15px] font-semibold text-white shadow-[0_12px_28px_-12px_rgba(255,106,0,0.9)] transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-[0_16px_34px_-12px_rgba(255,106,0,1)]"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    Get the payment plan
                  </a>
                  <a href="#payment" className="inline-flex h-12 items-center justify-center rounded-full bg-white px-6 text-[15px] font-semibold text-night ring-1 ring-night/15 transition-[background-color,color,transform] duration-200 hover:-translate-y-0.5 hover:bg-night hover:text-white">
                    See prices
                  </a>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-1.5 border-t border-night/10 pt-4 text-[12.5px] text-night/55">
                {trust.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>

            <div className="relative self-start overflow-hidden rounded-[22px] bg-white shadow-[0_30px_60px_-30px_rgba(255,106,0,0.45)] ring-1 ring-brand-500/20 lg:-mt-24">
              <BlueprintGrid />
              <div className="relative h-1.5 bg-gradient-to-r from-brand-500 to-[#ffb37a]" />
              <div className="relative p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[14px] font-bold text-brand-700">At a glance</p>
                  <p className="text-[11.5px] text-night/45">Checked by Season Marketing</p>
                </div>
                <div className="mt-3">
                  <FactList rows={society.heroFacts} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {society.caution && (
        <section className="bg-[#b7791f]/10">
          <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8">
            <p className="text-[14px] leading-relaxed text-[#6b4a14]">
              <span className="font-semibold">Before you invest: </span>
              {society.caution}
            </p>
          </div>
        </section>
      )}

      <JumpNav items={jump} toggle={toggle} />
    </>
  );
}