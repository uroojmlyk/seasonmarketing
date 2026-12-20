// FILE PATH: features/societies/components/SocietyHero.tsx   (REPLACE)
//
// Society page ka upar wala hissa, naye sire se:
// - Daayen wala panel pehle ek dark "plot map" illustration ke upar facts tha (muddy aur ragged
//   lagta tha, "Book with" / "Also" jaisi lines bhi ajeeb lagti thin). Ab ek saaf marble/white
//   "fact sheet" card hai: NOC chip + "Checked by Season Marketing" upar, phir ek seedhi (single
//   column) list jo hamesha barabar rhythm me rehti hai, peeche bohat halka blueprint-grid texture.
// - Baayen: NOC status, naam, summary, starting price, WhatsApp + prices buttons (waisa hi).
// - Neeche: "Before you invest" note, phir sticky section nav.

import Link from "next/link";
import type { Society } from "@/lib/constants/societies/types";
import { SEASON, whatsappLink } from "@/lib/constants/season";
import { BlueprintGrid, FactList, NOC_ACCENT, NocChip, WhatsAppIcon, expandUnits } from "./SocietyUI";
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

  return (
    <>
      <section className="relative overflow-hidden bg-night text-white">
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-28 sm:px-6 sm:pt-32 lg:px-8 lg:pb-14">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-x-2 text-[13px] text-white/55">
            <Link href="/societies" className="hover:text-white">
              Societies
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={`/societies?city=${society.city}`} className="hover:text-white">
              {society.cityLabel}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white/80">{society.name}</span>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <NocChip state={society.nocState} label={society.nocLabel} />
                <span className="text-[12.5px] text-white/55">
                  {society.plansPeriod}, checked {society.updated}
                </span>
              </div>

              <h1 className="mt-5 break-words font-wide text-[2.2rem] font-semibold leading-[1.02] sm:text-5xl lg:text-[3.4rem]">{society.name}</h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/75 sm:text-base">{society.summary}</p>

              <div className="mt-7 flex flex-wrap items-end gap-x-8 gap-y-5">
                <div>
                  <p className="text-[13px] text-white/55">{expandUnits(society.startsFrom.label)}</p>
                  <p className="mt-1 font-wide text-3xl font-semibold tabular-nums sm:text-[2.4rem]">{society.startsFrom.value}</p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-500 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-brand-600"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    Get the payment plan
                  </a>
                  <a href="#payment" className="inline-flex h-12 items-center justify-center rounded-full px-6 text-[15px] font-semibold text-white ring-1 ring-white/30 transition-colors hover:bg-white hover:text-night">
                    See prices
                  </a>
                </div>
              </div>
            </div>

            {/* Daayen: saaf "fact sheet" card, koi illustration nahi */}
            <div className="relative overflow-hidden rounded-[22px] bg-marble ring-1 ring-black/5">
              <BlueprintGrid />
              <div className="relative h-1" style={{ background: NOC_ACCENT[society.nocState] }} />
              <div className="relative p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[12px] font-semibold text-night/50">At a glance</p>
                  <p className="text-[11.5px] text-night/40">Checked by Season Marketing</p>
                </div>
                <div className="mt-3">
                  <FactList rows={society.heroFacts} />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-1.5 border-t border-white/10 pt-4 text-[12.5px] text-white/50">
            {trust.map((t) => (
              <span key={t}>{t}</span>
            ))}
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