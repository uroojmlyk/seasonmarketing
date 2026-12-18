// FILE PATH: features/auth/components/enrolment/EnrolExperience.tsx   (REPLACE)
// Section 5: Professional Experience (enrollment form aur dashboard dono yahi use karte hain).
// Design: upar teen tabs (Buy / Selling, Rent, Construction), har tab par us ka total.
// Neeche PDF jaisi saaf table: "Type" aur "Number". Har line me seedha number likho ya − / + dabao.
// Khali chhoro to 0 samjha jata hai.
"use client";

import { useState } from "react";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCartShopping, faKey, faMinus, faPersonDigging, faPlus } from "@fortawesome/free-solid-svg-icons";
import { EXPERIENCE_GROUPS, type ExperienceKey } from "@/lib/constants/enrolment-options";
import { experienceTotal } from "./mapping";
import type { ExperienceDraft } from "./types";

const ICONS: Record<ExperienceKey, IconDefinition> = { buySell: faCartShopping, rent: faKey, construction: faPersonDigging };

function Row({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  const n = parseInt(value, 10) || 0;
  const bump = (by: number) => {
    const next = Math.max(0, Math.min(100000, n + by));
    onChange(next ? String(next) : "");
  };
  return (
    <div className={`flex items-center gap-3 border-b border-neutral-200 px-3 py-2 transition-colors duration-300 sm:px-4 ${n > 0 ? "bg-brand-50/60" : "bg-white hover:bg-neutral-50"}`}>
      <label htmlFor={id} className="min-w-0 flex-1 text-[13.5px] font-medium leading-snug text-ink sm:text-[14px]">
        {label}
      </label>
      <div className="flex shrink-0 items-stretch">
        <button
          type="button"
          aria-label={`Less ${label}`}
          onClick={() => bump(-1)}
          disabled={n === 0}
          className="flex h-9 w-8 items-center justify-center border border-r-0 sm:w-9 border-[#8f8f8f] bg-white text-ink transition-colors duration-300 hover:border-brand-500 hover:bg-brand-500 hover:text-white disabled:border-neutral-300 disabled:text-neutral-400 disabled:hover:bg-white"
        >
          <FontAwesomeIcon icon={faMinus} className="h-2.5 w-2.5" />
        </button>
        <input
          id={id}
          inputMode="numeric"
          placeholder="0"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 6))}
          className="h-9 w-12 border border-[#8f8f8f] bg-white text-center text-[15px] font-bold text-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:font-medium placeholder:text-neutral-500 hover:border-brand-500 focus:border-brand-500 focus:shadow-[0_0_0_3px_rgba(255,106,0,0.16)] sm:w-16"
        />
        <button
          type="button"
          aria-label={`More ${label}`}
          onClick={() => bump(1)}
          className="flex h-9 w-8 items-center justify-center border border-l-0 sm:w-9 border-ink bg-ink text-white transition-colors duration-300 hover:border-brand-500 hover:bg-brand-500"
        >
          <FontAwesomeIcon icon={faPlus} className="h-2.5 w-2.5" />
        </button>
      </div>
    </div>
  );
}

export default function EnrolExperience({ value, onChange, idPrefix = "exp" }: { value: ExperienceDraft; onChange: (v: ExperienceDraft) => void; idPrefix?: string }) {
  const [tab, setTab] = useState<ExperienceKey>("buySell");
  const group = EXPERIENCE_GROUPS.find((g) => g.key === tab) ?? EXPERIENCE_GROUPS[0];
  const total = experienceTotal(value, group.key);
  const unit = group.key === "construction" ? "projects" : "deals";
  // Do kalam (desktop): list ko beech se aadha karo taake dono taraf barabar lines hon
  const half = Math.ceil(group.types.length / 2);
  const cols = [group.types.slice(0, half), group.types.slice(half)];

  const setCount = (t: string, v: string) => {
    const row = { ...(value[group.key] ?? {}) };
    if (v && v !== "0") row[t] = v;
    else delete row[t];
    onChange({ ...value, [group.key]: row });
  };

  return (
    <div>
      {/* Tabs */}
      <div role="tablist" aria-label="Experience type" className="grid grid-cols-3 border border-[#8f8f8f] bg-white">
        {EXPERIENCE_GROUPS.map((g, i) => {
          const on = g.key === tab;
          const count = experienceTotal(value, g.key);
          return (
            <button
              key={g.key}
              type="button"
              role="tab"
              id={`${idPrefix}-tab-${g.key}`}
              aria-selected={on}
              aria-controls={`${idPrefix}-panel`}
              onClick={() => setTab(g.key)}
              className={`relative flex min-w-0 flex-col items-center justify-center gap-1 px-1.5 py-2.5 text-center text-[13px] font-bold leading-tight transition-colors duration-300 sm:flex-row sm:gap-2 sm:px-2 sm:py-3 sm:text-[14.5px] ${i > 0 ? "border-l border-[#8f8f8f]" : ""} ${
                on ? "bg-ink text-white" : "text-ink hover:bg-neutral-100"
              }`}
            >
              <FontAwesomeIcon icon={ICONS[g.key]} className={`hidden h-3.5 w-3.5 sm:block ${on ? "text-brand-400" : "text-neutral-600"}`} />
              <span className="min-w-0">{g.label}</span>
              {count > 0 && (
                <span className={`inline-flex h-5 min-w-5 shrink-0 items-center justify-center px-1.5 text-[11.5px] font-bold ${on ? "bg-brand-500 text-white" : "bg-ink text-white"}`}>{count}</span>
              )}
              {on && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-brand-500" />}
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div id={`${idPrefix}-panel`} role="tabpanel" aria-labelledby={`${idPrefix}-tab-${group.key}`} className="border border-t-0 border-[#8f8f8f] bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-neutral-300 bg-neutral-100 px-3 py-2 sm:px-4">
          <p className="text-[13px] font-semibold text-ink">
            {group.label}: <span className="text-brand-700">{total ? `${total} ${total === 1 ? unit.slice(0, -1) : unit}` : `no ${unit} added yet`}</span>
          </p>
          <p className="hidden text-[12.5px] text-neutral-700 sm:block">Type a number or use − and +</p>
        </div>
        <div className="md:grid md:grid-cols-2 md:divide-x md:divide-neutral-300">
          {cols.map((list, c) => (
            <div key={c} className={c === 0 ? "md:[&>*:last-child]:border-b-0" : "[&>*:last-child]:border-b-0"}>
              <div className={`flex items-center justify-between bg-white px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-neutral-700 sm:px-4 ${c === 1 ? "hidden md:flex" : "flex"} border-b border-neutral-300`}>
                <span>Type</span>
                <span className="w-[112px] text-center sm:w-[136px]">Number</span>
              </div>
              {list.map((t) => (
                <Row key={t} id={`${idPrefix}-${group.key}-${group.types.indexOf(t as never)}`} label={t} value={value[group.key]?.[t] ?? ""} onChange={(v) => setCount(t, v)} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}