// FILE PATH: features/agents/components/AgentDirectory.tsx   (REPLACE)
// Agents aur Agencies, dono pages isi file se (AgencyDirectory.tsx sirf mode="agency" deti hai).
// - Upar: header (raasta, heading, Agents / Agencies switch, 3 ginti).
// - Header ke upar chadhi hui safed patti: Province > District > City + naam se talash.
// - Shehar ke chhote buttons, phir "Deals in" (ginti ke sath) aur sort.
// - Rang: gehra neela header, halka grey page, safed cards (bharosa aur saafi). Narangi sirf zaroori jagah.
// - Bharosa ki 3 baatein, aur shuru me "ID checked" wale pehle.
// - Cards: laptop par 3, tablet par 2, mobile par 1. Har card: photo, naam, agency, ilaqe, 3 ginti
//   (tajurba, listings ...), hara WhatsApp button, listings. Agency card par daftar ki tasveer.
// - Jahan koi na ho wahan saaf likha aata hai aur baaki sab dikhte hain (abhi data thora hai).
// Filters URL me rehte hain (?province=&district=&city=&type=&q=), is liye navbar ke links seedhe khulte hain.
// Neeche ke helpers (locate, inPlace, ...) navbar ka Agents menu bhi use karta hai: naam mat badlein.
"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCircleCheck, faComments, faEnvelope, faLocationDot, faMagnifyingGlass, faUsers, faXmark } from "@fortawesome/free-solid-svg-icons";
import { WhatsAppIcon } from "@/features/societies/components/SocietyUI";
import { agents, agencies, SPECIALITIES } from "@/lib/constants/agents";
import type { DirectoryItem, Speciality } from "@/lib/constants/agents";
import { PROVINCES } from "@/lib/auth/role-fields";
import { citiesOf, districtsOf, DISTRICTS, isProvinceValue } from "@/lib/constants/pakistan-locations";
import { SITE } from "@/lib/constants/site";
import { whatsappLink } from "@/lib/constants/season";
import PageHero from "@/components/ui/PageHero";
import InView from "@/features/home/components/InView";

export const THIS_YEAR = new Date().getFullYear();
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
export const titleOf = (s: string) => s.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

interface Place {
  province: string;
  district: string;
  city: string;
}

/** City slug se province + district. Karachi ke 7 districts hain, is liye us ka district khali */
export function locate(citySlug: string): Place | null {
  if (citySlug === "karachi") return { province: "sindh", district: "", city: "Karachi" };
  for (const [prov, ds] of Object.entries(DISTRICTS)) {
    for (const [d, cs] of Object.entries(ds)) {
      const c = cs.find((x) => slug(x) === citySlug);
      if (c) return { province: prov, district: d, city: c };
    }
  }
  return null;
}

/** Kya ye agent chuni hui jagah ka hai? Karachi ke kisi bhi district / town me Karachi ke agents aate hain */
export function inPlace(item: DirectoryItem, province: string, district: string, city: string) {
  if (item.city === "karachi" && district && citiesOf(province, district).includes("Karachi")) return true;
  if (city) return item.city === city;
  const at = locate(item.city);
  if (district) return at?.province === province && at.district === district;
  if (province) return at?.province === province;
  return true;
}

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

/** Photo na khule to naam ke pehle huroof */
export function Photo({ item, className = "" }: { item: DirectoryItem; className?: string }) {
  const [failed, setFailed] = useState(false);
  const agent = item.kind === "agent";
  return (
    <div className={`relative shrink-0 overflow-hidden bg-[linear-gradient(135deg,#eef1f6,#e2e6ee)] ${className || (agent ? "h-16 w-16 rounded-full" : "aspect-[16/9] w-full")}`}>
      {failed ? (
        <span className={`absolute inset-0 flex items-center justify-center font-wide font-semibold text-night/50 ${agent ? "text-xl" : "text-4xl"}`}>{initials(item.name)}</span>
      ) : (
        <Image
          src={item.image}
          alt={agent ? item.name : `${item.name} office`}
          fill
          sizes={agent ? "64px" : "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"}
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------- card */

function Card({ item, i }: { item: DirectoryItem; i: number }) {
  const agent = item.kind === "agent";
  const years = THIS_YEAR - item.since;
  const contact = whatsappLink(`Hi Season Marketing, I want to talk to ${item.name} in ${item.cityName}.`);

  const facts: [string, string][] = agent
    ? [
        ["Experience", `${years} yrs`],
        ["Listings", item.listings > 0 ? String(item.listings) : "New"],
        ["Deals in", String(item.specialities.length)],
      ]
    : [
        ["In business", `${years} yrs`],
        ["Team", item.teamSize ? String(item.teamSize) : "-"],
        ["Listings", item.listings > 0 ? String(item.listings) : "New"],
      ];

  return (
    <article
      style={{ "--i": Math.min(i, 5) } as CSSProperties}
      className="rv rv-up group flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(16,24,40,0.06)] ring-1 ring-[#e4e7ec] transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_22px_44px_-24px_rgba(16,24,40,0.35)] hover:ring-[#d0d5dd]"
    >
      {!agent && (
        <div className="relative">
          <Photo item={item} />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#0f1729]/55 to-transparent" />
          {item.idChecked && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[12px] font-bold text-emerald-700 shadow-sm">
              <FontAwesomeIcon icon={faCircleCheck} className="h-3 w-3" /> ID checked
            </span>
          )}
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-white">
            <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3" />
            {item.cityName}
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3.5">
          {agent && <Photo item={item} className="h-[60px] w-[60px] rounded-xl" />}
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-[17px] font-bold leading-snug text-[#101828] transition-colors group-hover:text-brand-700">{item.name}</h3>
              {agent && item.idChecked && (
                <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11.5px] font-bold text-emerald-700 ring-1 ring-emerald-600/15">
                  <FontAwesomeIcon icon={faCircleCheck} className="h-2.5 w-2.5" /> ID checked
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate text-[14px] text-[#475467]">{agent ? item.agency || "Independent agent" : provinceLabel(locate(item.city)?.province) || item.cityName}</p>
          </div>
        </div>

        <p className="mt-4 flex items-start gap-2 text-[14px] leading-snug text-[#344054]">
          <FontAwesomeIcon icon={faLocationDot} className="mt-[3px] h-3.5 w-3.5 shrink-0 text-brand-500" />
          <span>
            <strong className="font-semibold text-[#101828]">{item.cityName}</strong>
            <span className="text-[#667085]"> · {item.areas.slice(0, 3).join(", ")}</span>
          </span>
        </p>

        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Deals in">
          {item.specialities.map((s) => (
            <li key={s} className="rounded-md bg-[#f2f4f7] px-2 py-1 text-[12.5px] font-medium text-[#344054]">
              {SPECIALITIES[s].label}
            </li>
          ))}
        </ul>

        <dl className="mt-4 grid grid-cols-3 divide-x divide-[#eaecf0] rounded-xl bg-[#f9fafb] py-2.5 ring-1 ring-[#eaecf0]">
          {facts.map(([k, v]) => (
            <div key={k} className="px-3 text-center">
              <dd className="text-[15px] font-bold text-[#101828]">{v}</dd>
              <dt className="mt-0.5 text-[11.5px] font-medium text-[#667085]">{k}</dt>
            </div>
          ))}
        </dl>
        {agent && item.languages?.length ? <p className="mt-3 text-[13px] text-[#667085]">Speaks {item.languages.join(", ")}</p> : null}

        <div className="mt-auto flex gap-2 pt-5">
          <a
            href={contact}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Contact ${item.name} on WhatsApp`}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#16a34a] px-4 text-[14px] font-bold text-white transition-colors hover:bg-[#15803d]"
          >
            <WhatsAppIcon className="h-4 w-4" />
            WhatsApp
          </a>
          <Link
            href={item.href}
            className="inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-white px-4 text-[14px] font-semibold text-[#101828] ring-1 ring-[#d0d5dd] transition-colors hover:bg-[#f9fafb] hover:text-brand-700"
          >
            {item.listings > 0 ? `${item.listings} listings` : "Listings"}
          </Link>
          {agent ? (
            <a
              href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Enquiry for ${item.name}`)}`}
              aria-label={`Email about ${item.name}`}
              title="Email"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#475467] ring-1 ring-[#d0d5dd] transition-colors hover:bg-[#f9fafb] hover:text-brand-700"
            >
              <FontAwesomeIcon icon={faEnvelope} className="h-4 w-4" />
            </a>
          ) : (
            <Link
              href={`/agents?city=${item.city}&q=${encodeURIComponent(item.name)}`}
              aria-label={`Agents at ${item.name}`}
              title="See agents"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#475467] ring-1 ring-[#d0d5dd] transition-colors hover:bg-[#f9fafb] hover:text-brand-700"
            >
              <FontAwesomeIcon icon={faUsers} className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------- page */

export const SORTS = [
  { id: "recommended", label: "ID checked first" },
  { id: "listings", label: "Most listings" },
  { id: "experience", label: "Most experienced" },
  { id: "name", label: "Name, A to Z" },
] as const;
export type SortId = (typeof SORTS)[number]["id"];

export const fieldCls =
  "h-12 w-full rounded-lg border border-night/25 bg-white px-3 text-[15px] text-night outline-none transition-colors hover:border-night/50 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/25 disabled:cursor-not-allowed disabled:border-night/10 disabled:bg-stone/50 disabled:text-night/45";

const provinceLabel = (v?: string) => PROVINCES.find((p) => p.value === v)?.label ?? "";

export default function AgentDirectory({ mode }: { mode: "agent" | "agency" }) {
  const isAgent = mode === "agent";
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const city = searchParams.get("city") || "";
  const type = (searchParams.get("type") || "") as Speciality | "";
  const found = city ? locate(city) : null;
  const province = searchParams.get("province") || found?.province || "";
  const district = searchParams.get("district") || found?.district || "";
  const cityName = city ? found?.city || titleOf(city) : "";
  const placeName = cityName || district || provinceLabel(province);

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [sort, setSort] = useState<SortId>("recommended");

  /** Kai params ek saath (province badla to district / city saaf) */
  const setParams = (patch: Record<string, string>) => {
    const p = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    const qs = p.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const source = isAgent ? agents : agencies;
  const noun = isAgent ? "agents" : "agencies";
  const one = isAgent ? "agent" : "agency";

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  // Agent apni agency ke naam se bhi mile ("See agents" link isi se chalta hai)
  const matched = source.filter((x) => words.every((w) => `${x.searchText} ${(x.agency ?? "").toLowerCase()}`.includes(w)));
  const local = matched.filter((x) => inPlace(x, province, district, city));
  /** Is jagah koi nahi: baaki sab dikhao, saaf likh kar */
  const fallback = !!placeName && local.length === 0 && matched.length > 0;
  const pool = fallback ? matched : local;
  const results = pool
    .filter((x) => !type || x.specialities.includes(type))
    .sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name)
        : sort === "experience"
          ? a.since - b.since
          : sort === "recommended"
            ? Number(b.idChecked) - Number(a.idChecked) || b.listings - a.listings
            : b.listings - a.listings,
    );

  const activeCount = [province, district, city, type].filter(Boolean).length;
  const reset = () => {
    setQuery("");
    const p = new URLSearchParams(searchParams.toString());
    ["q", "province", "district", "city", "type"].forEach((k) => p.delete(k));
    router.replace(p.toString() ? `${pathname}?${p}` : pathname, { scroll: false });
  };
  const tabParams = new URLSearchParams();
  if (city) tabParams.set("city", city);
  if (province) tabParams.set("province", province);
  if (district) tabParams.set("district", district);
  const tabQs = tabParams.size ? `?${tabParams}` : "";
  const joinHref = `/register?category=${encodeURIComponent(isAgent ? "Property Dealer / Agent" : "Real Estate Agency")}`;

  /** Jin shehron me log hain (chhote buttons) */
  const cities = Array.from(new Map(source.map((a) => [a.city, a.cityName])))
    .map(([c, name]) => ({ city: c, name, count: source.filter((a) => a.city === c).length }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const idChecked = source.filter((x) => x.idChecked).length;

  const cell = "relative block border-night/12 px-4 pb-2.5 pt-3 text-[13px] font-semibold text-night/65 transition-colors focus-within:bg-[#f9fafb]";
  const control =
    "mt-0.5 block h-8 w-full cursor-pointer bg-transparent text-[16px] font-semibold text-night outline-none disabled:cursor-not-allowed disabled:font-medium disabled:text-night/45";

  return (
    <div className="min-h-screen bg-[#f5f6f8] pb-20">
      <PageHero
        overlap
        tone="ink"
        crumbs={[{ label: "Home", href: "/" }, { label: isAgent ? "Agents" : "Agencies" }]}
        title={`${isAgent ? "Property agents" : "Property agencies"} in ${placeName || "Pakistan"}`}
        text={
          isAgent
            ? "Choose your area, see which places each agent covers, and talk to them on WhatsApp."
            : "Choose your area, see what each agency deals in, then open its listings or its agents."
        }
      >
        <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
          <nav aria-label="Agents or agencies" className="inline-flex rounded-full bg-white/10 p-1 ring-1 ring-white/20">
            {[
              { on: isAgent, href: `/agents${tabQs}`, label: "Agents" },
              { on: !isAgent, href: `/agencies${tabQs}`, label: "Agencies" },
            ].map((t) => (
              <Link
                key={t.label}
                href={t.href}
                aria-current={t.on ? "page" : undefined}
                className={`inline-flex h-10 items-center rounded-full px-6 text-[15px] font-semibold transition-colors ${t.on ? "bg-white text-night" : "text-white/85 hover:text-white"}`}
              >
                {t.label}
              </Link>
            ))}
          </nav>
          <dl className="flex flex-wrap gap-x-7 gap-y-2 text-white">
            {[
              [source.length, isAgent ? "agents" : "agencies"],
              [idChecked, "ID checked"],
              [cities.length, "cities"],
            ].map(([n, l]) => (
              <div key={l} className="flex items-baseline gap-1.5">
                <dt className="sr-only">{l}</dt>
                <dd className="font-wide text-[1.4rem] font-semibold">{n}</dd>
                <span className="text-[14px] text-white/75">{l}</span>
              </div>
            ))}
          </dl>
        </div>
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ---------- Jagah + naam (header ke upar) ---------- */}
        <div className="relative -mt-12 grid overflow-hidden rounded-2xl bg-white shadow-[0_24px_48px_-24px_rgba(16,24,40,0.35)] ring-1 ring-[#e4e7ec] sm:-mt-14 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.35fr]">
          <label className={`${cell} border-b sm:border-r lg:border-b-0`}>
            Province
            <select value={isProvinceValue(province) ? province : ""} onChange={(e) => setParams({ province: e.target.value, district: "", city: "" })} className={control}>
              <option value="">All provinces</option>
              {PROVINCES.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <label className={`${cell} border-b lg:border-b-0 lg:border-r`}>
            District
            <select value={district} disabled={!isProvinceValue(province)} onChange={(e) => setParams({ province, district: e.target.value, city: "" })} className={control}>
              <option value="">{province ? "All districts" : "Choose province first"}</option>
              {districtsOf(province).map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <label className={`${cell} border-b sm:border-b-0 sm:border-r`}>
            City
            <select value={city} disabled={!district && !city} onChange={(e) => setParams({ province, district, city: e.target.value })} className={control}>
              <option value="">{district ? "All cities" : "Choose district first"}</option>
              {city && !citiesOf(province, district).some((c) => slug(c) === city) && <option value={city}>{cityName}</option>}
              {citiesOf(province, district).map((c) => (
                <option key={c} value={slug(c)}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className={cell}>
            {isAgent ? "Name, agency or area" : "Agency name or area"}
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isAgent ? "For example, Gulberg" : "For example, Clifton"}
              className={`${control} cursor-text pr-10 placeholder:font-medium placeholder:text-night/45`}
            />
            {query ? (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute bottom-2.5 right-3 flex h-8 w-8 items-center justify-center rounded-full text-night/60 hover:bg-stone hover:text-night">
                <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
              </button>
            ) : (
              <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute bottom-[18px] right-5 h-4 w-4 text-brand-600" />
            )}
          </label>
        </div>

        {/* ---------- Bharosa: 3 seedhi baatein ---------- */}
        <ul className="mt-5 grid gap-2 text-[13.5px] text-[#475467] sm:grid-cols-3">
          {[
            [faCircleCheck, `ID checked ${noun} shown first`, "text-emerald-600"],
            [faLocationDot, "See the exact areas each one covers", "text-brand-500"],
            [faComments, "Talk directly on WhatsApp", "text-[#16a34a]"],
          ].map(([icon, t, c]) => (
            <li key={t as string} className="flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 ring-1 ring-[#eaecf0]">
              <FontAwesomeIcon icon={icon as typeof faCircleCheck} className={`h-3.5 w-3.5 shrink-0 ${c as string}`} />
              {t as string}
            </li>
          ))}
        </ul>

        {/* ---------- Shehar ---------- */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[14.5px] font-semibold text-night/75">Cities:</span>
          {cities.map((c) => {
            const on = city === c.city;
            return (
              <button
                key={c.city}
                type="button"
                aria-pressed={on}
                onClick={() => setParams({ city: on ? "" : c.city, province: "", district: "" })}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-semibold transition-colors ${
                  on ? "bg-[#101828] text-white" : "bg-white text-[#344054] ring-1 ring-[#d0d5dd] hover:ring-[#98a2b3]"
                }`}
              >
                {c.name}
                <span className={on ? "text-white/70" : "text-night/50"}>{c.count}</span>
              </button>
            );
          })}
        </div>

        {/* ---------- Deals in + sort ---------- */}
        <div className="mt-6 flex flex-col gap-4 border-b border-night/12 lg:flex-row lg:items-end lg:justify-between">
          <div role="group" aria-label="Deals in" className="-mb-px flex gap-6 overflow-x-auto [scrollbar-width:none]">
            {(["", ...Object.keys(SPECIALITIES)] as (Speciality | "")[]).map((s) => (
              <button
                key={s || "any"}
                type="button"
                aria-pressed={type === s}
                onClick={() => setParams({ type: s })}
                className={`shrink-0 border-b-[3px] pb-3 text-[15px] font-semibold transition-colors ${type === s ? "border-brand-500 text-night" : "border-transparent text-night/65 hover:text-brand-700"}`}
              >
                {s ? SPECIALITIES[s].label : isAgent ? "All agents" : "All agencies"}{" "}
                <span className="font-medium text-night/50">{pool.filter((x) => !s || x.specialities.includes(s)).length}</span>
              </button>
            ))}
          </div>
          <div className="order-first flex items-center justify-between gap-4 lg:order-none lg:pb-2.5">
            <p className="text-[15px] text-night/75 lg:hidden" aria-live="polite">
              {results.length} {results.length === 1 ? one : noun}
            </p>
            <label className="flex items-center gap-2 text-[15px] text-night/70">
              Sort by
              <select value={sort} onChange={(e) => setSort(e.target.value as SortId)} className="h-9 cursor-pointer rounded-lg bg-transparent font-semibold text-night outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                {SORTS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {fallback && (
          <p className="mt-6 rounded-xl border-l-4 border-brand-500 bg-white px-5 py-4 text-[15px] leading-relaxed text-night ring-1 ring-[#e4e7ec]">
            <strong className="font-bold">
              No {noun} in {placeName} yet.
            </strong>{" "}
            Showing {noun} from other cities.{" "}
            <Link href={joinHref} className="font-semibold text-brand-700 underline underline-offset-4">
              Work in {placeName}? Join free
            </Link>
          </p>
        )}

        <div className="mb-4 mt-6 hidden items-center justify-between lg:flex">
          <p className="text-[15px] text-night/75" aria-live="polite">
            Showing <strong className="font-semibold text-night">{results.length}</strong> {results.length === 1 ? one : noun}
            {placeName && !fallback ? ` in ${placeName}` : ""}
          </p>
          {(activeCount > 0 || query) && (
            <button type="button" onClick={reset} className="text-[14.5px] font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-600">
              Clear all filters
            </button>
          )}
        </div>

        {results.length > 0 ? (
          <InView className="mt-5 grid gap-5 sm:grid-cols-2 lg:mt-0 lg:grid-cols-3">
            {results.map((item, i) => (
              <Card key={item.slug} item={item} i={i} />
            ))}
          </InView>
        ) : (
          <div className="mt-6 rounded-2xl bg-white px-6 py-14 text-center ring-1 ring-night/10">
            <p className="text-lg font-bold text-night">No {noun} match your search</p>
            <p className="mt-1 text-[15px] text-night/70">Check the spelling, or clear the filters to see everyone.</p>
            <button type="button" onClick={reset} className="mt-5 h-11 rounded-full bg-brand-500 px-6 text-[15px] font-bold text-white transition-colors hover:bg-brand-600">
              Clear all filters
            </button>
          </div>
        )}

        <p className="mt-6 text-[13.5px] leading-relaxed text-night/65">
          &ldquo;ID checked&rdquo; means our team reviewed the advertiser&apos;s identity documents. It is not a check of property ownership or title.
        </p>

        {/* ---------- Join ---------- */}
        <section className="relative isolate mt-10 overflow-hidden rounded-3xl bg-[#0f1729] text-white">
          <Image src="/images/about-hero.jpg" alt="" fill sizes="(min-width: 1280px) 1216px, 100vw" className="-z-20 object-cover object-[70%_40%]" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(15,23,41,0.97)_0%,rgba(15,23,41,0.88)_50%,rgba(15,23,41,0.35)_100%)]" />
          <div className="flex flex-col gap-6 p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="font-wide text-[1.6rem] font-semibold leading-tight sm:text-[2rem]">{isAgent ? "Are you a property agent?" : "Do you run an agency?"}</h2>
              <p className="mt-2 text-[16px] text-white/90">
                {isAgent ? "Create a free profile, add your listings and get enquiries from your city." : "Create a free profile, add your team and get enquiries from your city."}
              </p>
            </div>
            <Link
              href={joinHref}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-brand-500 px-6 text-[15px] font-bold text-white transition-colors hover:bg-brand-600 lg:self-auto"
            >
              {isAgent ? "Create free profile" : "Add your agency"}
              <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}