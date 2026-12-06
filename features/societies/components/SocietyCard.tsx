// FILE PATH: features/societies/components/SocietyCard.tsx   (REPLACE)
//
// Premium society card: NOC status badge, big price, CTA button, hover lift.
// Simple for any visitor. 6 cards easily fit on one screen.

import Link from "next/link";
import type { NocState, SocietyMeta } from "@/lib/constants/societies/types";
import { expandUnits } from "./SocietyUI";

/* NOC status → full styling (strip color, badge, icon bg) */
const NOC_STYLE: Record<
  NocState,
  {
    strip: string;        // top accent strip
    badge: string;        // badge background + text
    iconBg: string;       // hero icon background gradient
    iconColor: string;    // hero icon color
  }
> = {
  approved: {
    strip: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    iconBg: "from-emerald-50 to-emerald-100/60",
    iconColor: "text-emerald-600",
  },
  government: {
    strip: "bg-sky-500",
    badge: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
    iconBg: "from-sky-50 to-sky-100/60",
    iconColor: "text-sky-600",
  },
  partial: {
    strip: "bg-amber-500",
    badge: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    iconBg: "from-amber-50 to-amber-100/60",
    iconColor: "text-amber-600",
  },
  unconfirmed: {
    strip: "bg-amber-500",
    badge: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    iconBg: "from-amber-50 to-amber-100/60",
    iconColor: "text-amber-600",
  },
};

/* Small building icon (SVG) — card ke top pe visual anchor */
function BuildingIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 21h18" />
      <path d="M5 21V7l7-4 7 4v14" />
      <path d="M9 9h.01M9 13h.01M9 17h.01M15 9h.01M15 13h.01M15 17h.01" />
    </svg>
  );
}

export function SocietyCard({
  society,
  showCity = false,
}: {
  society: SocietyMeta;
  showCity?: boolean;
}) {
  const s = NOC_STYLE[society.nocState];

  return (
    <Link
      href={`/societies/${society.slug}`}
      className="group relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl"
    >
      {/* Top accent strip — NOC status color */}
      <span className={`absolute inset-x-0 top-0 z-10 h-1.5 ${s.strip}`} aria-hidden="true" />

      {/* Hero visual — gradient + building icon */}
      <div className={`relative flex h-24 items-center justify-center bg-gradient-to-br ${s.iconBg}`}>
        <BuildingIcon className={`h-10 w-10 ${s.iconColor} opacity-80`} />
        {showCity && (
          <span className="absolute right-3 top-3 rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-bold text-neutral-700 shadow-sm backdrop-blur">
            {society.cityLabel}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        {/* Title */}
        <h3 className="line-clamp-2 min-w-0 break-words text-base font-extrabold leading-snug text-ink sm:text-[17px]">
          {society.name}
        </h3>

        {/* NOC badge */}
        <div className="mt-2">
          <span
            className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${s.badge}`}
          >
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${s.strip}`} />
            <span className="truncate">{society.nocLabel}</span>
          </span>
        </div>

        {/* Price block — highlighted */}
        <div className="mt-auto pt-4">
          <div className="rounded-xl bg-neutral-50 px-3 py-2.5 ring-1 ring-neutral-200/70">
            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              Starts from
            </p>
            <p className="mt-0.5 truncate text-lg font-extrabold leading-tight text-ink sm:text-xl">
              {society.startsFrom.value}
            </p>
            <p className="mt-0.5 truncate text-[11px] font-medium text-neutral-500">
              {expandUnits(society.startsFrom.label)}
            </p>
          </div>
        </div>

        {/* Sizes */}
        <p className="mt-3 line-clamp-2 text-xs font-medium leading-snug text-neutral-600">
          {expandUnits(society.sizes)}
        </p>

        {/* CTA button */}
        <div className="mt-4">
          <span className="flex items-center justify-between rounded-lg bg-ink px-3 py-2 text-[12px] font-bold text-white transition-colors group-hover:bg-brand-500">
            View details
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}