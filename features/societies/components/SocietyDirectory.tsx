// FILE PATH: features/societies/components/SocietyDirectory.tsx   (REPLACE)
// Societies ki qeemat-list: upar talash, approval filter (ginti ke saath) aur tarteeb, neeche har society ek chauri qatar me:
// tasveer, naam, plot sizes, shuru ki qeemat, NOC. Sab aamne saamne, taake muqabla asaan ho.
// Sab browser me, foran. City filter URL me (page.tsx).
"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { NocState, SocietyMeta } from "@/lib/constants/societies/types";
import { coverOf } from "@/lib/constants/societies/covers";
import { NOC_ACCENT, expandUnits } from "./SocietyUI";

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
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="block min-w-0 flex-1">
          <span className="sr-only">Search societies</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, plot size or authority"
            className="h-14 w-full rounded-xl bg-neutral-100 px-5 text-[17px] font-semibold text-ink outline-none transition-colors placeholder:font-medium placeholder:text-neutral-600 hover:bg-neutral-200 focus:bg-white focus:ring-2 focus:ring-brand-500"
          />
        </label>
        <div role="radiogroup" aria-label="Approval status" className="flex h-14 rounded-xl bg-neutral-100 p-1.5">
          {STATUS.map((st) => {
            const on = status === st.id;
            return (
              <button
                key={st.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setStatus(st.id)}
                className={`flex-1 whitespace-nowrap rounded-lg px-3 text-[15px] font-bold transition-colors duration-200 sm:px-5 sm:text-[16px] lg:flex-none ${on ? "bg-ink text-white" : "text-neutral-800 hover:text-brand-700"}`}
              >
                <span className="sm:hidden">{st.short}</span>
                <span className="hidden sm:inline">{st.label}</span> {counts[st.id]}
              </button>
            );
          })}
        </div>
        <label className="block">
          <span className="sr-only">Sort societies</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortId)} className="h-14 w-full cursor-pointer rounded-xl bg-neutral-100 px-4 text-[16px] font-bold text-ink outline-none transition-colors hover:bg-neutral-200 focus:ring-2 focus:ring-brand-500 lg:w-auto">
            {SORTS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-10 flex flex-col gap-3 border-b-2 border-ink pb-4 text-[15px] text-neutral-800 lg:mt-16 lg:flex-row lg:items-center lg:justify-between lg:text-[16px]">
        <p aria-live="polite">
          <span className="font-bold text-ink">{shown.length}</span> of {list.length} societies
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-1.5" aria-label="What the colours mean">
          {LEGEND.map((l) => (
            <li key={l.state} className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ background: NOC_ACCENT[l.state] }} />
              {l.label}
            </li>
          ))}
        </ul>
      </div>

      {shown.length === 0 ? (
        <div className="py-20">
          <p className="font-wide text-[2rem] leading-tight text-ink">No society matches that search</p>
          <p className="mt-2 text-[17px] text-neutral-800">Try another name, or clear the filters.</p>
          <button
            type="button"
            onClick={() => {
              setQ("");
              setStatus("all");
              setSort("az");
            }}
            className="mt-7 h-13 rounded-xl bg-ink px-7 text-[16px] font-bold text-white transition-colors hover:bg-brand-500"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <ul>
          {shown.map((s, i) => (
            <SocietyRow key={s.slug} society={s} showCity={showCity} priority={i < 4} />
          ))}
        </ul>
      )}
    </>
  );
}

/** Lamba NOC label (number ke saath) chhota: "LDA approved · LDA/DMP-I/1683" -> "LDA approved" */
const shortNoc = (label: string) => label.split("\u00b7")[0].split("(")[0].trim();

function SocietyRow({ society, showCity, priority }: { society: SocietyMeta; showCity: boolean; priority: boolean }) {
  const cover = coverOf(society.slug);
  return (
    <li className="border-b border-neutral-300">
      <Link
        href={`/societies/${society.slug}`}
        className="group grid grid-cols-[112px_minmax(0,1fr)] gap-x-4 py-5 outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-x-8 lg:grid-cols-[232px_minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-x-10 lg:py-5"
      >
        <span className="relative row-span-3 block aspect-square overflow-hidden rounded-xl bg-neutral-200 sm:aspect-[16/11] lg:row-span-1">
          {cover && (
            <Image
              src={cover.card}
              alt={cover.photo ? `${society.name}: ${cover.label}` : `${cover.label}, not ${society.name} itself`}
              fill
              sizes="232px"
              priority={priority}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
            />
          )}
          {cover && !cover.photo && <span className="absolute bottom-0 left-0 bg-black/65 px-2 py-0.5 text-[12px] text-white">{cover.label}</span>}
        </span>
        <span className="block min-w-0">
          <span className="block break-words font-wide text-[1.375rem] leading-[1.08] text-ink transition-colors group-hover:text-brand-700 sm:text-[1.75rem] lg:text-[2.25rem]">{society.name}</span>
          <span className="mt-1.5 block text-[15px] leading-snug text-neutral-700 lg:mt-2.5 lg:text-[16px]">
            {showCity && `${society.cityLabel}. `}
            {expandUnits(society.sizes)}
          </span>
        </span>
        <span className="mt-3 block lg:mt-0">
          <span className="block text-[14px] text-neutral-700 lg:text-[15px]">{expandUnits(society.startsFrom.label)}</span>
          <span className="block font-wide text-[1.25rem] leading-tight tabular-nums text-ink lg:mt-1 lg:text-[1.625rem]">{society.startsFrom.value}</span>
        </span>
        <span className="mt-2 flex items-start gap-2.5 text-[15px] font-semibold leading-snug text-ink lg:mt-0 lg:text-[16px]">
          <span aria-hidden="true" className="mt-[5px] h-3 w-3 shrink-0 rounded-full" style={{ background: NOC_ACCENT[society.nocState] }} />
          {shortNoc(society.nocLabel)}
        </span>
      </Link>
    </li>
  );
}