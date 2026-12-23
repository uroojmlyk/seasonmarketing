// FILE PATH: features/societies/components/SocietyUI.tsx   (REPLACE)
//
// Society pages ke chhote reusable blocks, naye sire se:
// - PlotMapArt (har card pe ek jaisi hari grid wali "illustration") hata di, woh hi sab se zyada
//   templated/nakli lag rahi thi. Ab cards data-forward hain: upar NOC-rang wali patli patti, phir
//   saaf type hierarchy, koi fake tasveer nahi.
// - NOC rang institutional kar diye (seal/stamp jaisa muted green/blue/ochre), pehle wale bohat chamkeele
//   emerald/sky/amber the, SaaS jaisa lagta tha.
// - BlueprintGrid: ek halka graph-paper pattern (sirf CSS), hero fact-sheet ke peeche, "master plan"
//   subject se judta hai bina kisi nakli illustration ke.
// - DataTable: mobile par ab daayen ek "fade" dikhta hai jab table scroll ho sakta hai (pehle text
//   seedha kinare pe kat jata tha, tota hua lagta tha).

import type { ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faBuilding,
  faChevronDown,
  faCircleCheck,
  faCircleQuestion,
  faClipboardCheck,
  faHandshake,
  faHelmetSafety,
  faLocationDot,
  faMap,
  faReceipt,
  faTree,
} from "@fortawesome/free-solid-svg-icons";
import type { Fact, NocState } from "@/lib/constants/societies/types";

/* ---------- Units: M / K ko poora likho (Marla / Kanal) ---------- */

/** "5, 8, 10 M, 1 K" -> "5, 8, 10 Marla, 1 Kanal" */
export function expandUnits(text: string): string {
  return text
    .replace(/(\d(?:\.\d+)?)\s*M\b(?![-\w])/g, "$1 Marla")
    .replace(/(\d(?:\.\d+)?)\s*K\b(?![-\w])/g, "$1 Kanal");
}

/* ---------- Section: naam + ek line ka jawab, tap par poori detail ---------- */

const SECTION_ICON: Record<string, IconDefinition> = {
  legal: faCircleCheck,
  location: faLocationDot,
  masterplan: faMap,
  developer: faBuilding,
  progress: faHelmetSafety,
  facilities: faTree,
  costs: faReceipt,
  booking: faClipboardCheck,
  faq: faCircleQuestion,
  why: faHandshake,
};

/**
 * Pehle har section poora khula tha aur page bohat lamba ho jata tha. Ab har section ki ek line hai
 * (nishan, naam, chhota jawab), tap karo to poora khulta hai. #legal jaise links khud khol dete hain
 * (BlockHashOpener). Saara text HTML me rehta hai.
 */
export function Section({
  id,
  index,
  title,
  short,
  subtitle,
  open = false,
  children,
}: {
  id: string;
  index: number;
  /** Purana prop: ab dikhaya nahi jata, files na tootein is liye rakha */
  eyebrow?: string;
  title: string;
  /** Band halat me ek line ka jawab */
  short?: string;
  subtitle?: string;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      id={id}
      open={open}
      data-section={index}
      className="group/sec scroll-mt-44 overflow-hidden rounded-2xl bg-white ring-1 ring-night/10 transition-shadow duration-300 open:shadow-[0_20px_50px_-36px_rgba(15,19,17,0.5)] [&>summary::-webkit-details-marker]:hidden"
    >
      <summary className="flex cursor-pointer list-none items-center gap-4 px-4 py-4 transition-colors hover:bg-[#fff8f2] sm:px-6">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fff0e3] text-brand-600 transition-colors group-open/sec:bg-brand-500 group-open/sec:text-white">
          <FontAwesomeIcon icon={SECTION_ICON[id] ?? faCircleCheck} className="h-[18px] w-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          <span role="heading" aria-level={2} className="block text-[17px] font-semibold leading-snug text-night sm:text-[18px]">
            {title}
          </span>
          {short && <span className="mt-0.5 line-clamp-1 text-[14px] text-night/60">{short}</span>}
        </span>
        <FontAwesomeIcon icon={faChevronDown} className="h-3.5 w-3.5 shrink-0 text-night/45 transition-transform duration-300 group-open/sec:rotate-180" />
      </summary>
      <div className="border-t border-night/[0.08] px-4 pb-6 pt-5 sm:px-6 sm:pb-8">
        {subtitle && <p className="mb-5 max-w-3xl text-[15px] leading-relaxed text-night/65">{subtitle}</p>}
        {children}
      </div>
    </details>
  );
}

/* ---------- Tables (HTML text, image nahi) ---------- */

/** Paison / numbers wala cell? (daayen align) */
const isNumeric = (s: string) => /^[\s(PKR)Rs.,:\-\d]+(lakh|crore|Lakh|Crore)?[\s\d,.]*$/.test(s) && /\d/.test(s);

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
  // Column numeric hai agar zyada tar cells numbers hon
  const numCol = columns.map((_, j) => j > 0 && rows.length > 0 && rows.filter((r) => r[j] && isNumeric(r[j])).length >= Math.ceil(rows.length * 0.6));
  const wide = columns.length > 3;
  return (
    <div className="min-w-0">
      {caption && <h4 className="mb-2.5 text-[15px] font-semibold text-night">{caption}</h4>}
      <div className="relative">
        <div className="overflow-x-auto overscroll-x-contain rounded-2xl border border-night/10 bg-white [-webkit-overflow-scrolling:touch]">
          <table className="w-full border-collapse text-left text-[14px]" style={{ minWidth: `${Math.min(860, Math.max(280, columns.length * 112))}px` }}>
            <thead>
              <tr className="border-b-2 border-brand-500/70 bg-[#fff1e6]">
                {columns.map((c, i) => (
                  <th
                    key={`${c}-${i}`}
                    scope="col"
                    className={`whitespace-nowrap px-4 py-3 text-[12.5px] font-semibold text-night/70 ${numCol[i] ? "text-right" : ""}`}
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-t border-night/[0.07] first:border-t-0 odd:bg-white even:bg-marble/50 transition-colors hover:bg-brand-50">
                  {row.map((cell, j) => (
                    <td key={j} className={`px-4 py-3 align-top ${j === 0 ? "font-semibold text-night" : "text-night/80"} ${numCol[j] ? "text-right tabular-nums" : ""}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Mobile: daayen ek halka fade, taake pata chale aur columns hain (text seedha kat'ta hua na lage) */}
        {wide && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-10 rounded-r-2xl bg-gradient-to-l from-white to-transparent sm:hidden" />
        )}
      </div>
      {wide && <p className="mt-1.5 text-xs text-night/45 sm:hidden">Swipe sideways for more columns</p>}
      {note && <p className="mt-2.5 text-[13px] leading-relaxed text-night/60">{note}</p>}
    </div>
  );
}

/** Label / value list (legal, developer, charges) */
export function FactTable({ rows }: { rows: Fact[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-night/10 bg-white">
      <dl className="divide-y divide-night/[0.07]">
        {rows.map((r, i) => (
          <div key={`${r.label}-${i}`} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-4 py-3 text-[14px] sm:px-5">
            <dt className="text-night/60">{r.label}</dt>
            <dd className="break-words font-semibold text-night">{r.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Spec-sheet jaisi seedhi list (hero fact panel ke liye): ek column, saaf rhythm */
export function FactList({ rows, dark = false }: { rows: Fact[]; dark?: boolean }) {
  return (
    <dl className={`divide-y ${dark ? "divide-white/10" : "divide-night/[0.08]"}`}>
      {rows.map((r, i) => (
        <div
          key={`${r.label}-${i}`}
          className={`-mx-2 flex items-baseline justify-between gap-4 rounded-lg px-2 py-3 transition-colors duration-200 ${dark ? "hover:bg-white/5" : "hover:bg-brand-50"}`}
        >
          <dt className={`shrink-0 text-[12.5px] ${dark ? "text-white/55" : "text-night/55"}`}>{r.label}</dt>
          <dd className={`min-w-0 break-words text-right text-[14px] font-semibold ${dark ? "text-white" : "text-night"}`}>{expandUnits(r.value)}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- Callout ---------- */

export function Callout({ tone = "warn", children }: { tone?: "warn" | "info"; children: ReactNode }) {
  return (
    <div
      className={`rounded-xl border-l-[3px] px-4 py-3 text-[14px] leading-relaxed ${
        tone === "warn" ? "border-[#b7791f] bg-[#b7791f]/[0.08] text-[#6b4a14]" : "border-night/30 bg-stone/60 text-night/80"
      }`}
    >
      {children}
    </div>
  );
}

/* ---------- Card shell ---------- */

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-2xl border border-night/10 bg-white p-5 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-[0_22px_44px_-28px_rgba(255,106,0,0.55)] sm:p-6 ${className}`}
    >
      {children}
    </div>
  );
}

/* ---------- NOC: institutional seal rang (chamkeela SaaS-chip nahi) ---------- */

export const NOC_ACCENT: Record<NocState, string> = {
  approved: "#1f7a4d",
  government: "#2f6690",
  partial: "#b7791f",
  unconfirmed: "#8a7350",
};

const DOT: Record<NocState, string> = {
  approved: "bg-[#1f7a4d]",
  government: "bg-[#2f6690]",
  partial: "bg-[#b7791f]",
  unconfirmed: "bg-[#8a7350]",
};
const DARK: Record<NocState, string> = {
  approved: "bg-[#1f7a4d]/20 text-[#7fd9ab] ring-[#1f7a4d]/40",
  government: "bg-[#2f6690]/20 text-[#9bc8e8] ring-[#2f6690]/40",
  partial: "bg-[#b7791f]/20 text-[#f0c179] ring-[#b7791f]/40",
  unconfirmed: "bg-[#8a7350]/20 text-[#d9c6a8] ring-[#8a7350]/40",
};
const LIGHT: Record<NocState, string> = {
  approved: "bg-[#1f7a4d]/[0.08] text-[#145234] ring-[#1f7a4d]/25",
  government: "bg-[#2f6690]/[0.08] text-[#1d425c] ring-[#2f6690]/25",
  partial: "bg-[#b7791f]/[0.08] text-[#6b4a14] ring-[#b7791f]/25",
  unconfirmed: "bg-[#8a7350]/[0.08] text-[#564830] ring-[#8a7350]/25",
};

export function NocChip({ state, label, light = false }: { state: NocState; label: string; light?: boolean }) {
  return (
    <span className={`inline-flex max-w-full items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-semibold ring-1 ${light ? LIGHT[state] : DARK[state]}`}>
      <span className={`h-2 w-2 shrink-0 rounded-full ${DOT[state]}`} />
      <span className="min-w-0 break-words">{label}</span>
    </span>
  );
}

/* ---------- WhatsApp logo (inline SVG, extra package nahi chahiye) ---------- */

export function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

/* ---------- Blueprint grid: halka graph-paper texture (CSS hi hai, koi tasveer nahi) ---------- */

/**
 * "Master plan" subject se juda ek bohat halka technical-drawing pattern, taake fact panel khaali
 * na lage, bina kisi per-society fake illustration ke (wahi pehle templated lagta tha).
 */
export function BlueprintGrid({ className = "", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const line = tone === "dark" ? "rgba(255,255,255,0.06)" : "rgba(15,19,17,0.05)";
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundImage: `linear-gradient(to right, ${line} 1px, transparent 1px), linear-gradient(to bottom, ${line} 1px, transparent 1px)`,
        backgroundSize: "26px 26px",
      }}
    />
  );
}