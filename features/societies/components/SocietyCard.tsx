// FILE PATH: features/societies/components/SocietyCard.tsx   (REPLACE)
//
// Society card, naye sire se: pehle wali hari "plot map" illustration har card pe ek jaisi aur
// nakli lag rahi thi. Ab koi tasveer nahi, sirf saaf data: upar NOC-rang ki patli patti (scan karne
// me madad, sirf decoration nahi), city + NOC chip, naam, ek line summary, phir price aur size.

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import type { SocietyMeta } from "@/lib/constants/societies/types";
import { NOC_ACCENT, NocChip, expandUnits } from "./SocietyUI";

export function SocietyCard({ society, showCity = false }: { society: SocietyMeta; showCity?: boolean }) {
  return (
    <Link
      href={`/societies/${society.slug}`}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-night/10 bg-white transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-night/20 hover:shadow-[0_24px_50px_-28px_rgba(15,19,17,0.35)]"
    >
      <div className="h-[3px] shrink-0" style={{ background: NOC_ACCENT[society.nocState] }} />

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {showCity ? <span className="rounded-full bg-stone/70 px-2.5 py-1 text-[11.5px] font-semibold text-night/70">{society.cityLabel}</span> : <span />}
          <NocChip state={society.nocState} label={society.nocLabel} light />
        </div>

        <h3 className="mt-3.5 line-clamp-2 break-words font-wide text-[1.2rem] font-semibold leading-tight text-night">{society.name}</h3>
        {society.cardSummary && <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-night/60">{society.cardSummary}</p>}

        <div className="mt-auto pt-5">
          <div className="grid grid-cols-2 gap-4 border-t border-night/[0.08] pt-4">
            <div className="min-w-0">
              <p className="text-[11.5px] text-night/50">Starts from</p>
              <p className="mt-0.5 truncate text-lg font-semibold tabular-nums text-night">{society.startsFrom.value}</p>
            </div>
            <div className="min-w-0 text-right">
              <p className="text-[11.5px] text-night/50">Plot sizes</p>
              <p className="mt-0.5 truncate text-[13.5px] font-semibold text-night/80">{expandUnits(society.sizes)}</p>
            </div>
          </div>
          <div className="mt-3.5 flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-[12.5px] text-night/50">{society.authority}</p>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone/70 text-night transition-colors group-hover:bg-brand-500 group-hover:text-white">
              <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}