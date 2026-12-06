// FILE PATH: features/societies/components/SocietyUI.tsx   (FINAL)
//
// Society pages ke chhote reusable blocks: Section, DataTable, FactTable, Callout, NocChip, WhatsAppIcon.
// Professional spacing: na zyada white space, na bhadda. Sab tight aur clean.

import type { ReactNode } from "react";
import type { Fact, NocState } from "@/lib/constants/societies/types";

/* ---------- Units: M / K ko poora likho (Marla / Kanal) ---------- */

/** "5, 8, 10 M, 1 K" -> "5, 8, 10 Marla, 1 Kanal" */
export function expandUnits(text: string): string {
  return text
    .replace(/(\d(?:\.\d+)?)\s*M\b(?![-\w])/g, "$1 Marla")
    .replace(/(\d(?:\.\d+)?)\s*K\b(?![-\w])/g, "$1 Kanal");
}

/* ---------- Section: clean, tight, professional ---------- */

export function Section({
  id,
  index,
  eyebrow,
  title,
  subtitle,
  children,
}: {
  id: string;
  index: number;
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-24 py-7 sm:py-9 ${index % 2 ? "bg-neutral-50" : "bg-white"}`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="border-l-4 border-brand-500 pl-3 sm:pl-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">
            {index}. {eyebrow}
          </p>
          <h2 className="mt-1 text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
            {title}
          </h2>
        </div>
        {subtitle && (
          <p className="mt-2 max-w-3xl text-[15px] font-medium leading-relaxed text-neutral-700">
            {subtitle}
          </p>
        )}
        <div className="mt-4 sm:mt-5">{children}</div>
      </div>
    </section>
  );
}

/* ---------- Tables (HTML text, image nahi) ---------- */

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
    <div className="min-w-0">
      {caption && (
        <h4 className="mb-2 text-[15px] font-extrabold text-ink">{caption}</h4>
      )}
      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white shadow-sm">
        <table
          className="w-full border-collapse text-left text-[13px]"
          style={{
            minWidth: `${Math.min(900, Math.max(300, columns.length * 110))}px`,
          }}
        >
          <thead>
            <tr className="bg-ink text-white">
              {columns.map((c, i) => (
                <th
                  key={`${c}-${i}`}
                  scope="col"
                  className={`px-3 py-2 text-xs font-bold ${
                    i === 0 ? "sticky left-0 z-10 bg-ink" : ""
                  }`}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className={`border-t border-neutral-200 ${
                  i % 2 ? "bg-neutral-50" : "bg-white"
                }`}
              >
                {row.map((cell, j) => (
                  <td
                    key={j}
                    className={`px-3 py-2 align-top ${
                      j === 0
                        ? `sticky left-0 z-10 font-semibold text-ink ${
                            i % 2 ? "bg-neutral-50" : "bg-white"
                          }`
                        : "text-neutral-800"
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {columns.length > 3 && (
        <p className="mt-1 text-xs font-medium text-neutral-500 sm:hidden">
          Swipe sideways to see all columns
        </p>
      )}
      {note && (
        <p className="mt-2 text-[12px] font-medium leading-relaxed text-neutral-600">
          {note}
        </p>
      )}
    </div>
  );
}

/** Label / value table (legal, developer, charges) */
export function FactTable({ rows }: { rows: Fact[] }) {
  return (
    <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
      <dl className="divide-y divide-neutral-200">
        {rows.map((r, i) => (
          <div
            key={`${r.label}-${i}`}
            className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 px-3.5 py-2 text-[13px] sm:gap-4"
          >
            <dt className="font-semibold text-neutral-600">{r.label}</dt>
            <dd className="break-words font-bold text-ink">{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ---------- Callout ---------- */

export function Callout({
  tone = "warn",
  children,
}: {
  tone?: "warn" | "info";
  children: ReactNode;
}) {
  return (
    <div
      className={`rounded-lg px-3.5 py-2.5 text-[13px] font-semibold leading-relaxed ${
        tone === "warn"
          ? "bg-brand-50 text-brand-700 ring-1 ring-brand-200"
          : "bg-neutral-100 text-neutral-800 ring-1 ring-neutral-200"
      }`}
    >
      {children}
    </div>
  );
}

/* ---------- Card shell ---------- */

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-lg border border-neutral-200 bg-white p-4 shadow-sm sm:p-5 ${className}`}
    >
      {children}
    </div>
  );
}

/* ---------- NOC chip ---------- */

const DOT: Record<NocState, string> = {
  approved: "bg-emerald-400",
  government: "bg-sky-400",
  partial: "bg-amber-400",
  unconfirmed: "bg-amber-400",
};
const DARK: Record<NocState, string> = {
  approved: "bg-emerald-500/15 text-emerald-300 ring-emerald-400/30",
  government: "bg-sky-500/15 text-sky-300 ring-sky-400/30",
  partial: "bg-amber-500/15 text-amber-300 ring-amber-400/30",
  unconfirmed: "bg-amber-500/15 text-amber-300 ring-amber-400/30",
};
const LIGHT: Record<NocState, string> = {
  approved: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  government: "bg-sky-50 text-sky-800 ring-sky-200",
  partial: "bg-amber-50 text-amber-800 ring-amber-200",
  unconfirmed: "bg-amber-50 text-amber-800 ring-amber-200",
};

export function NocChip({
  state,
  label,
  light = false,
}: {
  state: NocState;
  label: string;
  light?: boolean;
}) {
  return (
    <span
      className={`inline-flex max-w-full items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-bold ring-1 sm:text-xs ${
        light ? LIGHT[state] : DARK[state]
      }`}
    >
      <span className={`h-2 w-2 shrink-0 rounded-full ${DOT[state]}`} />
      <span className="min-w-0 break-words">{label}</span>
    </span>
  );
}

/* ---------- WhatsApp logo (inline SVG, extra package nahi chahiye) ---------- */

export function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}