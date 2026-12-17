// FILE PATH: features/auth/components/enrolment/CategoryPicker.tsx   (NEW)
// Sign up ka pehla qadam: 12 categories EK hi screen par (scroll ke baghair).
// Individuals pehle (Buyer, Property / Direct Owner, Agent, Consultant, Online Individual),
// phir Companies and businesses. Upar "3 simple steps" taake user ghabraye nahi.
"use client";

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCheck, faClock } from "@fortawesome/free-solid-svg-icons";
import { ROLE_ICONS } from "@/features/auth/components/RoleSelector";
import type { PublicRole } from "@/features/auth/types/auth.types";
import { ROLE_META } from "@/lib/auth/role-config";
import { BUSINESS_ENROL_ROLES, INDIVIDUAL_ENROL_ROLES } from "@/lib/constants/enrolment-options";

export const ENROL_STEPS = ["Personal information", "Business experience", "Interests"];

function Tile({ id, active, onPick }: { id: PublicRole; active: boolean; onPick: () => void }) {
  const meta = ROLE_META[id];
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onPick}
      title={meta.examples}
      className={`group relative flex h-full min-h-[52px] items-center gap-2 rounded-xl border px-2 py-1.5 text-left transition-all duration-200 sm:min-h-[64px] sm:gap-3 sm:px-3 ${
        active
          ? "border-brand-500 bg-brand-50 shadow-[0_0_0_3px_rgba(255,106,0,0.15)]"
          : "border-neutral-200 bg-white hover:-translate-y-0.5 hover:border-neutral-400 hover:shadow-[0_8px_20px_-12px_rgba(0,0,0,0.25)]"
      }`}
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors sm:h-10 sm:w-10 ${
          active ? "bg-brand-500 text-white" : "bg-neutral-100 text-ink group-hover:bg-ink group-hover:text-brand-400"
        }`}
      >
        <FontAwesomeIcon icon={ROLE_ICONS[id]} className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12.5px] font-bold leading-tight text-ink sm:text-sm">{meta.label}</span>
        <span className="mt-0.5 hidden truncate text-xs text-neutral-600 lg:block">{meta.examples}</span>
      </span>
      {active && (
        <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand-500 text-white sm:static sm:h-5 sm:w-5">
          <FontAwesomeIcon icon={faCheck} className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
        </span>
      )}
    </button>
  );
}

export default function CategoryPicker({ value, onChange, onContinue }: { value?: PublicRole; onChange: (r: PublicRole) => void; onContinue: () => void }) {
  const meta = value ? ROLE_META[value] : null;
  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-3">
        <div>
          <h1 className="font-display text-[1.375rem] font-extrabold leading-tight tracking-tight text-ink sm:text-[1.85rem]">Who are you joining as?</h1>
          <p className="mt-1 hidden text-sm text-neutral-600 sm:block">Choose one. The form then asks only what fits you.</p>
        </div>
        {/* 3 steps: pehle se pata ho kitna kaam hai */}
        <ol className="flex items-center gap-1.5 text-[12px] font-semibold text-neutral-700 sm:text-[13px]" aria-label="Sign up steps">
          {ENROL_STEPS.map((s, i) => (
            <li key={s} className="flex items-center gap-1.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] text-white">{i + 1}</span>
              <span className="whitespace-nowrap">{s.replace(" information", " info").replace(" experience", "")}</span>
              {i < ENROL_STEPS.length - 1 && <span className="mx-0.5 h-px w-3 bg-neutral-300 sm:w-5" />}
            </li>
          ))}
          <li className="ml-1 hidden items-center gap-1 text-neutral-500 sm:flex">
            <FontAwesomeIcon icon={faClock} className="h-3 w-3" /> 4 min
          </li>
        </ol>
      </div>

      <div role="radiogroup" aria-label="Account type" className="mt-3 grid gap-3 sm:mt-4 sm:gap-4 lg:mt-5 lg:grid-cols-[0.8fr_1.2fr] lg:gap-5">
        <div>
          <p className="mb-1.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-brand-600 sm:mb-2 sm:text-xs">
            For individuals <span className="h-px flex-1 bg-brand-200" />
          </p>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-2.5">
            {INDIVIDUAL_ENROL_ROLES.map((id) => (
              <Tile key={id} id={id} active={value === id} onPick={() => onChange(id)} />
            ))}
          </div>
        </div>
        <div>
          <p className="mb-1.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-600 sm:mb-2 sm:text-xs">
            Companies and businesses <span className="h-px flex-1 bg-neutral-200" />
          </p>
          <div className="grid grid-cols-2 gap-2 lg:gap-2.5">
            {BUSINESS_ENROL_ROLES.map((id) => (
              <Tile key={id} id={id} active={value === id} onPick={() => onChange(id)} />
            ))}
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 -mx-4 mt-3 flex flex-col gap-3 rounded-b-3xl border-t border-neutral-100 bg-white px-4 pb-1 pt-3 sm:static sm:mx-0 sm:mt-4 sm:flex-row sm:items-center sm:justify-between sm:px-0 sm:pb-0 sm:pt-4 lg:mt-5">
        <p className="hidden min-h-[20px] text-[13px] text-neutral-600 sm:block">
          {meta ? (
            <>
              <span className="font-semibold text-ink">{meta.label}:</span> {meta.examples}
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link href="/sign-in" className="font-semibold text-brand-700 hover:underline">
                Sign in
              </Link>
            </>
          )}
        </p>
        <button
          type="button"
          disabled={!value}
          onClick={onContinue}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-500 px-7 text-[15px] font-bold text-white shadow-lg shadow-brand-500/25 transition-all hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:shadow-none"
        >
          Continue
          <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}