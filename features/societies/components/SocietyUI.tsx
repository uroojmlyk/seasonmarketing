// FILE PATH: features/societies/components/SocietyUI.tsx   (NEW)
//
// Society pages ke chhote reusable blocks: Section, DataTable, FactTable, Callout, NocChip.

import type { ReactNode } from "react";
import type { Fact, NocState } from "@/lib/constants/societies/types";

/* ---------- Section ---------- */

export function Section({
  id,
  index,
  eyebrow,
  title,
  subtitle,
  tone = "white",
  children,
}: {
  id: string;
  index?: number;
  eyebrow: string;
  title: string;
  subtitle?: string;
  tone?: "white" | "muted";
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-40 py-14 sm:py-20 ${tone === "muted" ? "bg-neutral-100" : "bg-white"}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-brand-700">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
          {index ? `${index} · ` : ""}
          {eyebrow}
        </p>
        <h2 className="max-w-4xl text-3xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-4xl">
          {title}
        </h2>
        {subtitle && <p className="mt-3 max-w-3xl text-base text-neutral-600 sm:text-lg">{subtitle}</p>}
        <div className="mt-8 sm:mt-10">{children}</div>
      </div>
    </section>
  );
}

/* ---------- Tables (HTML text, images nahi: Google padh sakta hai) ---------- */

export function DataTable({
  columns,
  rows,
  caption,
  note,
}: {
  columns: string[];
  rows: string[][];
  caption?: string;
  note?: string;
}) {
  return (
    <div>
      {caption && <h4 className="mb-2 text-sm font-black text-ink">{caption}</h4>}
      <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
        <table className="w-full min-w-[480px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-ink text-white">
              {columns.map((c) => (
                <th key={c} scope="col" className="whitespace-nowrap px-4 py-3 text-xs font-bold uppercase tracking-wide">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className={i % 2 ? "bg-neutral-50" : "bg-white"}>
                {row.map((cell, j) => (
                  <td
                    key={j}
                    className={`px-4 py-3 align-top ${j === 0 ? "font-bold text-ink" : "text-neutral-700"}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && <p className="mt-2 text-xs leading-relaxed text-neutral-500">{note}</p>}
    </div>
  );
}

/** Label / value table (legal, developer, charges) */
export function FactTable({ rows }: { rows: Fact[] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
      <dl className="divide-y divide-neutral-100">
        {rows.map((r, i) => (
          <div key={`${r.label}-${i}`} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 px-4 py-3 text-sm">
            <dt className="font-semibold text-neutral-500">{r.label}</dt>
            <dd className="font-bold text-ink">{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ---------- Callout ---------- */

export function Callout({ tone = "warn", children }: { tone?: "warn" | "info"; children: ReactNode }) {
  return (
    <div
      className={`rounded-lg px-4 py-3 text-sm font-medium leading-relaxed ${
        tone === "warn" ? "bg-brand-50 text-brand-700" : "bg-neutral-100 text-neutral-700"
      }`}
    >
      {children}
    </div>
  );
}

/* ---------- NOC status chip ---------- */

const NOC_TONE: Record<NocState, { cls: string; dot: string }> = {
  approved: { cls: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/30", dot: "bg-emerald-400" },
  government: { cls: "bg-sky-500/15 text-sky-300 ring-sky-400/30", dot: "bg-sky-400" },
  partial: { cls: "bg-amber-500/15 text-amber-300 ring-amber-400/30", dot: "bg-amber-400" },
  unconfirmed: { cls: "bg-amber-500/15 text-amber-300 ring-amber-400/30", dot: "bg-amber-400" },
};

const NOC_TONE_LIGHT: Record<NocState, string> = {
  approved: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  government: "bg-sky-50 text-sky-800 ring-sky-200",
  partial: "bg-amber-50 text-amber-800 ring-amber-200",
  unconfirmed: "bg-amber-50 text-amber-800 ring-amber-200",
};

export function NocChip({ state, label, light = false }: { state: NocState; label: string; light?: boolean }) {
  const t = NOC_TONE[state];
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${
        light ? NOC_TONE_LIGHT[state] : t.cls
      }`}
    >
      <span className={`h-2 w-2 rounded-full ${t.dot}`} />
      {label}
    </span>
  );
}