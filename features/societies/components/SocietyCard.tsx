// FILE PATH: features/societies/components/SocietyCard.tsx   (NEW)
//
// /societies listing ka card (registry ka light meta use karta hai).

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faLocationDot } from "@fortawesome/free-solid-svg-icons";
import type { SocietyMeta } from "@/lib/constants/societies/types";
import { NocChip } from "./SocietyUI";

export function SocietyCard({ society }: { society: SocietyMeta }) {
  return (
    <Link
      href={`/societies/${society.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition hover:border-brand-500 hover:shadow-lg"
    >
      <div className="relative bg-ink p-5 text-white">
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-brand-500/25 blur-2xl" />
        <p className="relative flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-brand-300">
          <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3" />
          {society.cityLabel}
        </p>
        <h3 className="relative mt-2 text-xl font-black leading-tight">{society.name}</h3>
        <div className="relative mt-3">
          <NocChip state={society.nocState} label={society.nocLabel} />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm leading-relaxed text-neutral-600">{society.cardSummary}</p>

        <div className="mt-4 rounded-xl bg-neutral-50 p-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">Starting from</p>
          <p className="text-lg font-black text-ink">{society.startsFrom.value}</p>
          <p className="text-xs font-semibold text-neutral-500">{society.startsFrom.label}</p>
        </div>

        <p className="mt-3 text-xs font-semibold text-neutral-500">{society.sizes}</p>

        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-brand-600">
          View plans and prices
          <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3 transition group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}