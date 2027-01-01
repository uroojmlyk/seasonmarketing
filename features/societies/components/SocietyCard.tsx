// FILE PATH: features/societies/components/SocietyCard.tsx   (REPLACE)
// Society card: tasveer, naam, sheher, shuru ki qeemat, NOC, aur neeche saaf button "See prices and plan".
// Poora card dabaya ja sakta hai. Lamba text yahan nahi, woh society page par hai.

import Image from "next/image";
import Link from "next/link";
import type { SocietyMeta } from "@/lib/constants/societies/types";
import { coverOf } from "@/lib/constants/societies/covers";
import { NOC_ACCENT, expandUnits } from "./SocietyUI";

export function SocietyCard({ society, showCity = false, priority = false }: { society: SocietyMeta; showCity?: boolean; priority?: boolean }) {
  const cover = coverOf(society.slug);
  return (
    <Link
      href={`/societies/${society.slug}`}
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-black/[0.08] transition-shadow duration-300 hover:ring-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      <span className="relative block aspect-[16/9] shrink-0 overflow-hidden bg-neutral-200">
        {cover && (
          <Image
            src={cover.card}
            alt={cover.photo ? `${society.name}: ${cover.label}` : `${cover.label}, not ${society.name} itself`}
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
            priority={priority}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        )}
        {cover && !cover.photo && <span className="absolute bottom-0 left-0 rounded-tr-lg bg-black/60 px-2 py-0.5 text-[12px] text-white">{cover.label}</span>}
      </span>
      <span className="flex flex-1 flex-col p-4 sm:p-5">
        <span className="block break-words text-[19px] font-bold leading-tight text-ink lg:text-[20px]">{society.name}</span>
        {showCity && <span className="mt-1 block text-[15px] text-neutral-700">{society.cityLabel}</span>}
        <span className="mt-3 block text-[14px] text-neutral-600">{expandUnits(society.startsFrom.label)}</span>
        <span className="block text-[20px] font-bold leading-tight tabular-nums text-ink">{society.startsFrom.value}</span>
        <span className="mt-3 flex items-start gap-2 text-[15px] leading-snug text-neutral-800">
          <span aria-hidden="true" className="mt-[5px] h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: NOC_ACCENT[society.nocState] }} />
          <span className="line-clamp-2">{shortNoc(society.nocLabel)}</span>
        </span>
        <span className="mt-auto block pt-4">
          <span className="flex h-12 items-center justify-center rounded-xl bg-white text-[16px] font-bold text-ink ring-1 ring-inset ring-neutral-300 transition-colors group-hover:bg-brand-500 group-hover:text-white group-hover:ring-brand-500">See prices and plan</span>
        </span>
      </span>
    </Link>
  );
}

/** Card par lamba NOC label (number ke saath) chhota: "LDA approved, number" -> "LDA approved" */
function shortNoc(label: string) {
  return label.split("\u00b7")[0].split("(")[0].trim();
}