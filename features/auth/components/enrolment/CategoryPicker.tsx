// FILE PATH: features/auth/components/enrolment/CategoryPicker.tsx   (REPLACE)
// Sign up ka pehla qadam: "Choose Your Registration Form".
// 4 forms (A, B, C, D) aur un ki categories. Category par click = usi naam se form khulta hai
// (jaise Form A me "Sub-Dealer" chuna to "Sub-Dealer Registration").
// Neeche: kharidne / apni property bechne walon ke liye chhota rasta (purana form, kuch toota nahi).
"use client";

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCheck } from "@fortawesome/free-solid-svg-icons";
import type { PublicRole } from "@/features/auth/types/auth.types";
import { HELP_EMAIL, HELP_PHONE, REG_FORMS, type RegFormId } from "@/lib/constants/registration-forms";
import { SeasonMark } from "./IndividualEnrolment";

/** Purana export (kahin aur use ho to na toote) */
export const ENROL_STEPS = ["Personal information", "Business experience", "Interests"];

export interface PickedCategory {
  form: RegFormId;
  label: string;
  role: PublicRole;
}

export default function CategoryPicker({
  selected,
  onPick,
  onSimple,
}: {
  /** Pehle se bhara hua form ho to us ki category par nishan */
  selected?: string;
  /** Category chuni: form khulta hai */
  onPick: (c: PickedCategory) => void;
  /** Investor / Buyer ya Property Owner (apni property) */
  onSimple: (role: PublicRole) => void;
}) {
  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <SeasonMark className="h-10 w-10 shrink-0 sm:h-11 sm:w-11" />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-extrabold leading-tight text-ink sm:text-base">Season Marketing Services</p>
            <p className="truncate text-[12.5px] text-neutral-700 sm:text-[13px]">Real Estate Marketing Company</p>
          </div>
        </div>
        <div className="text-[12.5px] leading-snug sm:text-right">
          <p className="font-bold uppercase tracking-[0.08em] text-brand-700">Free Registration</p>
          <p className="text-neutral-700">www.seasonmarketing.com.pk</p>
        </div>
      </div>

      <h1 className="mt-5 font-display text-[1.6rem] font-extrabold leading-tight tracking-tight text-ink sm:mt-6 sm:text-[2.1rem]">Choose Your Registration Form</h1>
      <p className="mt-1 text-[14px] text-neutral-800 sm:text-[15px]">Pick the form that matches how you work. Each form only asks what applies to you.</p>

      {/* 4 forms */}
      <div className="mt-5 grid gap-3 sm:mt-6 sm:gap-4 md:grid-cols-2">
        {REG_FORMS.map((f) => (
          <section key={f.id} aria-labelledby={`form-${f.id}`} className="flex flex-col border border-neutral-300 bg-white transition-colors duration-300 hover:border-neutral-500">
            <div className="flex items-start gap-3 border-b border-neutral-200 px-4 pb-3 pt-4 sm:px-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-ink font-display text-[18px] font-extrabold text-white">{f.id}</span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">Form {f.id}</p>
                <h2 id={`form-${f.id}`} className="text-[16.5px] font-extrabold leading-tight text-ink sm:text-[17.5px]">
                  {f.title}
                </h2>
                <p className="mt-0.5 text-[13px] text-neutral-700">{f.blurb}</p>
              </div>
            </div>
            <ul className="flex-1 divide-y divide-neutral-100 px-2 py-1.5">
              {f.categories.map((c) => {
                const on = selected === c.label;
                return (
                  <li key={c.label}>
                    <button
                      type="button"
                      onClick={() => onPick({ form: f.id, label: c.label, role: c.role })}
                      className={`group flex w-full items-center justify-between gap-3 px-2.5 py-2.5 text-left transition-colors duration-200 sm:px-3 ${
                        on ? "bg-brand-50" : "hover:bg-[#f6f5f2]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className={`flex h-4 w-4 shrink-0 items-center justify-center border ${on ? "border-brand-500 bg-brand-500" : "border-neutral-500 group-hover:border-ink"}`}>
                          {on && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5 text-white" />}
                        </span>
                        <span className="text-[14.5px] font-semibold text-ink">{c.label}</span>
                        {on && <span className="text-[11.5px] font-semibold text-brand-700">Your saved form</span>}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-bold text-neutral-500 transition-colors group-hover:text-brand-700">
                        Open form <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {/* Neeche: help + kharidne / apni property walon ka rasta */}
      <div className="mt-5 flex flex-col gap-3 border-t border-neutral-200 pt-4 text-[13.5px] sm:flex-row sm:items-center sm:justify-between">
        <p className="text-neutral-800">
          Not sure which form? Call or WhatsApp{" "}
          <a href={`tel:${HELP_PHONE.replace(/-/g, "")}`} className="font-semibold text-ink underline decoration-neutral-400 underline-offset-4 hover:decoration-brand-500">
            {HELP_PHONE}
          </a>{" "}
          ·{" "}
          <a href={`mailto:${HELP_EMAIL}`} className="font-semibold text-ink underline decoration-neutral-400 underline-offset-4 hover:decoration-brand-500">
            {HELP_EMAIL}
          </a>
        </p>
        <p className="text-neutral-700">
          Buying, or selling your own property?{" "}
          <button type="button" onClick={() => onSimple("buyer_tenant")} className="font-semibold text-ink underline decoration-neutral-400 underline-offset-4 hover:decoration-brand-500">
            Investor / Buyer
          </button>{" "}
          ·{" "}
          <button type="button" onClick={() => onSimple("owner")} className="font-semibold text-ink underline decoration-neutral-400 underline-offset-4 hover:decoration-brand-500">
            Property Owner
          </button>
        </p>
      </div>
      <p className="mt-3 text-[13px] text-neutral-700">
        Already have an account?{" "}
        <Link href="/sign-in" className="font-semibold text-brand-700 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}