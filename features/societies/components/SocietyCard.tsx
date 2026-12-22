// FILE PATH: features/societies/components/SocietyCard.tsx   (REPLACE)
//
// Society card, tasveer ke saath: upar har society ki apni aerial tasveer (covers.ts), us par
// sheher aur NOC chip. Neeche safed hissa me saaf data: naam, ek line, "Starts from" aur plot sizes.
// Text kabhi tasveer ke upar nahi (parhna aasan rahe), sirf chhote chips tasveer par hain.

import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faLocationDot } from "@fortawesome/free-solid-svg-icons";
import type { SocietyMeta } from "@/lib/constants/societies/types";
import { coverOf } from "@/lib/constants/societies/covers";
import { NOC_ACCENT, NocChip, expandUnits } from "./SocietyUI";

export function SocietyCard({ society, showCity = false, priority = false }: { society: SocietyMeta; showCity?: boolean; priority?: boolean }) {
  const cover = coverOf(society.slug);
  return (
    <Link
      href={`/societies/${society.slug}`}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_1px_0_rgba(15,19,17,0.04)] ring-1 ring-night/10 transition-[box-shadow,transform] duration-300 hover:-translate-y-1.5 hover:shadow-[0_34px_60px_-30px_rgba(255,106,0,0.55)] hover:ring-2 hover:ring-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      {/* Tasveer */}
      <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-pine">
        {cover ? (
          <Image
            src={cover.card}
            alt={`${society.name}, ${cover.photo ? "photo" : "illustration"}`}
            fill
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
            priority={priority}
            className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
          />
        ) : null}
        {/* upar aur neeche halka saya, taake chips har tasveer par parhe jayen */}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-night/45 via-transparent to-night/35" />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          {showCity ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-semibold text-night backdrop-blur">
              <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3 text-brand-600" />
              {society.cityLabel}
            </span>
          ) : (
            <span />
          )}
          <span className="rounded-full bg-white/95 backdrop-blur">
            <NocChip state={society.nocState} label={shortNoc(society.nocLabel)} light />
          </span>
        </div>
        {cover && !cover.photo && <span className="absolute bottom-2 right-3 text-[10.5px] font-medium text-white/75">Illustration</span>}
        <div className="absolute inset-x-0 bottom-0 h-[3px]" style={{ background: NOC_ACCENT[society.nocState] }} />
        {/* Hover par narangi patti baayen se daayen bhar jati hai */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-brand-500 transition-transform duration-500 ease-out group-hover:scale-x-100" />
      </div>

      {/* Data */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 break-words font-wide text-[1.2rem] font-semibold leading-tight text-night transition-colors duration-200 group-hover:text-brand-700">{society.name}</h3>
        {society.cardSummary && <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-night/65">{society.cardSummary}</p>}

        <div className="mt-auto pt-4">
          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#fff3e8] px-4 py-3 ring-1 ring-brand-500/10 transition-colors duration-300 group-hover:bg-[#ffe9d6]">
            <div className="min-w-0">
              <p className="text-[12px] text-night/55">Starts from</p>
              <p className="mt-0.5 truncate text-[1.1rem] font-bold tabular-nums text-brand-700">{society.startsFrom.value}</p>
            </div>
            <div className="min-w-0 border-l border-brand-500/20 pl-3">
              <p className="text-[12px] text-night/55">Plot sizes</p>
              <p className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug text-night/85">{expandUnits(society.sizes)}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-[12.5px] text-night/55">Authority: {society.authority}</p>
            <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-night py-1.5 pl-3.5 pr-1.5 text-[13px] font-semibold text-white transition-colors duration-300 group-hover:bg-brand-500">
              View plans
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 transition-transform duration-300 group-hover:translate-x-0.5">
                <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
              </span>
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

/** Card par lamba NOC label (number ke saath) chhota: "LDA approved · LDA/DMP-I/1683" -> "LDA approved" */
function shortNoc(label: string) {
  return label.split("·")[0].split("(")[0].trim();
}