// FILE PATH: features/auth/components/enrolment/CategoryPicker.tsx   (REPLACE)
// Sign up ka pehla qadam: "Who are you registering as?"
//
// Design:
// - Do columns: baayen "Individual" (dealer, sub-dealer, sales agent, consultant / advisor,
//   referral agent, investor, property owner + "Not sure?" help), daayen "Business / Company"
//   (agency, marketing / advertising / management companies, builder, developer, authorised dealer).
//   Dono me 8 rows, is liye dono columns barabar lambe, koi khaali jagah nahi. Mobile par upar neeche.
// - Har option ek saaf row: mota border, kaala icon, bold naam, ek line me matlab, daayen teer.
//   Investor / Owner par "Short form" ka hara tag.
// - Upar search: "dealer", "owner", "builder" likho to sirf wahi rows.
// - Click ka logic wahi: Form A/B/C/D categories -> onPick (lamba form),
//   Investor / Property Owner (Form E) bhi onPick -> naya 3 step form, wahi "Change category" button.
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faArrowRight,
  faBriefcase,
  faBuilding,
  faBullhorn,
  faBullseye,
  faChartLine,
  faCircleCheck,
  faCity,
  faComments,
  faFileSignature,
  faHeadset,
  faHelmetSafety,
  faHouseUser,
  faKey,
  faMagnifyingGlass,
  faPeopleArrows,
  faRectangleAd,
  faSackDollar,
  faShareNodes,
  faUser,
  faUserTie,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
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

/** Har category ka icon, ek line ka matlab aur search ke extra lafz */
const INFO: Record<string, { icon: IconDefinition; desc: string; words?: string }> = {
  "Property Dealer / Agent": { icon: faUserTie, desc: "You buy, sell and rent property for clients.", words: "estate agent broker dealer" },
  "Sub-Dealer": { icon: faPeopleArrows, desc: "You work under another property dealer.", words: "sub dealer" },
  "Sales Agent": { icon: faChartLine, desc: "You sell for a dealer, agency or project.", words: "sales salesman" },
  "Property Consultant / Advisor": { icon: faComments, desc: "You guide clients on what and where to buy.", words: "consultant advisor adviser" },
  "Referral Agent": { icon: faShareNodes, desc: "You send clients to dealers for a commission.", words: "referral refer commission" },
  Investor: { icon: faSackDollar, desc: "You buy property to invest.", words: "investor buyer buy invest purchase" },
  "Property Owner / Direct Owner": { icon: faHouseUser, desc: "You sell or rent out your own property.", words: "owner seller sell rent landlord house plot" },
  "Real Estate Agency": { icon: faBuilding, desc: "A registered agency with a team of agents.", words: "agency office" },
  "Property Marketing Company": { icon: faBullhorn, desc: "You market property and housing projects.", words: "marketing" },
  "Real Estate Marketing Company": { icon: faBullseye, desc: "You run real estate marketing and sales.", words: "marketing sales digital" },
  "Real Estate Advertisements Firm": { icon: faRectangleAd, desc: "You design and run property ads.", words: "ads advertising advertisement media" },
  "Property Management Company": { icon: faKey, desc: "You manage rentals and buildings for owners.", words: "management manager rental tenant maintenance" },
  "Builder / Construction Company": { icon: faHelmetSafety, desc: "You build houses and buildings.", words: "builder contractor construction" },
  "Property Developer / Housing Society": { icon: faCity, desc: "You develop a housing society or project.", words: "developer society housing scheme project" },
  "Authorized Project Dealer": { icon: faFileSignature, desc: "A developer has authorised you to sell its project.", words: "authorised authorized dealer project file" },
};

interface Option {
  label: string;
  icon: IconDefinition;
  desc: string;
  words: string;
  /** Chhota form (Investor / Owner) */
  quick?: boolean;
  onClick: () => void;
}

export default function CategoryPicker({
  selected,
  onPick,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onSimple,
}: {
  /** Pehle se bhara hua form ho to us ki category par nishan */
  selected?: string;
  /** Category chuni: form khulta hai */
  onPick: (c: PickedCategory) => void;
  /** Purana prop (ab Investor / Owner bhi Form E se khulte hain), RegisterForm na toote is liye rakha */
  onSimple?: (role: PublicRole) => void;
}) {
  const [q, setQ] = useState("");

  const groups = useMemo(() => {
    const opt = (form: RegFormId, label: string, role: PublicRole): Option => {
      const i = INFO[label];
      return { label, icon: i?.icon ?? faUserTie, desc: i?.desc ?? "", words: i?.words ?? "", onClick: () => onPick({ form, label, role }) };
    };
    const of = (id: RegFormId) => REG_FORMS.find((f) => f.id === id)?.categories.map((c) => opt(id, c.label, c.role)) ?? [];
    return [
      {
        id: "individual",
        icon: faUser,
        title: "Individual",
        text: "You work on your own, invest, or own property.",
        // Form E (Investor / Owner) bhi ab naye form me: 3 steps, "Short form" tag
        options: [...of("A"), ...of("E").map((o) => ({ ...o, quick: true }))],
      },
      {
        id: "business",
        icon: faBriefcase,
        title: "Business / Company",
        text: "Agencies, marketing firms, builders and developers.",
        options: [...of("B"), ...of("C"), ...of("D")],
      },
    ];
  }, [onPick]);

  const term = q.trim().toLowerCase();
  // Search me dono columns rehte hain (layout na hile), sirf rows chhupti hain
  const shown = term ? groups.map((g) => ({ ...g, options: g.options.filter((o) => `${o.label} ${o.desc} ${o.words}`.toLowerCase().includes(term)) })) : groups;

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <SeasonMark className="h-10 w-10 shrink-0 sm:h-11 sm:w-11" />
          <div className="min-w-0">
            <p className="truncate text-[15px] font-extrabold leading-tight text-ink sm:text-base">Season Marketing Services</p>
            <p className="truncate text-[13px] text-neutral-700">Real Estate Marketing Company</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-[13px] font-bold text-emerald-800 ring-1 ring-emerald-200">
          <FontAwesomeIcon icon={faCircleCheck} className="h-3.5 w-3.5" />
          Registration is free
        </span>
      </div>

      {/* Title + 2 steps */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-[1.75rem] font-extrabold leading-tight tracking-tight text-ink sm:text-[2.25rem]">Who are you registering as?</h1>
          <p className="mt-1.5 text-[15.5px] text-neutral-800 sm:text-base">Tap the card that describes you best. You can change it later.</p>
        </div>
        <ol className="flex items-center gap-2 text-[13.5px] font-semibold" aria-label="Registration steps">
          <li className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-1.5 text-white">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-500 text-[12px]">1</span>
            Choose
          </li>
          <li aria-hidden="true" className="h-px w-5 bg-neutral-400" />
          <li className="inline-flex items-center gap-2 rounded-full border-2 border-neutral-300 px-3.5 py-1 text-neutral-700">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-neutral-200 text-[12px] text-ink">2</span>
            Fill the form
          </li>
        </ol>
      </div>

      {/* Search */}
      <div className="relative mt-5">
        <label htmlFor="cat-search" className="sr-only">
          Search your category
        </label>
        <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
        <input
          id="cat-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search, e.g. dealer or owner"
          autoComplete="off"
          className="h-13 w-full rounded-xl border-2 border-neutral-300 bg-white py-3 pl-11 pr-12 text-[16px] font-medium text-ink outline-none transition-colors placeholder:font-normal placeholder:text-neutral-500 hover:border-neutral-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/20 [&::-webkit-search-cancel-button]:hidden"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ("")}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 hover:text-ink"
          >
            <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Do columns: baayen Individual, daayen Business (dono me 8 rows, barabar lambai) */}
      <div className="mt-6 grid gap-5 lg:grid-cols-2 lg:gap-6">
        {shown.map((g) => (
          <section key={g.id} aria-labelledby={`grp-${g.id}`} className="flex flex-col overflow-hidden rounded-2xl border-2 border-neutral-200 bg-[#f6f5f2]">
            <header className="relative flex items-center overflow-hidden bg-night px-5 py-5 text-white sm:px-6 lg:min-h-[112px]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-60"
                style={{
                  backgroundImage: "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />
              <div className="relative flex w-full items-center gap-4">
                <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-white shadow-[0_8px_24px_-8px_rgba(255,106,0,0.8)]">
                  <FontAwesomeIcon icon={g.icon} className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 id={`grp-${g.id}`} className="text-[21px] font-extrabold leading-tight sm:text-[23px]">
                    {g.title}
                  </h2>
                  <p className="mt-0.5 text-[14px] leading-snug text-white/75">{g.text}</p>
                </div>
                <span className="hidden shrink-0 rounded-full bg-white/10 px-3 py-1 text-[12.5px] font-bold text-white ring-1 ring-white/20 sm:inline-block">
                  {g.options.length} options
                </span>
              </div>
            </header>

            <ul className="flex flex-1 flex-col gap-2.5 p-3 sm:p-4">
              {g.options.map((o) => (
                <li key={o.label}>
                  <OptionRow option={o} on={selected === o.label} />
                </li>
              ))}
              {!term && g.id === "individual" && (
                <li>
                  <HelpRow />
                </li>
              )}
              {term && !g.options.length && <li className="rounded-xl border-2 border-dashed border-neutral-300 px-4 py-6 text-center text-[14.5px] text-neutral-600">No match in this group</li>}
            </ul>
          </section>
        ))}
      </div>

      {term && shown.every((g) => !g.options.length) && (
        <div className="mt-4 rounded-2xl border-2 border-dashed border-neutral-300 px-5 py-6 text-center">
          <p className="text-[16px] font-bold text-ink">No match for &ldquo;{q.trim()}&rdquo;</p>
          <p className="mt-1 text-[14.5px] text-neutral-700">
            Try another word, or call us on{" "}
            <a href={`tel:${HELP_PHONE.replace(/-/g, "")}`} className="font-bold text-brand-700 underline underline-offset-4">
              {HELP_PHONE}
            </a>{" "}
            and we will help you choose.
          </p>
          <button type="button" onClick={() => setQ("")} className="mt-4 inline-flex h-11 items-center rounded-xl bg-ink px-5 text-[14.5px] font-bold text-white hover:bg-black">
            Show all options
          </button>
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 flex flex-col gap-2 border-t border-neutral-200 pt-4 text-[14px] sm:flex-row sm:items-center sm:justify-between">
        <p className="text-neutral-800">
          Questions? Email{" "}
          <a href={`mailto:${HELP_EMAIL}`} className="break-all font-semibold text-ink underline decoration-neutral-400 underline-offset-4 hover:decoration-brand-500">
            {HELP_EMAIL}
          </a>
        </p>
        <p className="text-neutral-800">
          Already have an account?{" "}
          <Link href="/sign-in" className="font-bold text-brand-700 underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

/* ---------------- Rows ---------------- */

function OptionRow({ option: o, on }: { option: Option; on: boolean }) {
  return (
    <button
      type="button"
      onClick={o.onClick}
      className={`group flex w-full items-center gap-3.5 rounded-xl border-2 bg-white px-3.5 py-3 text-left outline-none transition-[border-color,box-shadow,transform] duration-200 focus-visible:ring-4 focus-visible:ring-brand-500/40 sm:px-4 ${
        on ? "border-brand-500 bg-brand-50" : "border-neutral-200 hover:-translate-y-px hover:border-brand-500 hover:shadow-[0_10px_24px_-14px_rgba(255,106,0,0.6)]"
      }`}
    >
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-200 ${
          on ? "bg-brand-500 text-white" : "bg-ink text-white group-hover:bg-brand-500"
        }`}
      >
        <FontAwesomeIcon icon={o.icon} className="h-[18px] w-[18px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[16px] font-extrabold leading-snug text-ink">{o.label}</span>
          {o.quick && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11.5px] font-bold text-emerald-800 ring-1 ring-emerald-200">Short form</span>}
          {on && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11.5px] font-bold text-brand-700 ring-1 ring-brand-200">
              <FontAwesomeIcon icon={faCircleCheck} className="h-2.5 w-2.5" /> Saved
            </span>
          )}
        </span>
        <span className="mt-0.5 block text-[13.5px] leading-snug text-neutral-700">{o.desc}</span>
      </span>
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-200 ${
          on ? "border-brand-500 bg-brand-500 text-white" : "border-neutral-300 text-ink group-hover:border-brand-500 group-hover:bg-brand-500 group-hover:text-white"
        }`}
        aria-hidden="true"
      >
        <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
      </span>
    </button>
  );
}

function HelpRow() {
  return (
    <a
      href={`tel:${HELP_PHONE.replace(/-/g, "")}`}
      className="group flex w-full items-center gap-3.5 rounded-xl border-2 border-dashed border-neutral-400 bg-transparent px-3.5 py-3 outline-none transition-colors hover:border-brand-500 hover:bg-white focus-visible:ring-4 focus-visible:ring-brand-500/40 sm:px-4"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-ink ring-2 ring-neutral-300">
        <FontAwesomeIcon icon={faHeadset} className="h-[18px] w-[18px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-extrabold leading-snug text-ink">Not sure which one?</span>
        <span className="mt-0.5 block text-[13.5px] leading-snug text-neutral-700">Call or WhatsApp {HELP_PHONE}, we will choose with you.</span>
      </span>
      <span className="shrink-0 rounded-full bg-ink px-3.5 py-2 text-[13px] font-bold text-white transition-colors group-hover:bg-brand-500">Call now</span>
    </a>
  );
}