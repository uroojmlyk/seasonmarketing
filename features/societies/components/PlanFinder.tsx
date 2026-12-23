// FILE PATH: features/societies/components/PlanFinder.tsx   (NEW)
//
// Society page ka sab se pehla hissa: payment plan foran, neeche scroll kiye baghair.
//   1. Block chuno (baen taraf list, mobile par patti)
//   2. Plot size chuno (chips)
//   3. Bari raqmein saamne: total price, down payment, installments (lakh / crore me bhi)
// Us ke neeche isi block ki poori tables. Har block ka data HTML me maujood rehta hai (Google ke liye),
// sirf chuna hua dikhta hai. #block-<id> link se wohi block khulta hai.
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import type { Block, PlanTable } from "@/lib/constants/societies/types";
import { whatsappLink } from "@/lib/constants/season";
import { DataTable, WhatsAppIcon, expandUnits } from "./SocietyUI";

const PRICE_COL = /total|price|cost of plot|plot value|amount/i;
const MONEY = /^\s*(PKR\s*)?\d[\d,]{4,}\*?\s*$/;

/** Table me asli raqmein hain? (sirf naap wali table nahi) */
const isPlan = (t: PlanTable) => t.columns.some((c, i) => i > 0 && PRICE_COL.test(c)) && t.rows.some((r) => r.slice(1).some((c) => /\d,\d{3},\d{3}/.test(c)));

/** 1,335,000 -> "13.35 lakh", 12,500,000 -> "1.25 crore" */
function inWords(v: string): string | null {
  if (!MONEY.test(v)) return null;
  const n = Number(v.replace(/[^\d]/g, ""));
  if (n >= 10_000_000) return `${+(n / 10_000_000).toFixed(2)} crore`;
  if (n >= 100_000) return `${+(n / 100_000).toFixed(2)} lakh`;
  return null;
}

/** Chip ka naam: "5 Marla (25x50)" -> "5 Marla", Block wali table me "Block C" */
function chipLabel(t: PlanTable, row: string[], i: number) {
  const col = t.columns[0];
  const v = expandUnits(row[0]).replace(/\s*\([^)]*\)\s*$/, "");
  const same = t.rows.filter((r) => expandUnits(r[0]).replace(/\s*\([^)]*\)\s*$/, "") === v).length;
  const label = same > 1 ? expandUnits(row[0]) : v;
  if (/^block$/i.test(col) && !/^block/i.test(label)) return `Block ${label}`;
  return label || `Option ${i + 1}`;
}

function Receipt({ table }: { table: PlanTable }) {
  const [pick, setPick] = useState(0);
  const row = table.rows[pick] ?? table.rows[0];
  const pairs = table.columns.slice(1).map((c, i) => ({ label: c, value: row[i + 1] })).filter((p) => p.value && p.value !== "-");
  const main = Math.max(0, pairs.findIndex((p) => PRICE_COL.test(p.label) && /\d,\d{3}/.test(p.value)));
  const big = pairs[main];
  const rest = pairs.filter((_, i) => i !== main);
  const cols = rest.length % 3 === 0 || rest.length === 5 ? "sm:grid-cols-3" : rest.length === 1 ? "sm:grid-cols-1" : rest.length === 2 ? "" : "sm:grid-cols-2 lg:grid-cols-4";
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={table.columns[0]}>
        {table.rows.map((r, i) => (
          <button
            key={`${r[0]}-${i}`}
            type="button"
            role="radio"
            aria-checked={i === pick}
            onClick={() => setPick(i)}
            className={`h-11 rounded-xl px-4 text-[15px] font-semibold transition-colors duration-200 ${
              i === pick ? "bg-brand-500 text-white" : "bg-[#f6f4f0] text-night/80 hover:bg-brand-50 hover:text-brand-700"
            }`}
          >
            {chipLabel(table, r, i)}
          </button>
        ))}
      </div>
      <dl className={`mt-4 grid grid-cols-2 overflow-hidden rounded-2xl border border-night/10 ${cols}`}>
        {big && (
          <div className="col-span-full bg-[#fff3e8] px-5 py-4">
            <dt className="text-[13.5px] font-medium text-night/65">{big.label.replace(/\s*\(PKR\)/i, "")}</dt>
            <dd className="mt-0.5 flex flex-wrap items-baseline gap-x-3">
              <span className="font-wide text-[1.9rem] font-semibold leading-tight tabular-nums text-brand-700 sm:text-[2.3rem]">{/\d/.test(big.value) && !/PKR/i.test(big.value) ? `PKR ${big.value}` : big.value}</span>
              {inWords(big.value) && <span className="text-[16px] font-semibold text-night/70">{inWords(big.value)}</span>}
            </dd>
          </div>
        )}
        {rest.map((p) => (
          <div key={p.label} className="-mb-px -mr-px border-b border-r border-night/10 px-5 py-3.5">
            <dt className="text-[12.5px] leading-snug text-night/60">{p.label.replace(/\s*\(PKR\)/i, "")}</dt>
            <dd className="mt-0.5 break-words text-[17px] font-semibold leading-snug tabular-nums text-night">{expandUnits(p.value)}</dd>
            {inWords(p.value) && <dd className="text-[12.5px] font-medium text-night/55">{inWords(p.value)}</dd>}
          </div>
        ))}
      </dl>
    </div>
  );
}

function Panel({ block, society, hidden }: { block: Block; society: string; hidden: boolean }) {
  const tables = block.tables ?? [];
  const plans = tables.filter(isPlan);
  const others = tables.filter((t) => !isPlan(t));
  // Pehle qist wala plan dikhao; ek se zyada plan hon (cash, installments, commercial) to upar chunne ke buttons
  const byInstallment = plans.findIndex((t) => t.columns.some((c) => /down|booking|instal|monthly/i.test(c)));
  const [plan, setPlan] = useState(Math.max(0, byInstallment));
  const first: PlanTable | undefined = plans[plan];
  const ask = whatsappLink(`Hi Season Marketing, please share the latest plan for ${block.name} (${society}).`);
  return (
    <div id={`panel-${block.id}`} role="tabpanel" aria-labelledby={`tab-${block.id}`} hidden={hidden} className="p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h3 className="break-words font-wide text-[1.35rem] font-semibold leading-tight text-night">{block.name}</h3>
          <p className="mt-1 text-[14px] text-night/60">
            {expandUnits(block.sizes)}
            {block.payment && !["-", "Not published", "On request"].includes(block.payment) ? `. ${expandUnits(block.payment)}` : ""}
          </p>
        </div>
        <a href={ask} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#1fa855] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#178a45]">
          <WhatsAppIcon className="h-4 w-4" />
          Ask about this block
        </a>
      </div>

      <div className="mt-5">
        {first ? (
          <>
            {plans.length > 1 ? (
              <div className="mb-4 flex flex-wrap gap-x-5 gap-y-1 border-b border-night/10">
                {plans.map((t, i) => (
                  <button
                    key={`${t.title}-${i}`}
                    type="button"
                    aria-pressed={i === plan}
                    onClick={() => setPlan(i)}
                    className={`-mb-px border-b-2 pb-2.5 pt-1 text-left text-[14px] font-semibold transition-colors ${
                      i === plan ? "border-brand-500 text-brand-700" : "border-transparent text-night/60 hover:text-night"
                    }`}
                  >
                    {t.title}
                  </button>
                ))}
              </div>
            ) : (
              <p className="mb-2.5 text-[14px] font-semibold text-night/75">{first.title}</p>
            )}
            <Receipt key={plan} table={first} />
            {first.note && <p className="mt-2.5 text-[13px] leading-relaxed text-night/60">{first.note}</p>}
          </>
        ) : (
          <div className="rounded-2xl bg-[#fff3e8] px-5 py-4">
            <p className="text-[13.5px] font-medium text-night/65">Starts from</p>
            <p className="font-wide text-[1.7rem] font-semibold leading-tight text-brand-700">{block.startsFrom && block.startsFrom !== "-" ? expandUnits(block.startsFrom) : "Ask for price"}</p>
          </div>
        )}
        {block.askNote && <p className="mt-3 rounded-xl bg-[#b7791f]/[0.09] px-4 py-3 text-[14px] leading-relaxed text-[#6b4a14]">{block.askNote}</p>}
      </div>

      {block.intro && <p className="mt-5 max-w-3xl text-[14.5px] leading-relaxed text-night/75">{block.intro}</p>}
      {block.notes?.map((n) => (
        <p key={n} className="mt-2 max-w-3xl text-[14px] leading-relaxed text-night/65">
          {n}
        </p>
      ))}

      {(plans.length > 0 || others.length > 0) && (
        <details className="group mt-5 border-t border-night/10 pt-1 [&_summary::-webkit-details-marker]:hidden" open={!first}>
          <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-[15px] font-semibold text-night hover:text-brand-700">
            All tables for {block.name}
            <FontAwesomeIcon icon={faChevronDown} className="h-3 w-3 text-night/50 transition-transform duration-300 group-open:rotate-180" />
          </summary>
          <div className="space-y-6 pb-2 pt-2">
            {[...plans, ...others].map((t, i) => (
              <DataTable key={`${t.title}-${i}`} caption={t.title} columns={t.columns} rows={t.rows} note={t.note} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

export function PlanFinder({ societyName, blocks, updated }: { societyName: string; blocks: Block[]; updated: string }) {
  // Pehle woh block jis ka plan maujood hai (khali "ask" wala block pehle na khule)
  const initial = useMemo(() => (blocks.find((b) => b.tables?.some(isPlan)) ?? blocks[0]).id, [blocks]);
  const [active, setActive] = useState(initial);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);

  // #block-<id> link (purane links bhi)
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1)).replace(/^block-/, "");
      if (!window.location.hash.startsWith("#block-") || !blocks.some((b) => b.id === id)) return;
      setActive(id);
      root.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [blocks]);

  const choose = (id: string) => {
    setActive(id);
    const el = list.current?.querySelector<HTMLElement>(`#tab-${CSS.escape(id)}`);
    if (el && list.current) list.current.scrollTo({ left: el.offsetLeft - 16, behavior: "smooth" });
  };

  const groups = blocks.reduce<{ group: string; items: Block[] }[]>((out, b) => {
    const g = out.find((x) => x.group === b.group);
    if (g) g.items.push(b);
    else out.push({ group: b.group, items: [b] });
    return out;
  }, []);
  const many = blocks.length > 1;

  return (
    <div ref={root} className="scroll-mt-28 overflow-hidden rounded-[22px] bg-white shadow-[0_24px_60px_-32px_rgba(15,19,17,0.45)] ring-1 ring-night/10">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-night/10 px-4 py-4 sm:px-6">
        <h2 className="font-wide text-[1.25rem] font-semibold text-night sm:text-[1.45rem]">Prices and payment plan</h2>
        <p className="text-[13px] text-night/60">
          All prices in PKR. Checked {updated}.
        </p>
      </div>
      <div className={many ? "lg:grid lg:grid-cols-[290px_minmax(0,1fr)]" : ""}>
        {many && (
          <div className="relative border-b border-night/10 bg-[#faf8f5] lg:border-b-0 lg:border-r">
            <div
              ref={list}
              role="tablist"
              aria-label="Choose a block"
              className="relative flex gap-2 overflow-x-auto p-3 [scrollbar-width:none] lg:absolute lg:inset-0 lg:block lg:space-y-1 lg:overflow-y-auto lg:[scrollbar-width:thin]"
            >
              {groups.map((g) => (
                <div key={g.group} className="contents lg:block" role="presentation">
                  {groups.length > 1 && <p className="hidden px-3 pb-1 pt-3 text-[12.5px] font-semibold text-night/50 first:pt-1 lg:block">{g.group}</p>}
                  {g.items.map((b) => {
                    const on = b.id === active;
                    return (
                      <button
                        key={b.id}
                        id={`tab-${b.id}`}
                        type="button"
                        role="tab"
                        aria-selected={on}
                        aria-controls={`panel-${b.id}`}
                        onClick={() => choose(b.id)}
                        className={`w-[172px] shrink-0 rounded-xl px-3 py-2.5 text-left transition-colors duration-200 lg:w-full ${
                          on ? "bg-white shadow-[0_1px_3px_rgba(15,19,17,0.12)] ring-2 ring-brand-500" : "bg-white/70 ring-1 ring-night/10 hover:bg-white hover:ring-brand-400 lg:bg-transparent lg:ring-transparent"
                        }`}
                      >
                        <span className={`line-clamp-2 text-[14.5px] font-semibold leading-snug ${on ? "text-brand-700" : "text-night"}`}>{b.name}</span>
                        <span className="mt-0.5 block truncate text-[12.5px] tabular-nums text-night/60">{expandUnits(b.startsFrom)}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="min-w-0 lg:min-h-[560px]">
          {blocks.map((b) => (
            <Panel key={b.id} block={b} society={societyName} hidden={b.id !== active} />
          ))}
        </div>
      </div>
    </div>
  );
}