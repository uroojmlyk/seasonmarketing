// FILE PATH: components/layout/AgentsMegaMenu.tsx   (REPLACE)
// Navbar ka "Agents" menu.
// Sab se baayen (pehle jaisa, jagah mat badlein): Individual aur Business categories, pehli 5, baaki "Show all".
// Click = usi category ka sign up form. Ye pehle is liye hain ke kam parhe likhe log bhi foran apni category chun lein.
// Un ke daayen "Find an agent / Find an agency" ka switch, phir 3 qadam:
//   1) Province: pehle 5, baaki "Show all" par
//   2) Us province ke districts: jahan agent hain wo pehle (ginti ke sath), pehle 5, baaki "Show all" par
//   3) Us district ke agents / agencies: naam, agency, ID check. Click = Agents page par wahi banda.
//      Neeche "See all ... in Lahore" se poora page (usi province + district ke filter ke sath).
// Laptop par teeno ek sath (mouse le jao to badalte hain), mobile drawer me ek ek qadam (wapas ka button).
// Neeche ki patli line: For sellers.
// Ginti aur filter wahi hai jo /agents aur /agencies page par (AgentDirectory ka inPlace), is liye dono hamesha match.
// Categories registration-forms.ts se aati hain: wahan nayi category aaye to yahan khud aa jati hai.
"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faArrowRight, faChevronDown, faChevronRight, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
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

/** Kitne naam pehle dikhte hain (baaki "Show all") */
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

/** Shuru me jo jagah khuli ho: sab se zyada agents wala province aur district */
function firstPlace(find: Find) {
  const p = placesOf(find)[0];
  return { province: p?.value ?? "", district: p?.districts[0]?.items.length ? p.districts[0].name : "" };
}

/** Agents page par isi bande tak (naam se search) */
const personHref = (find: Find, province: string, district: string, item: DirectoryItem) => {
  const base = placeHref(find, province, district);
  return `${base}${base.includes("?") ? "&" : "?"}q=${encodeURIComponent(item.name)}`;
};

const subOf = (item: DirectoryItem) =>
  item.kind === "agent"
    ? [item.agency || "Independent agent", item.areas.slice(0, 2).join(", ")].filter(Boolean).join(", ")
    : [item.areas.slice(0, 2).join(", "), item.teamSize ? `${item.teamSize} ${item.teamSize === 1 ? "agent" : "agents"}` : ""].filter(Boolean).join(", ");

/** Chhoti photo, na khule to naam ke pehle huroof */
function Avatar({ item, size }: { item: DirectoryItem; size: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="relative shrink-0 overflow-hidden rounded-full bg-neutral-300" style={{ width: size, height: size }}>
      {failed ? (
        <span className="absolute inset-0 flex items-center justify-center text-[12px] font-bold text-neutral-700">
          {item.name
            .split(" ")
            .map((w) => w[0])
            .slice(0, 2)
            .join("")}
        </span>
      ) : (
        <Image src={item.image} alt="" fill sizes={`${size}px`} className="object-cover" onError={() => setFailed(true)} />
      )}
    </span>
  );
}

/* ---------------------------------------------------------------- desktop */

const headCls = "mb-3 text-xs font-bold uppercase tracking-[0.12em] text-brand-400";
const moreCls = "mt-1 py-1.5 text-[13.5px] font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-brand-500";

export default function AgentsMegaMenu({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const tab = open ? 0 : -1;
  const [find, setFind] = useState<Find>("agents");
  const [place, setPlace] = useState(() => firstPlace("agents"));
  const [allProv, setAllProv] = useState(false);
  const [allDist, setAllDist] = useState(false);

  const places = placesOf(find);
  const prov = places.find((p) => p.value === place.province) ?? places[0];
  const dist = prov?.districts.find((d) => d.name === place.district) ?? null;
  const people = dist ? dist.items : (prov?.items ?? []);
  const where = dist?.name ?? prov?.label ?? "";
  const word = find === "agents" ? "agents" : "agencies";

  const pickFind = (f: Find) => {
    setFind(f);
    setPlace(firstPlace(f));
    setAllProv(false);
    setAllDist(false);
  };
  const pickProvince = (v: string) => {
    if (v === place.province) return;
    const p = places.find((x) => x.value === v);
    setPlace({ province: v, district: p?.districts[0]?.items.length ? p.districts[0].name : "" });
    setAllDist(false);
  };

  const shownProv = allProv ? places : places.slice(0, TOP);
  const shownDist = !prov ? [] : allDist ? prov.districts : prov.districts.slice(0, TOP);

  return (
    <div className="grid grid-cols-[0.95fr_1.2fr_3.6fr] gap-x-8">
      {/* Categories: sab se pehle (pehle jaisa) */}
      <CategoryColumn title="Individual" items={INDIVIDUAL_CATEGORIES} tab={tab} onNavigate={onNavigate} />
      <CategoryColumn title="Business" items={BUSINESS_CATEGORIES} tab={tab} onNavigate={onNavigate} />

      <div className="min-w-0 border-l border-white/10 pl-8">
        {/* Agent ya agency */}
        <div className="mb-5 flex items-center justify-between gap-6">
          <div role="tablist" aria-label="Find an agent or an agency" className="inline-flex rounded-full bg-white/[0.08] p-1 ring-1 ring-white/10">
            {(["agents", "agencies"] as Find[]).map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                tabIndex={tab}
                aria-selected={find === f}
                onClick={() => pickFind(f)}
                className={`h-9 rounded-full px-5 text-[14px] font-semibold transition-colors ${find === f ? "bg-brand-500 text-white" : "text-white/75 hover:text-white"}`}
              >
                {f === "agents" ? "Find an agent" : "Find an agency"}
              </button>
            ))}
          </div>
          <p className="text-[13.5px] text-white/60">Choose a province, then a district.</p>
        </div>

        <div className="grid grid-cols-[1.1fr_1fr_1.4fr] gap-x-6">
          {/* 1. Province */}
          <div className="min-w-0">
            <h4 className={headCls}>1. Province</h4>
            <ul className="space-y-0.5">
              {shownProv.map((p) => (
                <li key={p.value}>
                  <PlaceButton label={p.label} count={p.items.length} active={p.value === prov?.value} tab={tab} onPick={() => pickProvince(p.value)} />
                </li>
              ))}
            </ul>
            {places.length > TOP && (
              <button type="button" tabIndex={tab} aria-expanded={allProv} onClick={() => setAllProv(!allProv)} className={moreCls}>
                {allProv ? "Show less" : `Show all ${places.length}`}
              </button>
            )}
          </div>

          {/* 2. District */}
          <div className="min-w-0">
            <h4 className={`${headCls} truncate`}>2. District{prov ? ` in ${prov.label}` : ""}</h4>
            <ul className={`space-y-0.5 ${allDist ? "-mr-3 max-h-[300px] overflow-y-auto overscroll-contain pr-3 [scrollbar-color:rgba(255,255,255,.25)_transparent] [scrollbar-width:thin]" : ""}`}>
              {shownDist.map((d) => (
                <li key={d.name}>
                  <PlaceButton label={d.name} count={d.items.length} active={d.name === dist?.name} tab={tab} onPick={() => setPlace({ province: prov!.value, district: d.name })} />
                </li>
              ))}
            </ul>
            {prov && prov.districts.length > TOP && (
              <button type="button" tabIndex={tab} aria-expanded={allDist} onClick={() => setAllDist(!allDist)} className={moreCls}>
                {allDist ? "Show less" : `Show all ${prov.districts.length} districts`}
              </button>
            )}
          </div>

          {/* 3. Log */}
          <div className="min-w-0 rounded-2xl bg-white/[0.05] p-4 ring-1 ring-white/10">
            <h4 className={`${headCls} truncate`}>
              3. {find === "agents" ? "Agents" : "Agencies"} in {where}
            </h4>
            {people.length ? (
              <>
                <ul className="space-y-1">
                  {people.slice(0, TOP).map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={personHref(find, prov!.value, dist?.name ?? "", item)}
                        tabIndex={tab}
                        onClick={onNavigate}
                        className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-white/10"
                      >
                        <Avatar item={item} size={36} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5 text-[14px] font-semibold text-white">
                            <span className="truncate">{item.name}</span>
                            {item.idChecked && <FontAwesomeIcon icon={faShieldHalved} className="!h-3 shrink-0 text-emerald-400" aria-label="ID checked" />}
                          </span>
                          <span className="block truncate text-[12.5px] text-white/60">{subOf(item)}</span>
                        </span>
                        <FontAwesomeIcon icon={faChevronRight} className="!h-2.5 shrink-0 text-white/30 transition-colors group-hover:text-brand-400" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href={placeHref(find, prov!.value, dist?.name ?? "")}
                  tabIndex={tab}
                  onClick={onNavigate}
                  className="mt-3 inline-flex items-center gap-2 text-[14px] font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-brand-500"
                >
                  See all {people.length} {people.length === 1 ? word.replace(/ies$/, "y").replace(/s$/, "") : word} in {where}
                  <FontAwesomeIcon icon={faArrowRight} className="!h-3 text-brand-400" />
                </Link>
              </>
            ) : (
              <Empty find={find} where={where} province={prov} tab={tab} onNavigate={onNavigate} onProvince={() => setPlace({ province: prov!.value, district: "" })} dark />
            )}
          </div>
        </div>

        {/* For sellers: patli line */}
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-white/10 pt-4">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-brand-400">For sellers</span>
          {SELLER_LINKS.map((l) => (
            <Link key={l.href} href={l.href} tabIndex={tab} onClick={onNavigate} className="py-1 text-[14px] font-medium text-white/75 transition-colors hover:text-white">
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Province / district ki ek line. Mouse le jao (thora ruk kar) ya click karo, dono se chun jata hai */
function PlaceButton({ label, count, active, tab, onPick }: { label: string; count: number; active: boolean; tab: number; onPick: () => void }) {
  // Mouse thori der ruke tab badle: teesre column ki taraf jate hue beech ki lines na badlen
  const wait = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  return (
    <button
      type="button"
      tabIndex={tab}
      aria-pressed={active}
      onClick={onPick}
      onMouseEnter={() => {
        clearTimeout(wait.current);
        wait.current = setTimeout(onPick, 130);
      }}
      onMouseLeave={() => clearTimeout(wait.current)}
      className={`-mx-2 flex w-[calc(100%+16px)] items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-left text-[14px] transition-colors ${
        active ? "bg-white/[0.12] font-semibold text-white" : count ? "font-medium text-white/80 hover:bg-white/10 hover:text-white" : "font-medium text-white/45 hover:bg-white/5 hover:text-white/70"
      }`}
    >
      <span className="min-w-0 leading-snug">{label}</span>
      <span className="flex shrink-0 items-center gap-2">
        {count > 0 && <span className={`min-w-6 rounded-full px-1.5 text-center text-[12px] font-bold ${active ? "bg-brand-500 text-white" : "bg-white/10 text-white/75"}`}>{count}</span>}
        <FontAwesomeIcon icon={faChevronRight} className={`!h-2.5 ${active ? "text-brand-400" : "text-white/25"}`} />
      </span>
    </button>
  );
}

const linkCls = "-mx-2 block rounded-lg px-2 py-1.5 text-[14px] font-medium leading-snug text-white/75 transition-colors hover:bg-white/10 hover:text-white";

/** Pehli 5 categories, baaki "Show all" par. Click = usi category ka sign up form */
function CategoryColumn({ title, items, tab, onNavigate }: { title: string; items: string[]; tab: number; onNavigate: () => void }) {
  const [all, setAll] = useState(false);
  return (
    <div>
      <h4 className={headCls}>{title}</h4>
      <ul className="space-y-0.5">
        {(all ? items : items.slice(0, TOP)).map((c) => (
          <li key={c}>
            <Link href={registerHref(c)} tabIndex={tab} onClick={onNavigate} className={linkCls}>
              {c}
            </Link>
          </li>
        ))}
      </ul>
      {items.length > TOP && (
        <button type="button" tabIndex={tab} aria-expanded={all} onClick={() => setAll(!all)} className="mt-1 py-1.5 text-[14px] font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-brand-500">
          {all ? "Show less" : `Show all ${items.length}`}
        </button>
      )}
    </div>
  );
}

/** District me koi nahi: saaf batao, poora province dikhao, aur yahan ke agent ko join karne ka raasta */
function Empty({
  find,
  where,
  province,
  tab,
  onNavigate,
  onProvince,
  dark,
}: {
  find: Find;
  where: string;
  province?: ProvinceRow;
  tab: number;
  onNavigate: () => void;
  onProvince: () => void;
  dark?: boolean;
}) {
  const word = find === "agents" ? "agents" : "agencies";
  const hasProvince = !!province?.items.length && province.label !== where;
  const btn = dark
    ? "inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-[13.5px] font-semibold text-ink transition-colors hover:bg-brand-500 hover:text-white"
    : "inline-flex h-11 items-center gap-2 rounded-full bg-brand-500 px-4 text-[14px] font-semibold text-white";
  return (
    <div>
      <p className={dark ? "text-[14.5px] text-white/85" : "text-[15px] text-neutral-700"}>No {word} listed in {where} yet.</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        {hasProvince && (
          <button type="button" tabIndex={tab} onClick={onProvince} className={btn}>
            See {province!.items.length} in {province!.label}
          </button>
        )}
        <Link
          href={registerHref(find === "agents" ? INDIVIDUAL_CATEGORIES.find((c) => /dealer|agent/i.test(c)) ?? INDIVIDUAL_CATEGORIES[0] : BUSINESS_CATEGORIES.find((c) => /agency/i.test(c)) ?? BUSINESS_CATEGORIES[0])}
          tabIndex={tab}
          onClick={onNavigate}
          className={dark ? "text-[14px] font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-brand-500" : "text-[15px] font-semibold text-brand-700 underline underline-offset-4"}
        >
          {find === "agents" ? "Are you an agent here? Join free" : "Is your agency here? Join free"}
        </Link>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- mobile */

export function AgentsMobileMenu({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const tab = open ? 0 : -1;
  const [find, setFind] = useState<Find>("agents");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState<string | null>(null);
  const [allProv, setAllProv] = useState(false);
  const [allDist, setAllDist] = useState(false);
  const [part, setPart] = useState<string | null>(null);

  const places = placesOf(find);
  const prov = places.find((p) => p.value === province);
  const dist = prov && district !== null ? (prov.districts.find((d) => d.name === district) ?? null) : null;
  /** Qadam: 1 province, 2 district, 3 log */
  const step = !prov ? 1 : district === null ? 2 : 3;
  const people = dist ? dist.items : (prov?.items ?? []);
  const where = dist?.name ?? prov?.label ?? "";
  const word = find === "agents" ? "agents" : "agencies";

  const back = () => {
    if (step === 3) setDistrict(null);
    else {
      setProvince("");
      setAllDist(false);
    }
  };

  const row = (key: string, label: string, count: number, onClick: () => void) => (
    <li key={key}>
      <button
        type="button"
        tabIndex={tab}
        onClick={onClick}
        className={`flex min-h-[50px] w-full items-center justify-between gap-3 border-b border-neutral-100 text-left text-[15.5px] ${count ? "font-semibold text-ink" : "text-neutral-500"}`}
      >
        <span className="truncate">{label}</span>
        <span className="flex shrink-0 items-center gap-2.5">
          {count > 0 && <span className="min-w-7 rounded-full bg-brand-50 px-2 py-0.5 text-center text-[12.5px] font-bold text-brand-700">{count}</span>}
          <FontAwesomeIcon icon={faChevronRight} className="!h-3 text-neutral-400" />
        </span>
      </button>
    </li>
  );
  const more = (all: boolean, total: number, what: string, toggle: () => void) =>
    total > TOP && (
      <button type="button" tabIndex={tab} aria-expanded={all} onClick={toggle} className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-neutral-100 text-[14.5px] font-semibold text-ink">
        {all ? "Show less" : `Show all ${total} ${what}`}
        <FontAwesomeIcon icon={faChevronDown} className={`!h-3 transition-transform ${all ? "rotate-180" : ""}`} />
      </button>
    );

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
    <Link key={href} href={href} tabIndex={tab} onClick={onNavigate} className="block py-2.5 text-[15px] text-neutral-700">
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
              setProvince("");
              setDistrict(null);
              setAllProv(false);
              setAllDist(false);
            }}
            className={`h-10 rounded-md text-[14px] font-bold ${find === f ? "bg-brand-500 text-white" : "text-neutral-700"}`}
          >
            {f === "agents" ? "Find an agent" : "Find an agency"}
          </button>
        ))}
      </div>

      {/* Kahan hain: wapas ka button + raasta */}
      <div className="mt-3 flex min-h-[40px] items-center gap-2">
        {step > 1 && (
          <button type="button" tabIndex={tab} onClick={back} aria-label="Back" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-ink">
            <FontAwesomeIcon icon={faArrowLeft} className="!h-3.5" />
          </button>
        )}
        <p className="min-w-0 text-[13.5px] text-neutral-600">
          {step === 1 ? "Step 1: choose a province" : step === 2 ? `Step 2: choose a district in ${prov!.label}` : `${prov!.label}, ${where}`}
        </p>
      </div>

      {step === 1 && (
        <>
          <ul>{(allProv ? places : places.slice(0, TOP)).map((p) => row(p.value, p.label, p.items.length, () => setProvince(p.value)))}</ul>
          {more(allProv, places.length, "provinces", () => setAllProv(!allProv))}
        </>
      )}

      {step === 2 && prov && (
        <>
          <ul>
            {(allDist ? prov.districts : prov.districts.slice(0, TOP)).map((d) => row(d.name, d.name, d.items.length, () => setDistrict(d.name)))}
          </ul>
          {more(allDist, prov.districts.length, "districts", () => setAllDist(!allDist))}
          {prov.items.length > 0 && (
            <Link href={placeHref(find, prov.value, "")} tabIndex={tab} onClick={onNavigate} className="mt-2 block py-2 text-[15px] font-semibold text-brand-700">
              All {prov.items.length} {word} in {prov.label}
            </Link>
          )}
        </>
      )}

      {step === 3 && prov && (
        <div className="mt-1">
          {people.length ? (
            <>
              <ul className="divide-y divide-neutral-100">
                {people.map((item) => (
                  <li key={item.slug}>
                    <Link href={personHref(find, prov.value, dist?.name ?? "", item)} tabIndex={tab} onClick={onNavigate} className="flex items-center gap-3 py-2.5">
                      <Avatar item={item} size={44} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 text-[15.5px] font-semibold text-ink">
                          <span className="truncate">{item.name}</span>
                          {item.idChecked && <FontAwesomeIcon icon={faShieldHalved} className="!h-3 shrink-0 text-emerald-600" aria-label="ID checked" />}
                        </span>
                        <span className="block truncate text-[13px] text-neutral-600">{subOf(item)}</span>
                      </span>
                      <FontAwesomeIcon icon={faChevronRight} className="!h-3 shrink-0 text-neutral-400" />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={placeHref(find, prov.value, dist?.name ?? "")}
                tabIndex={tab}
                onClick={onNavigate}
                className="mt-3 flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 text-[15px] font-semibold text-white"
              >
                Open all {word} in {where}
                <FontAwesomeIcon icon={faArrowRight} className="!h-3.5" />
              </Link>
            </>
          ) : (
            <Empty find={find} where={where} province={prov} tab={tab} onNavigate={onNavigate} onProvince={() => setDistrict("")} />
          )}
        </div>
      )}

      <Link href={`/${find}`} tabIndex={tab} onClick={onNavigate} className="mb-2 mt-2 block py-2 text-[15px] font-semibold text-brand-700">
        See all {word} in Pakistan
      </Link>

      {group("individual", "Join as an individual", INDIVIDUAL_CATEGORIES.map((c) => link(c, registerHref(c))))}
      {group("business", "Join as a business", BUSINESS_CATEGORIES.map((c) => link(c, registerHref(c))))}
      {group("sellers", "For sellers", SELLER_LINKS.map((l) => link(l.label, l.href)))}
    </div>
  );
}