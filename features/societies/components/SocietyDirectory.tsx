// FILE PATH: features/societies/components/SocietyDirectory.tsx   (NEW)
// Societies list: naam / plot size se dhoondna aur approval status se filter (sab browser me, foran).
// City filter URL me rehta hai (page.tsx), ye uske andar ki list par kaam karta hai.
"use client";

import { useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faXmark } from "@fortawesome/free-solid-svg-icons";
import type { NocState, SocietyMeta } from "@/lib/constants/societies/types";
import { SocietyCard } from "./SocietyCard";

const STATUS: { id: "all" | "approved" | "pending"; label: string; match: (s: NocState) => boolean }[] = [
  { id: "all", label: "All", match: () => true },
  { id: "approved", label: "Approved", match: (s) => s === "approved" || s === "government" },
  { id: "pending", label: "Approval pending or unclear", match: (s) => s === "partial" || s === "unconfirmed" },
];

export function SocietyDirectory({ list, showCity }: { list: SocietyMeta[]; showCity: boolean }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<(typeof STATUS)[number]["id"]>("all");

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const st = STATUS.find((s) => s.id === status)!;
    return list.filter(
      (s) =>
        st.match(s.nocState) &&
        (!needle || `${s.name} ${s.sizes} ${s.authority} ${s.cityLabel}`.toLowerCase().includes(needle))
    );
  }, [list, q, status]);

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <label className="relative block w-full md:max-w-sm">
          <span className="sr-only">Search societies</span>
          <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-night/40" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, size or authority"
            className="h-12 w-full rounded-full border border-night/15 bg-white pl-11 pr-10 text-[15px] text-night outline-none transition-colors placeholder:text-night/40 focus:border-night/40"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-night/50 hover:bg-stone">
              <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
            </button>
          )}
        </label>
        <div role="radiogroup" aria-label="Approval status" className="flex flex-wrap gap-1.5">
          {STATUS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={status === s.id}
              onClick={() => setStatus(s.id)}
              className={`h-10 rounded-full px-4 text-[13.5px] font-semibold transition-colors ${
                status === s.id ? "bg-night text-white" : "bg-white text-night/70 ring-1 ring-night/10 hover:text-night hover:ring-night/30"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-sm text-night/55" aria-live="polite">
        {shown.length === list.length ? `${list.length} societies, A to Z` : `${shown.length} of ${list.length} societies`}
      </p>

      {shown.length === 0 ? (
        <div className="mt-4 rounded-[22px] border border-dashed border-night/20 bg-white px-6 py-14 text-center">
          <p className="font-semibold text-night">No society matches that search.</p>
          <p className="mt-1 text-sm text-night/60">Try another name, or clear the filters.</p>
          <button
            type="button"
            onClick={() => {
              setQ("");
              setStatus("all");
            }}
            className="mt-5 h-10 rounded-full bg-night px-5 text-sm font-semibold text-white"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((s) => (
            <SocietyCard key={s.slug} society={s} showCity={showCity} />
          ))}
        </div>
      )}
    </>
  );
}