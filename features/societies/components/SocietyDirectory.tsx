// FILE PATH: features/societies/components/SocietyDirectory.tsx   (REPLACE)
// Societies list: header par chadha hua toolbar (search, approval filter ginti ke saath, sort),
// NOC rangon ka matlab, phir cards. Sab browser me, foran. City filter URL me (page.tsx).
"use client";

import { useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowDownAZ, faChevronDown, faMagnifyingGlass, faXmark } from "@fortawesome/free-solid-svg-icons";
import type { NocState, SocietyMeta } from "@/lib/constants/societies/types";
import { SocietyCard } from "./SocietyCard";
import { NOC_ACCENT } from "./SocietyUI";

const STATUS: { id: "all" | "approved" | "pending"; label: string; short: string; match: (s: NocState) => boolean }[] = [
  { id: "all", label: "All", short: "All", match: () => true },
  { id: "approved", label: "Approved", short: "Approved", match: (s) => s === "approved" || s === "government" },
  { id: "pending", label: "Pending or unclear", short: "Pending", match: (s) => s === "partial" || s === "unconfirmed" },
];

const SORTS = [
  { id: "az", label: "Name, A to Z" },
  { id: "za", label: "Name, Z to A" },
  { id: "approved", label: "Approved first" },
] as const;
type SortId = (typeof SORTS)[number]["id"];

/** NOC rangon ka matlab (cards par patti aur chip isi rang ki) */
const LEGEND: { state: NocState; label: string }[] = [
  { state: "approved", label: "Approved by authority" },
  { state: "government", label: "Government project" },
  { state: "partial", label: "Partly approved" },
  { state: "unconfirmed", label: "Not confirmed yet" },
];
const NOC_RANK: Record<NocState, number> = { approved: 0, government: 1, partial: 2, unconfirmed: 3 };

export function SocietyDirectory({ list, showCity }: { list: SocietyMeta[]; showCity: boolean }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<(typeof STATUS)[number]["id"]>("all");
  const [sort, setSort] = useState<SortId>("az");

  const needle = q.trim().toLowerCase();
  const searched = useMemo(
    () => list.filter((s) => !needle || `${s.name} ${s.sizes} ${s.authority} ${s.cityLabel}`.toLowerCase().includes(needle)),
    [list, needle]
  );
  /** Har filter ke saath ginti (search ke baad) */
  const counts = useMemo(() => Object.fromEntries(STATUS.map((st) => [st.id, searched.filter((s) => st.match(s.nocState)).length])), [searched]);

  const shown = useMemo(() => {
    const st = STATUS.find((s) => s.id === status)!;
    const out = searched.filter((s) => st.match(s.nocState));
    const byName = (a: SocietyMeta, b: SocietyMeta) => a.name.localeCompare(b.name, "en", { sensitivity: "base" });
    if (sort === "za") return [...out].sort((a, b) => byName(b, a));
    if (sort === "approved") return [...out].sort((a, b) => NOC_RANK[a.nocState] - NOC_RANK[b.nocState] || byName(a, b));
    return [...out].sort(byName);
  }, [searched, status, sort]);

  return (
    <>
      {/* Cards halke se neeche se upar aate hain (motion band ho to nahi) */}
      <style>{`
        @keyframes socIn { from { opacity: 0; transform: translateY(14px) scale(.985); } to { opacity: 1; transform: none; } }
        .soc-in { animation: socIn .55s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .soc-in { animation: none; } }
      `}</style>
      {/* Toolbar: header par chadha hua safed card */}
      <div className="relative z-10 -mt-12 rounded-[22px] bg-white p-3 shadow-[0_30px_60px_-30px_rgba(15,19,17,0.35)] ring-1 ring-night/[0.06] sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative block min-w-0 flex-1">
            <span className="sr-only">Search societies</span>
            <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, plot size or authority"
              className="h-12 w-full rounded-xl bg-[#f7f5f1] pl-11 pr-10 text-[15px] text-night outline-none ring-1 ring-transparent transition-[box-shadow,background-color] placeholder:text-night/45 hover:bg-[#f2efe9] focus:bg-white focus:ring-2 focus:ring-brand-500"
            />
            {q && (
              <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-night/50 hover:bg-stone">
                <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
              </button>
            )}
          </label>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Approval filter: ek joda hua segmented control, har option ke saath ginti */}
            <div role="radiogroup" aria-label="Approval status" className="flex rounded-xl bg-[#f7f5f1] p-1">
              {STATUS.map((st) => {
                const on = status === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setStatus(st.id)}
                    className={`inline-flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-[13.5px] font-semibold transition-[background-color,color,box-shadow] duration-200 sm:flex-none sm:px-3.5 ${
                      on ? "bg-brand-500 text-white shadow-[0_8px_18px_-8px_rgba(255,106,0,0.85)]" : "text-night/65 hover:bg-white hover:text-brand-700"
                    }`}
                  >
                    <span className="sm:hidden">{st.short}</span>
                    <span className="hidden sm:inline">{st.label}</span>
                    <span className={`rounded-full px-1.5 text-[11.5px] tabular-nums ${on ? "bg-white/25 text-white" : "bg-night/[0.06] text-night/55"}`}>{counts[st.id]}</span>
                  </button>
                );
              })}
            </div>

            {/* Sort */}
            <label className="relative block">
              <span className="sr-only">Sort societies</span>
              <FontAwesomeIcon icon={faArrowDownAZ} className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-night/45" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortId)}
                className="h-12 w-full cursor-pointer appearance-none rounded-xl bg-[#f7f5f1] pl-10 pr-9 text-[14px] font-semibold text-night outline-none transition-colors hover:bg-[#f2efe9] focus:ring-2 focus:ring-brand-500 sm:w-[180px]"
              >
                {SORTS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
              <FontAwesomeIcon icon={faChevronDown} className="pointer-events-none absolute right-3.5 top-1/2 h-3 w-3 -translate-y-1/2 text-night/45" />
            </label>
          </div>
        </div>
      </div>

      {/* Ginti + NOC rangon ka matlab */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[14px] text-night/65" aria-live="polite">
          Showing <span className="font-semibold text-night">{shown.length}</span> of {list.length} societies
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[12.5px] text-night/60" aria-label="What the colours mean">
          {LEGEND.map((l) => (
            <li key={l.state} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: NOC_ACCENT[l.state] }} />
              {l.label}
            </li>
          ))}
        </ul>
      </div>

      {shown.length === 0 ? (
        <div className="mt-4 rounded-[22px] border border-dashed border-night/20 bg-white px-6 py-14 text-center">
          <p className="font-semibold text-night">No society matches that search.</p>
          <p className="mt-1 text-sm text-night/60">Try another name, or clear the filters.</p>
          <button
            type="button"
            onClick={() => {
              setQ("");
              setStatus("all");
              setSort("az");
            }}
            className="mt-5 h-10 rounded-full bg-brand-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {shown.map((s, i) => (
            <div key={s.slug} className="soc-in h-full" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
              <SocietyCard society={s} showCity={showCity} priority={i < 4} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}