// FILE PATH: features/societies/components/SocietyCard.tsx   (REPLACE)
//
// Chhota society card: ek line me 4 (mobile par 2). Upar photo, neeche sirf woh jo dekhna hota hai:
// naam, sheher, shuru ki qeemat, plot sizes, NOC. Lamba text yahan nahi, woh society page par hai.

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
      className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-night/10 transition-[box-shadow] duration-300 hover:shadow-[0_18px_40px_-24px_rgba(15,19,17,0.55)] hover:ring-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      <div className="relative aspect-[16/11] shrink-0 overflow-hidden bg-stone">
        {cover && (
          <Image
            src={cover.card}
            alt={cover.photo ? `${society.name}: ${cover.label}` : `${cover.label}, not ${society.name} itself`}
            fill
            sizes="(min-width: 1024px) 290px, 50vw"
            priority={priority}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        )}
        {cover && !cover.photo && <span className="absolute bottom-0 left-0 bg-night/60 px-2 py-0.5 text-[10.5px] text-white/95">{cover.label}</span>}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="line-clamp-2 break-words text-[15px] font-bold leading-snug text-night transition-colors duration-200 group-hover:text-brand-700 sm:text-[16.5px]">{society.name}</h3>
        {showCity && <p className="mt-0.5 text-[12.5px] text-night/55">{society.cityLabel}</p>}
        <div className="mt-auto pt-3">
          <p className="truncate text-[12px] text-night/55">{expandUnits(society.startsFrom.label)}</p>
          <p className="text-[16px] font-bold leading-tight tabular-nums text-brand-700 sm:text-[18px]">{society.startsFrom.value}</p>
          <p className="mt-2 flex items-start gap-1.5 border-t border-night/[0.08] pt-2 text-[12px] leading-snug text-night/70">
            <span aria-hidden="true" className="mt-[3px] h-2 w-2 shrink-0 rounded-full" style={{ background: NOC_ACCENT[society.nocState] }} />
            <span className="line-clamp-2">{shortNoc(society.nocLabel)}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}

/** Card par lamba NOC label (number ke saath) chhota: "LDA approved · LDA/DMP-I/1683" -> "LDA approved" */
function shortNoc(label: string) {
  return label.split("·")[0].split("(")[0].trim();
}