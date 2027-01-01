// FILE PATH: features/societies/components/SocietyDirectory.tsx   (REPLACE)
// Societies ki list: upar ek panel (naam likho, NOC chuno), neeche cards (SocietyCard). Pehle 12, phir "Show more".
// Sab browser me, foran. City filter URL me (page.tsx).
"use client";

import { useMemo, useState, type ReactNode } from "react";
import type { NocState, SocietyMeta } from "@/lib/constants/societies/types";
import { btnMain, btnSoft, chipGlass, chipRow, fieldBox, panel, PhotoTop, textLink, wrap } from "@/components/ui/PageKit";
import { SocietyCard } from "./SocietyCard";

const STATUS: { id: "all" | "approved" | "pending"; label: string; match: (s: NocState) => boolean }[] = [
  { id: "all", label: "All", match: () => true },
  { id: "approved", label: "Approved", match: (s) => s === "approved" || s === "government" },
  { id: "pending", label: "Partly or not confirmed", match: (s) => s === "partial" || s === "unconfirmed" },
];

const SORTS = [
  { id: "az", label: "Name, A to Z" },
  { id: "za", label: "Name, Z to A" },
  { id: "approved", label: "Approved first" },
] as const;
type SortId = (typeof SORTS)[number]["id"];

const NOC_RANK: Record<NocState, number> = { approved: 0, government: 1, partial: 2, unconfirmed: 3 };

export function SocietyDirectory({ list, showCity, title, cities }: { list: SocietyMeta[]; showCity: boolean; title: string; cities: ReactNode }) {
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

  const [more, setMore] = useState(false);
  const FIRST = 12;
  const list12 = more ? shown : shown.slice(0, FIRST);
  const reset = () => {
    setQ("");
    setStatus("all");
    setSort("az");
  };

  return (
    <>
      {/* Header: tasveer par naam, sheher aur filters (sheesha) */}
      <PhotoTop image="/images/societies/b-17-multi-gardens-islamabad.webp" position="50% 60%" title={title} text="See plot prices, payment plans and approval (NOC) for each society.">
        {cities}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:flex lg:items-end lg:gap-8">
          <label className="block lg:w-[340px]">
            <span className="block text-[15px] font-bold">Society name</span>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="For example, Park View"
              className="mt-2 block h-11 w-full rounded-xl bg-white/15 px-4 text-[16px] font-semibold text-white outline-none ring-1 ring-inset ring-white/35 backdrop-blur-md placeholder:text-white/85 focus:ring-2 focus:ring-brand-500"
            />
          </label>
          <div className="min-w-0">
            <p className="text-[15px] font-bold">Approval (NOC)</p>
            <div role="radiogroup" aria-label="Approval status" className={`mt-2 ${chipRow}`}>
              {STATUS.map((st) => (
                <button key={st.id} type="button" role="radio" aria-checked={status === st.id} onClick={() => setStatus(st.id)} className={chipGlass(status === st.id)}>
                  {st.label} ({counts[st.id]})
                </button>
              ))}
            </div>
          </div>
        </div>
      </PhotoTop>

      <div className={`${wrap} pt-8 lg:pt-12`}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="text-[16px] font-bold" aria-live="polite">
          {shown.length} {shown.length === 1 ? "society" : "societies"}
          {(needle || status !== "all") && (
            <button type="button" onClick={reset} className={`ml-3 text-[15px] ${textLink}`}>
              Show all
            </button>
          )}
        </p>
        <label>
          <span className="sr-only">Sort societies</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortId)} className={`${fieldBox} !h-11 cursor-pointer !px-3 !text-[15px] font-bold`}>
            {SORTS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {shown.length === 0 ? (
        <div className={`${panel} px-5 py-12 text-center`}>
          <p className="text-[20px] font-bold">No society matches that name</p>
          <p className="mt-1.5 text-[16px] text-neutral-700">Try another name, or show all societies.</p>
          <button type="button" onClick={reset} className={`mt-5 ${btnMain}`}>
            Show all societies
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {list12.map((s, i) => (
              <SocietyCard key={s.slug} society={s} showCity={showCity} priority={i < 3} />
            ))}
          </div>
          {shown.length > list12.length && (
            <div className="mt-7 text-center">
              <button type="button" onClick={() => setMore(true)} className={`${btnSoft} max-sm:w-full`}>
                Show {shown.length - list12.length} more societies
              </button>
            </div>
          )}
        </>
      )}
      </div>
    </>
  );
}