// FILE PATH: components/layout/AgentsMegaMenu.tsx   (REPLACE)
// Navbar ka "Agents" menu.
// Sab se baayen (pehle jaisa, jagah mat badlein): Individual aur Business ki saari categories, seedhi khuli.
// Click = usi category ka sign up form. Ye pehle is liye hain ke kam parhe likhe log bhi foran apni category chun lein.
// Un ke daayen "Find an agent / Find an agency" ka switch, phir (laptop navbar):
//   Sab se zyada agents wale 3 provinces ke 3 kaalam, har ek me top 5 districts
//   Neeche baqi provinces chhote, har ek ke pehle 3 districts
//   "All districts" dabao: baaki districts usi jagah neeche dropdown me (scroll ke sath)
//   District par click = Agents (ya Agencies) page usi district ke sab logon ke sath
//   Province ke naam par click = us province ke sab log
// Mobile drawer: province par tap se us ke districts neeche, district par tap = us ka page. Koi ginti nahi.
// Neeche ki patli line: For sellers.
// Ginti aur filter wahi hai jo /agents aur /agencies page par (AgentDirectory ka inPlace), is liye dono hamesha match.
// Categories registration-forms.ts se aati hain: wahan nayi category aaye to yahan khud aa jati hai.
"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faChevronDown, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { REG_FORMS } from "@/lib/constants/registration-forms";
import { PROVINCES } from "@/lib/auth/role-fields";
import { districtsOf } from "@/lib/constants/pakistan-locations";
import { agencies, agents, type DirectoryItem } from "@/lib/constants/agents";
import { inPlace } from "@/features/agents/components/AgentDirectory";

const az = (a: string, b: string) => a.localeCompare(b, "en", { sensitivity: "base" });
const labelsOf = (ids: string[]) =>
  Array.from(new Set(REG_FORMS.filter((f) => ids.includes(f.id)).flatMap((f) => f.categories.map((c) => c.label)))).sort(az);

/** Individual: Form A + Investor / Owner. Business: B, C, D */
export const INDIVIDUAL_CATEGORIES = labelsOf(["A", "E"]);
export const BUSINESS_CATEGORIES = labelsOf(["B", "C", "D"]);

type Find = "agents" | "agencies";

export const registerHref = (label: string) => `/register?category=${encodeURIComponent(label)}`;
export const citySlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
/** city khali ho to poora district, district bhi khali ho to poora province */
export const placeHref = (find: Find, province: string, district: string, city = "") => {
  const q = new URLSearchParams();
  if (city) q.set("city", citySlug(city));
  if (province) q.set("province", province);
  if (district) q.set("district", district);
  const s = q.toString();
  return `/${find}${s ? `?${s}` : ""}`;
};

const SELLER_LINKS = [
  { label: "Post a property", href: "/dashboard/listings/new" },
  { label: "Advertise", href: "/advertise" },
  { label: "Dashboard", href: "/dashboard" },
];

/** Har province ke kitne districts pehle dikhte hain (baaki "All districts" par) */
const TOP = 5;
const provinceLabel = (v: string) => PROVINCES.find((p) => p.value === v)?.label ?? "";

/* ------------------------------------------------------------ data (ek dafa) */

interface DistrictRow {
  name: string;
  items: DirectoryItem[];
}
interface ProvinceRow {
  value: string;
  label: string;
  items: DirectoryItem[];
  /** Jahan log hain wo pehle (zyada se kam), phir A se Z */
  districts: DistrictRow[];
}

function buildPlaces(list: DirectoryItem[]): ProvinceRow[] {
  return PROVINCES.map((p) => {
    const districts = districtsOf(p.value)
      .map((d) => ({ name: d, items: list.filter((x) => inPlace(x, p.value, d, "")) }))
      .sort((a, b) => b.items.length - a.items.length || az(a.name, b.name));
    return { value: p.value, label: p.label, items: list.filter((x) => inPlace(x, p.value, "", "")), districts };
  }).sort((a, b) => b.items.length - a.items.length); // barabar ho to PROVINCES ki tarteeb
}

/** Dono lists sirf ek dafa banti hain (menu baar baar khulne par dobara nahi) */
let cache: Record<Find, ProvinceRow[]> | null = null;
const placesOf = (find: Find) => {
  cache ??= { agents: buildPlaces(agents), agencies: buildPlaces(agencies) };
  return cache[find];
};

const headCls = "mb-3 text-xs font-bold uppercase tracking-[0.12em] text-brand-400";

export default function AgentsMegaMenu({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const tab = open ? 0 : -1;
  const [find, setFind] = useState<Find>("agents");
  /** Kis province ke saare districts khule hain ("All districts" dabane par neeche dropdown) */
  const [expanded, setExpanded] = useState<string | null>(null);
  const places = placesOf(find);
  const word = find === "agents" ? "agents" : "agencies";
  // Sab se zyada log jin provinces me: un ke 3 kaalam, baqi neeche
  const top = places.slice(0, 3);
  const rest = places.slice(3);

  const districtLink = (p: ProvinceRow, d: DistrictRow, small = false) => (
    <Link
      key={d.name}
      prefetch={false} href={placeHref(find, p.value, d.name)}
      tabIndex={tab}
      onClick={onNavigate}
      className={`-mx-2 block truncate rounded-lg px-2 font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white ${small ? "py-1 text-[13.5px]" : "py-1.5 text-[14px]"}`}
    >
      {d.name}
    </Link>
  );

  /** "All districts": isi jagah neeche baaki districts khulte hain (dobara dabao to band) */
  const allToggle = (p: ProvinceRow, shown: number) =>
    p.districts.length > shown && (
      <button
        type="button"
        tabIndex={tab}
        aria-expanded={expanded === p.value}
        onClick={() => setExpanded(expanded === p.value ? null : p.value)}
        className="mt-1 inline-flex items-center gap-1.5 py-1 text-[13px] font-semibold text-brand-400 hover:text-brand-300"
      >
        {expanded === p.value ? "Show less" : "All districts"}
        <FontAwesomeIcon icon={faChevronDown} className={`!h-2.5 transition-transform ${expanded === p.value ? "rotate-180" : ""}`} />
      </button>
    );
  const moreList = (p: ProvinceRow, shown: number, small = false) =>
    expanded === p.value && (
      <div className="mt-1 max-h-[220px] overflow-y-auto overscroll-contain rounded-lg bg-white/[0.05] px-2 py-1 ring-1 ring-white/10 [scrollbar-color:rgba(255,255,255,.25)_transparent] [scrollbar-width:thin]">
        {p.districts.slice(shown).map((d) => districtLink(p, d, small))}
      </div>
    );

  return (
    <div className="grid grid-cols-[0.9fr_1.1fr_3.4fr] gap-x-8">
      {/* Categories: sab se pehle (pehle jaisa) */}
      <CategoryColumn title="Individual" items={INDIVIDUAL_CATEGORIES} tab={tab} onNavigate={onNavigate} />
      <CategoryColumn title="Business" items={BUSINESS_CATEGORIES} tab={tab} onNavigate={onNavigate} />

      <div className="min-w-0 border-l border-white/10 pl-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Find an agent or an agency" className="inline-flex rounded-full bg-white/[0.08] p-1 ring-1 ring-white/10">
            {(["agents", "agencies"] as Find[]).map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                tabIndex={tab}
                aria-selected={find === f}
                onClick={() => {
                  setFind(f);
                  setExpanded(null);
                }}
                className={`h-9 rounded-full px-5 text-[14px] font-semibold transition-colors ${find === f ? "bg-brand-500 text-white" : "text-white/75 hover:text-white"}`}
              >
                {f === "agents" ? "Find an agent" : "Find an agency"}
              </button>
            ))}
          </div>
          <Link prefetch={false} href={find === "agents" ? "/agents" : "/agencies"} tabIndex={tab} onClick={onNavigate} className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-white/80 hover:text-white">
            All {word} in Pakistan
            <FontAwesomeIcon icon={faArrowRight} className="!h-3 text-brand-400" />
          </Link>
        </div>

        {/* 3 bare provinces: har ek ka kaalam, us ke top 5 districts */}
        <div className="grid grid-cols-3 items-start gap-x-6">
          {top.map((p) => (
            <div key={p.value} className="min-w-0">
              <Link prefetch={false} href={placeHref(find, p.value, "")} tabIndex={tab} onClick={onNavigate} className="mb-2 block border-b border-white/10 pb-2 text-[15px] font-bold leading-snug text-white hover:text-brand-300">
                {p.label}
              </Link>
              <div className="space-y-0.5">{p.districts.slice(0, TOP).map((d) => districtLink(p, d))}</div>
              {moreList(p, TOP)}
              {allToggle(p, TOP)}
            </div>
          ))}
        </div>

        {/* Baqi provinces, chhote: naam + pehle 3 districts */}
        {rest.length > 0 && (
          <div className="mt-5 grid grid-cols-4 items-start gap-x-6 gap-y-3 border-t border-white/10 pt-4">
            {rest.map((p) => (
              <div key={p.value} className="min-w-0">
                <Link prefetch={false} href={placeHref(find, p.value, "")} tabIndex={tab} onClick={onNavigate} className="mb-1 block text-[13.5px] font-bold leading-snug text-white hover:text-brand-300">
                  {p.label}
                </Link>
                <div>{p.districts.slice(0, 3).map((d) => districtLink(p, d, true))}</div>
                {moreList(p, 3, true)}
                {allToggle(p, 3)}
              </div>
            ))}
          </div>
        )}

        {/* For sellers: patli line */}
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-white/10 pt-4">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-brand-400">For sellers</span>
          {SELLER_LINKS.map((l) => (
            <Link key={l.href} prefetch={false} href={l.href} tabIndex={tab} onClick={onNavigate} className="py-1 text-[14px] font-medium text-white/75 transition-colors hover:text-white">
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

const linkCls = "-mx-2 block rounded-lg px-2 py-1.5 text-[14px] font-medium leading-snug text-white/75 transition-colors hover:bg-white/10 hover:text-white";

/** Saari categories seedhi khuli hain (jagah kaafi hai). Click = usi category ka sign up form */
function CategoryColumn({ title, items, tab, onNavigate }: { title: string; items: string[]; tab: number; onNavigate: () => void }) {
  return (
    <div>
      <h4 className={headCls}>{title}</h4>
      <ul className="space-y-0.5">
        {items.map((c) => (
          <li key={c}>
            <Link prefetch={false} href={registerHref(c)} tabIndex={tab} onClick={onNavigate} className={linkCls}>
              {c}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AgentsMobileMenu({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const tab = open ? 0 : -1;
  const [find, setFind] = useState<Find>("agents");
  /** Kaunsa province khula hai (us ke districts neeche) aur kya us ke saare districts dikh rahe hain */
  const [province, setProvince] = useState<string | null>(null);
  const [allDist, setAllDist] = useState(false);
  const [part, setPart] = useState<string | null>(null);

  const places = placesOf(find);
  const word = find === "agents" ? "agents" : "agencies";

  const group = (id: string, title: string, body: ReactNode) => (
    <div key={id} className="border-t border-neutral-200">
      <button type="button" tabIndex={tab} aria-expanded={part === id} onClick={() => setPart(part === id ? null : id)} className="flex w-full items-center justify-between py-3.5 text-left text-[15px] font-bold text-ink">
        {title}
        <FontAwesomeIcon icon={faChevronDown} className={`!h-3 text-neutral-500 transition-transform ${part === id ? "rotate-180" : ""}`} />
      </button>
      {part === id && <div className="pb-3">{body}</div>}
    </div>
  );
  const link = (label: string, href: string) => (
    <Link key={href} prefetch={false} href={href} tabIndex={tab} onClick={onNavigate} className="block py-2.5 text-[15px] text-neutral-700">
      {label}
    </Link>
  );

  return (
    <div>
      <div className="grid grid-cols-2 rounded-lg bg-neutral-100 p-1">
        {(["agents", "agencies"] as Find[]).map((f) => (
          <button
            key={f}
            type="button"
            tabIndex={tab}
            aria-pressed={find === f}
            onClick={() => {
              setFind(f);
              setProvince(null);
              setAllDist(false);
            }}
            className={`h-10 rounded-md text-[14px] font-bold ${find === f ? "bg-brand-500 text-white" : "text-neutral-700"}`}
          >
            {f === "agents" ? "Find an agent" : "Find an agency"}
          </button>
        ))}
      </div>
      <p className="mt-3 text-[13.5px] text-neutral-600">Tap a province, then a district</p>

      {/* Province par tap: us ke districts neeche. District par tap: us ke sab agents ka page */}
      <ul className="mt-1">
        {places.map((p) => {
          const on = province === p.value;
          const ds = on && allDist ? p.districts : p.districts.slice(0, TOP);
          return (
            <li key={p.value} className="border-b border-neutral-100">
              <button
                type="button"
                tabIndex={tab}
                aria-expanded={on}
                onClick={() => {
                  setProvince(on ? null : p.value);
                  setAllDist(false);
                }}
                className="flex min-h-[50px] w-full items-center justify-between gap-3 text-left text-[15.5px] font-semibold text-ink"
              >
                <span className="min-w-0">{p.label}</span>
                <FontAwesomeIcon icon={faChevronDown} className={`!h-3 shrink-0 text-neutral-400 transition-transform ${on ? "rotate-180 text-brand-600" : ""}`} />
              </button>
              {on && (
                <div className="mb-3 ml-1 border-l-2 border-brand-100 pl-3">
                  {ds.map((d) => (
                    <Link key={d.name} prefetch={false} href={placeHref(find, p.value, d.name)} tabIndex={tab} onClick={onNavigate} className="flex min-h-[44px] items-center justify-between gap-3 text-[15px] text-neutral-800">
                      <span className="min-w-0 truncate">{d.name}</span>
                      <FontAwesomeIcon icon={faChevronRight} className="!h-3 shrink-0 text-neutral-400" />
                    </Link>
                  ))}
                  {p.districts.length > TOP && (
                    <button type="button" tabIndex={tab} aria-expanded={allDist} onClick={() => setAllDist(!allDist)} className="mt-1 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-neutral-100 text-[14px] font-semibold text-ink">
                      {allDist ? "Show less" : "All districts"}
                      <FontAwesomeIcon icon={faChevronDown} className={`!h-3 transition-transform ${allDist ? "rotate-180" : ""}`} />
                    </button>
                  )}
                  <Link prefetch={false} href={placeHref(find, p.value, "")} tabIndex={tab} onClick={onNavigate} className="mt-1 block py-2 text-[14.5px] font-semibold text-brand-700">
                    All {word} in {p.label}
                  </Link>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <Link prefetch={false} href={`/${find}`} tabIndex={tab} onClick={onNavigate} className="mb-2 mt-2 block py-2 text-[15px] font-semibold text-brand-700">
        See all {word} in Pakistan
      </Link>

      {group("individual", "Join as an individual", INDIVIDUAL_CATEGORIES.map((c) => link(c, registerHref(c))))}
      {group("business", "Join as a business", BUSINESS_CATEGORIES.map((c) => link(c, registerHref(c))))}
      {group("sellers", "For sellers", SELLER_LINKS.map((l) => link(l.label, l.href)))}
    </div>
  );
}