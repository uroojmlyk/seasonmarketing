// FILE PATH: features/auth/components/enrolment/CategoryPicker.tsx   (REPLACE)
// Sign up ka pehla qadam: category chunna.
//
// Design (saaf, kam lamba):
// - Upar ek hi line: chhota title + search. Logo upar page ke header me pehle se hai, is liye yahan
//   dobara brand ka dabba nahi.
// - Do columns: baayen "Individual" (8), daayen "Business / Company" (8). Dono barabar.
// - Har option ek patli row (list ke andar lakeeron se alag): halka icon, naam, ek line ka matlab,
//   daayen chhota teer. Koi kaala dabba / gradient nahi.
// - Neeche ek line: "Not sure? Call ..." aur Sign in.
// - Click ka logic wahi: har category onPick -> apna form (Investor / Owner: Form E, chhota form).
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import {
  faBriefcase,
  faBuilding,
  faBullhorn,
  faBullseye,
  faChartLine,
  faChevronRight,
  faCircleCheck,
  faCity,
  faComments,
  faFileSignature,
  faHashtag,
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
import { HELP_PHONE, REG_FORMS, type RegFormId } from "@/lib/constants/registration-forms";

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
  "Social Media Marketing Agent": { icon: faHashtag, desc: "You market property on Facebook, Instagram and TikTok.", words: "social media smm facebook instagram tiktok youtube digital marketing" },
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

/** Har column ka apna halka rang: Individual narangi, Business gehra hara */
type Tone = "orange" | "green";
const TONE: Record<Tone, { head: string; chip: string; icon: string; iconHover: string; bar: string; hover: string; ring: string }> = {
  orange: {
    head: "bg-gradient-to-r from-[#fff1e6] to-white",
    chip: "bg-brand-500 text-white shadow-[0_6px_16px_-6px_rgba(255,106,0,0.7)]",
    icon: "bg-[#fff1e6] text-brand-600",
    iconHover: "group-hover:bg-brand-500 group-hover:text-white",
    bar: "bg-brand-500",
    hover: "hover:bg-[#fffaf5]",
    ring: "hover:border-brand-300",
  },
  green: {
    head: "bg-gradient-to-r from-[#e7f0ea] to-white",
    chip: "bg-[#1f5c3d] text-white shadow-[0_6px_16px_-6px_rgba(31,92,61,0.7)]",
    icon: "bg-[#e7f0ea] text-[#1f5c3d]",
    iconHover: "group-hover:bg-[#1f5c3d] group-hover:text-white",
    bar: "bg-[#1f5c3d]",
    hover: "hover:bg-[#f6faf7]",
    ring: "hover:border-[#9cc2ab]",
  },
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
    const of = (id: RegFormId): Option[] =>
      REG_FORMS.find((f) => f.id === id)?.categories.map((c) => {
        const i = INFO[c.label];
        return { label: c.label, icon: i?.icon ?? faUserTie, desc: i?.desc ?? "", words: i?.words ?? "", quick: id === "E", onClick: () => onPick({ form: id, label: c.label, role: c.role }) };
      }) ?? [];
    return [
      { id: "individual", icon: faUser, tone: "orange" as Tone, title: "Individual", text: "You work on your own, invest, or own property.", options: [...of("A"), ...of("E")] },
      { id: "business", icon: faBriefcase, tone: "green" as Tone, title: "Business / Company", text: "Agencies, marketing firms, builders and developers.", options: [...of("B"), ...of("C"), ...of("D")] },
    ];
  }, [onPick]);

  const term = q.trim().toLowerCase();
  // Search me dono columns rehte hain (layout na hile), sirf rows chhupti hain
  const shown = term ? groups.map((g) => ({ ...g, options: g.options.filter((o) => `${o.label} ${o.desc} ${o.words}`.toLowerCase().includes(term)) })) : groups;
  const none = term && shown.every((g) => !g.options.length);

  return (
    <div className="flex flex-col">
      {/* Halka andar aane wala animation (motion band ho to nahi) */}
      <style>{`
        @keyframes catIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .cat-in { animation: catIn .45s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .cat-in { animation: none; } }
      `}</style>
      {/* Title + search ek line me */}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[20px] font-bold leading-tight tracking-tight text-ink sm:text-[23px]">Choose your category</h1>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[12px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
              <FontAwesomeIcon icon={faCircleCheck} className="h-3 w-3" />
              Free
            </span>
          </div>
          <p className="mt-1 text-[14px] text-neutral-600">Pick the one that describes you best.</p>
        </div>
        <div className="relative w-full md:w-[320px]">
          <label htmlFor="cat-search" className="sr-only">
            Search your category
          </label>
          <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500" />
          <input
            id="cat-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search, e.g. dealer or owner"
            autoComplete="off"
            className="h-11 w-full rounded-lg border border-neutral-300 bg-white pl-10 pr-10 text-[15px] text-ink outline-none transition-colors placeholder:text-neutral-500 hover:border-neutral-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ("")}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-ink"
            >
              <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Do columns */}
      <div className="mt-5 grid gap-4 lg:grid-cols-2 lg:gap-5">
        {shown.map((g, gi) => (
          <section
            key={g.id}
            aria-labelledby={`grp-${g.id}`}
            className={`cat-in flex flex-col overflow-hidden rounded-xl border border-neutral-300 bg-white shadow-[0_1px_0_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] duration-300 hover:shadow-[0_18px_40px_-28px_rgba(0,0,0,0.45)] ${TONE[g.tone].ring}`}
            style={{ animationDelay: `${gi * 90}ms` }}
          >
            <header className={`flex items-center gap-3 border-b border-neutral-200 px-4 py-3 ${TONE[g.tone].head}`}>
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${TONE[g.tone].chip}`}>
                <FontAwesomeIcon icon={g.icon} className="h-3.5 w-3.5" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 id={`grp-${g.id}`} className="text-[16px] font-bold text-ink">
                  {g.title}
                </h2>
                <p className="text-[13px] text-neutral-600">{g.text}</p>
              </div>
              <span className="shrink-0 rounded-full bg-white/80 px-2.5 py-0.5 text-[12px] font-semibold text-neutral-600 ring-1 ring-neutral-200">{g.options.length} options</span>
            </header>
            <ul className="divide-y divide-neutral-200">
              {g.options.map((o, i) => (
                <li key={o.label} className="cat-in" style={{ animationDelay: `${gi * 90 + 120 + i * 35}ms` }}>
                  <OptionRow option={o} on={selected === o.label} tone={g.tone} />
                </li>
              ))}
              {term && !g.options.length && <li className="px-4 py-6 text-center text-[14px] text-neutral-500">No match in this group</li>}
            </ul>
          </section>
        ))}
      </div>

      {none && (
        <p className="mt-4 text-center text-[14px] text-neutral-700">
          No match for &ldquo;{q.trim()}&rdquo;.{" "}
          <button type="button" onClick={() => setQ("")} className="font-semibold text-ink underline underline-offset-4">
            Show all
          </button>
        </p>
      )}

      {/* Neeche: help + sign in */}
      <div className="mt-4 flex flex-col gap-1.5 text-[13.5px] text-neutral-700 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Not sure which one? Call or WhatsApp{" "}
          <a href={`tel:${HELP_PHONE.replace(/-/g, "")}`} className="font-semibold text-ink underline decoration-neutral-400 underline-offset-4 hover:decoration-brand-500">
            {HELP_PHONE}
          </a>
        </p>
        <p>
          Already have an account?{" "}
          <Link href="/sign-in" className="font-semibold text-brand-700 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

function OptionRow({ option: o, on, tone }: { option: Option; on: boolean; tone: Tone }) {
  const t = TONE[tone];
  return (
    <button
      type="button"
      onClick={o.onClick}
      className={`group relative flex w-full items-center gap-3 px-4 py-2.5 text-left outline-none transition-colors duration-200 focus-visible:bg-brand-50 ${on ? "bg-brand-50" : t.hover}`}
    >
      {/* Hover par baayen rangeen patli patti */}
      <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-[3px] origin-center transition-transform duration-200 ${t.bar} ${on ? "scale-y-100" : "scale-y-0 group-hover:scale-y-100"}`} />
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-[background-color,color,transform] duration-200 group-hover:scale-105 ${on ? "bg-brand-500 text-white" : `${t.icon} ${t.iconHover}`}`}>
        <FontAwesomeIcon icon={o.icon} className="h-3.5 w-3.5" />
      </span>
      <span className="min-w-0 flex-1 transition-transform duration-200 group-hover:translate-x-0.5">
        <span className="flex flex-wrap items-center gap-x-2">
          <span className="text-[15px] font-semibold leading-snug text-ink">{o.label}</span>
          {o.quick && <span className="rounded-full bg-emerald-50 px-1.5 py-px text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">Short form</span>}
          {on && <span className="text-[12px] font-semibold text-brand-700">Saved</span>}
        </span>
        <span className="block text-[13px] leading-snug text-neutral-600 sm:truncate">{o.desc}</span>
      </span>
      <FontAwesomeIcon icon={faChevronRight} className="h-3 w-3 shrink-0 text-neutral-400 transition-[transform,color] duration-200 group-hover:translate-x-1 group-hover:text-ink" />
    </button>
  );
}