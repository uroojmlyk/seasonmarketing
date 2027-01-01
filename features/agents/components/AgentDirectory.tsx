// FILE PATH: features/agents/components/AgentDirectory.tsx   (REPLACE)
// Agents aur Agencies, dono pages isi file se (AgencyDirectory.tsx sirf mode="agency" deti hai), magar dono ka design alag:
// - Agents: baayen kaala panel jis me poori baat ek jumle me hai ("I want to talk about ... in ..."), daayen log, ek ek kar ke.
// - Agencies: upar tasveer par sheeshe ke button (shehar, kya chahiye), neeche saaf cards, har card par do button.
// - Jahan koi na ho wahan saaf likha aata hai aur baaki sab dikhte hain.
// - "ID checked" abhi band hai (SHOW_ID_CHECK): list me abhi namoona log hain, un ki asal me jaanch nahi hui.
//   Asli agents aa jayen to isay true kar dein.
// Filters URL me rehte hain (?province=&district=&city=&type=&q=), is liye navbar ke links seedhe khulte hain.
// Neeche ke helpers (locate, inPlace, ...) navbar ka Agents menu bhi use karta hai: naam mat badlein.
"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { agents, agencies, SPECIALITIES } from "@/lib/constants/agents";
import type { DirectoryItem, Speciality } from "@/lib/constants/agents";
import { PROVINCES } from "@/lib/auth/role-fields";
import { citiesOf, districtsOf, DISTRICTS, isProvinceValue } from "@/lib/constants/pakistan-locations";
import { whatsappLink } from "@/lib/constants/season";
import { btnMain, btnSoft, chipGlass, chipRow, fieldBox, h2, pageBg, panel, PhotoTop, textLink, wrap } from "@/components/ui/PageKit";
import InView from "@/features/home/components/InView";

/** Asli, jaanche hue agents aane par true karein */
const SHOW_ID_CHECK = false;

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
    <div className={`relative shrink-0 overflow-hidden bg-ink ${className || (agent ? "h-16 w-16 rounded-full" : "aspect-[16/9] w-full")}`}>
      {failed ? (
        <span className={`absolute inset-0 flex items-center justify-center font-wide text-white ${className.includes("h-1") ? "text-xl" : "text-[4.5rem]"}`}>{initials(item.name)}</span>
      ) : (
        <Image
          src={agent ? item.image.replace("w=400", "w=800") : item.image}
          alt={agent ? item.name : `${item.name} office`}
          fill
          sizes={className.includes("h-1") ? "64px" : agent ? "(min-width: 1024px) 300px, 50vw" : "(min-width: 1024px) 620px, 100vw"}
          className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------- rows */

const dealsOf = (item: DirectoryItem) => item.specialities.map((s) => SPECIALITIES[s].label.replace("&", "and").toLowerCase()).join(", ");
const messageTo = (item: DirectoryItem) => whatsappLink(`Hi Season Marketing, I want to talk to ${item.name} in ${item.cityName}.`);
const LINK = "font-bold text-ink underline decoration-brand-500 decoration-2 underline-offset-[6px] transition-colors hover:text-brand-700";
const MAIN_BTN = "inline-flex h-12 items-center justify-center rounded-xl bg-ink px-6 text-[16px] font-bold text-white transition-colors hover:bg-brand-500";

function Checked({ item }: { item: DirectoryItem }) {
  return SHOW_ID_CHECK && item.idChecked ? <span className="absolute left-0 top-4 bg-white px-3 py-1.5 text-[13.5px] font-bold text-ink">ID checked</span> : null;
}

/** Ek agent: bari tasveer, bara naam, aur wo 3 baatein jo poochi jati hain */
function AgentRow({ item }: { item: DirectoryItem }) {
  const years = THIS_YEAR - item.since;
  const facts: [string, string][] = [
    ["Works in", item.areas.slice(0, 3).join(", ")],
    ["Deals in", dealsOf(item)],
    ["Speaks", (item.languages ?? []).join(", ")],
  ];
  return (
    <article className="rv group grid grid-cols-[118px_minmax(0,1fr)] gap-x-4 border-b border-neutral-300 py-6 sm:grid-cols-[200px_minmax(0,1fr)] sm:grid-rows-[1fr_auto] sm:gap-x-8 sm:py-8">
      <div className="relative self-start overflow-hidden rounded-xl sm:row-span-2">
        <Photo item={item} className="aspect-[4/5] w-full" />
        <Checked item={item} />
      </div>
      <div className="flex min-w-0 flex-col">
        <h2 className="font-wide text-[1.5rem] leading-[1.05] text-ink sm:text-[1.75rem]">{item.name}</h2>
        <p className="mt-1.5 text-[15px] text-neutral-700 sm:text-[17px]">
          {item.agency || "Works independently"}, {item.cityName}
        </p>
        <dl className="mt-4 grid gap-y-2 text-[15px] leading-snug sm:mt-6 sm:text-[16px]">
          {facts
            .filter((f) => f[1])
            .map(([k, v]) => (
              <div key={k} className="sm:grid sm:grid-cols-[92px_minmax(0,1fr)] sm:gap-3">
                <dt className="text-neutral-600 max-sm:sr-only">{k}</dt>
                <dd className="font-semibold text-ink first-letter:uppercase">{v}</dd>
              </div>
            ))}
          <div className="sm:grid sm:grid-cols-[92px_minmax(0,1fr)] sm:gap-3">
            <dt className="text-neutral-600 max-sm:sr-only">Experience</dt>
            <dd className="font-semibold text-ink">{years} years</dd>
          </div>
        </dl>
      </div>
      <div className="col-span-2 mt-5 flex items-center gap-6 sm:col-span-1 sm:col-start-2 sm:mt-6">
        <a href={messageTo(item)} target="_blank" rel="noopener noreferrer" aria-label={`Message ${item.name} on WhatsApp`} className={`${MAIN_BTN} max-sm:flex-1`}>
          WhatsApp
        </a>
        <Link href={item.href} prefetch={false} className={`text-[16px] ${LINK}`}>
          {item.listings > 0 ? `${item.listings} listings` : "Listings"}
        </Link>
      </div>
    </article>
  );
}

/** Ek agency ka card: tasveer, naam, ilaqa, tajurba, aur neeche do button. Tasveer aur naam dabane se bhi properties khulti hain */
function AgencyCard({ item }: { item: DirectoryItem }) {
  const years = THIS_YEAR - item.since;
  const count = item.listings > 0 ? `See ${item.listings} properties` : "See properties";
  return (
    <article className={`${panel} group flex min-w-0 flex-col overflow-hidden`}>
      <Link href={item.href} prefetch={false} className="block">
        <Photo item={item} className="aspect-[16/8] w-full" />
        <span className={`block min-w-0 p-4 pb-0 sm:p-5 sm:pb-0`}>
          <span className="block text-[19px] font-bold leading-tight text-ink group-hover:text-brand-700 lg:text-[20px]">{item.name}</span>
          <span className="mt-1 block text-[15px] leading-snug text-neutral-700">{item.cityName}</span>
          {SHOW_ID_CHECK && item.idChecked && <span className="mt-1.5 inline-block rounded-md bg-brand-50 px-2 py-0.5 text-[13.5px] font-bold text-brand-700">ID checked</span>}
        </span>
      </Link>
      <dl className="grid gap-1 px-4 pt-4 text-[15px] leading-snug sm:px-5">
        {[
          ["Areas", item.areas.slice(0, 3).join(", ")],
          ["Deals in", dealsOf(item)],
          ["Experience", `${years} years`],
        ].map(([k, v]) => (
          <div key={k} className="grid grid-cols-[84px_minmax(0,1fr)] gap-2">
            <dt className="text-neutral-600">{k}</dt>
            <dd className="font-semibold text-ink first-letter:uppercase">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto p-4 sm:p-5">
        <div className="flex gap-2">
          <a href={messageTo(item)} target="_blank" rel="noopener noreferrer" aria-label={`Message ${item.name} on WhatsApp`} className={`${btnMain} flex-1 !px-3`}>
            WhatsApp
          </a>
          <Link href={item.href} prefetch={false} className={`${btnSoft} flex-1 !px-3 !text-[15px]`}>
            {count}
          </Link>
        </div>
                  <p className="mt-3 text-center text-[15px]">
          <Link href={`/agents?city=${item.city}&q=${encodeURIComponent(item.name)}`} prefetch={false} className={textLink}>
            See their agents
          </Link>
        </p>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------- page */

export const SORTS = [
  { id: "recommended", label: "Recommended" },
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

  const [more, setMore] = useState(false);
  const FIRST = 7;
  const agentsShown = more ? results : results.slice(0, FIRST);

  const box =
    "block h-12 w-full cursor-pointer truncate rounded-xl bg-white/15 px-3.5 ring-1 ring-inset ring-white/25 text-[16px] font-semibold text-white outline-none transition-colors hover:bg-white/25 focus:ring-2 focus:ring-brand-500 disabled:cursor-not-allowed disabled:text-white/70 [&>option]:bg-white [&>option]:text-ink";

  /** Province > District > City aur naam: dono pages me yahi khane, sirf rang alag */
  const fields = (cls: string) => (
    <>
      <label>
        <span className="sr-only">Name or area</span>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={isAgent ? "Name or area" : "Agency or area"} className={`${cls} cursor-text placeholder:text-white/85`} />
      </label>
      <label>
        <span className="sr-only">Province</span>
        <select value={isProvinceValue(province) ? province : ""} onChange={(e) => setParams({ province: e.target.value, district: "", city: "" })} className={cls}>
          <option value="">All provinces</option>
          {PROVINCES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">District</span>
        <select value={district} disabled={!isProvinceValue(province)} onChange={(e) => setParams({ province, district: e.target.value, city: "" })} className={cls}>
          <option value="">{province ? "All districts" : "Province first"}</option>
          {districtsOf(province).map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </label>
      <label>
        <span className="sr-only">City</span>
        <select value={city} disabled={!district && !city} onChange={(e) => setParams({ province, district, city: e.target.value })} className={cls}>
          <option value="">{district ? "All cities" : "District first"}</option>
          {city && !citiesOf(province, district).some((c) => slug(c) === city) && <option value={city}>{cityName}</option>}
          {citiesOf(province, district).map((c) => (
            <option key={c} value={slug(c)}>
              {c}
            </option>
          ))}
        </select>
      </label>
    </>
  );

  const switcher = (dark: boolean) => (
    <nav aria-label="Agents or agencies" className="flex gap-7 text-[18px] font-bold">
      {[
        { on: isAgent, href: `/agents${tabQs}`, label: "Agents" },
        { on: !isAgent, href: `/agencies${tabQs}`, label: "Agencies" },
      ].map((t) => (
        <Link key={t.label} href={t.href} aria-current={t.on ? "page" : undefined} className={`border-b-[3px] pb-1.5 transition-colors ${t.on ? "border-brand-500" : dark ? "border-transparent text-white/80 hover:text-white" : "border-transparent text-neutral-600 hover:text-ink"}`}>
          {t.label}
        </Link>
      ))}
    </nav>
  );

  const countLine = (
    <p aria-live="polite">
      {results.length} {results.length === 1 ? one : noun}
      {(activeCount > 0 || query) && (
        <button type="button" onClick={reset} className="ml-4 font-bold underline decoration-brand-500 decoration-2 underline-offset-[5px]">
          Clear
        </button>
      )}
    </p>
  );
  const sorter = (
    <label>
      <span className="sr-only">Sort by</span>
      <select value={sort} onChange={(e) => setSort(e.target.value as SortId)} className="h-10 cursor-pointer bg-transparent font-bold text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
        {SORTS.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );

  const notice = fallback && (
    <p className="bg-neutral-100 px-6 py-5 text-[17px] leading-relaxed text-ink">
      <strong className="font-bold">
        No {noun} in {placeName} yet.
      </strong>{" "}
      Here are {noun} from other cities.{" "}
      <Link href={joinHref} className="font-bold underline decoration-brand-500 decoration-2 underline-offset-4">
        Work in {placeName}? Join free
      </Link>
    </p>
  );
  const empty = (
    <div className="py-24">
      <p className="font-wide text-[2rem] leading-tight text-ink">No {noun} match your search</p>
      <p className="mt-2 text-[17px] text-neutral-700">Check the spelling, or clear the filters to see everyone.</p>
      <button type="button" onClick={reset} className={`mt-7 ${MAIN_BTN}`}>
        Clear filters
      </button>
    </div>
  );

  /* ============================== AGENTS ============================== */
  if (isAgent)
    return (
      <div className="bg-[#f6f5f3] lg:grid lg:grid-cols-[minmax(400px,40fr)_60fr]">
        {/* Baayen: poori talash ek jumle me */}
        <div className="bg-ink text-white">
          <div className="isolate flex flex-col justify-between gap-10 px-4 pb-8 pt-[92px] sm:px-6 lg:sticky lg:top-0 lg:min-h-[calc(100svh/var(--z))] lg:pb-12 lg:pl-[max(2rem,calc((100vw/var(--z)-80rem)/2+2rem))] lg:pr-12 lg:pt-[132px]">
            <div aria-hidden="true" className="absolute inset-0 -z-20 hidden lg:block">
              <Image src="/images/islamabadhero1.jpg" alt="" fill priority sizes="(min-width:1024px) 40vw, 100vw" className="object-cover object-[50%_70%]" />
            </div>
            <div aria-hidden="true" className="absolute inset-0 -z-10 hidden bg-[linear-gradient(to_bottom,#0a0a0a_0%,rgba(10,10,10,0.94)_45%,rgba(10,10,10,0.35)_80%,rgba(10,10,10,0.75)_100%)] lg:block" />
            <div>
              {switcher(true)}
              <h1 className="mt-6 font-wide text-[clamp(1.875rem,min(3.1vw,5.8svh),2.875rem)] leading-[1.16]">
                I need an agent for{" "}
                <Pick label="What for" value={type} onChange={(v) => setParams({ type: v })}>
                  <option value="">any property</option>
                  {(Object.keys(SPECIALITIES) as Speciality[]).map((k) => (
                    <option key={k} value={k}>
                      {SPECIALITIES[k].label.replace("&", "and").toLowerCase()}
                    </option>
                  ))}
                </Pick>{" "}
                in{" "}
                <Pick label="City" value={city || (placeName ? "__" : "")} onChange={(v) => v !== "__" && setParams({ city: v, province: "", district: "" })}>
                  <option value="">any city</option>
                  {!city && placeName && <option value="__">{placeName}</option>}
                  {city && !cities.some((c) => c.city === city) && <option value={city}>{cityName}</option>}
                  {cities.map((c) => (
                    <option key={c.city} value={c.city}>
                      {c.name}
                    </option>
                  ))}
                </Pick>
              </h1>
              <p className="mt-5 max-w-sm text-[17px] leading-relaxed text-white/85">Tap the orange words to change them. Then message the agent on WhatsApp.</p>
            </div>
            <details className="group/more" open={!!(province && !city) || undefined}>
              <summary className="cursor-pointer list-none text-[16px] font-bold underline decoration-brand-500 decoration-2 underline-offset-[6px] [&::-webkit-details-marker]:hidden">Search by name or a smaller city</summary>
              <div className="mt-5 grid grid-cols-2 gap-2.5">{fields(box)}</div>
            </details>
          </div>
        </div>

        {/* Daayen: log */}
        <div className="min-w-0 px-4 pb-14 sm:px-6 lg:pb-20 lg:pl-14 lg:pr-[max(2rem,calc((100vw/var(--z)-80rem)/2+2rem))] lg:pt-[104px]">
          <div className="flex items-center justify-between gap-6 border-b-2 border-ink py-4 text-[16px] font-semibold text-ink">
            {countLine}
            {sorter}
          </div>
          {notice && <div className="mt-7">{notice}</div>}
          {results.length ? (
            <InView key={`${city}-${province}-${district}-${type}`}>
              {agentsShown.map((item) => (
                <AgentRow key={item.slug} item={item} />
              ))}
              {results.length > agentsShown.length && (
                <button type="button" onClick={() => setMore(true)} className="mt-10 h-14 w-full rounded-xl border-2 border-ink text-[17px] font-bold text-ink transition-colors hover:bg-ink hover:text-white">
                  Show {results.length - agentsShown.length} more agents
                </button>
              )}
            </InView>
          ) : (
            empty
          )}
          <div className="mt-12 rounded-xl bg-brand-50 p-6 sm:p-8">
            <h2 className="font-wide text-[1.5rem] leading-[1.15] text-ink sm:text-[2rem]">Are you an agent?</h2>
            <p className="mt-3 max-w-md text-[17px] leading-relaxed text-neutral-800">Make a free profile, add your listings and get messages from buyers near you.</p>
            <Link href={joinHref} className="mt-7 inline-flex h-14 items-center rounded-xl bg-brand-500 px-8 text-[17px] font-bold text-white transition-colors hover:bg-ink">
              Join free
            </Link>
          </div>
        </div>
      </div>
    );

  /* ============================= AGENCIES ============================= */
  const agenciesShown = more ? results : results.slice(0, 12);
  return (
    <div className={pageBg}>
      <PhotoTop image="/images/societies/park-view-city-islamabad.webp" position="50% 55%" title={placeName ? `Agencies in ${placeName}` : "Find a property agency"} text="Choose your city, then message an agency on WhatsApp.">
        <div className="mt-5">{switcher(true)}</div>
        <div className="mt-5 grid grid-cols-1 gap-4 lg:mt-7 lg:flex lg:flex-wrap lg:gap-x-14">
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold">Your city</h2>
            <div role="group" aria-label="City" className={`mt-2 ${chipRow}`}>
              {[{ city: "", name: "All" }, ...cities].map((c) => (
                <button key={c.city || "all"} type="button" aria-pressed={c.city ? city === c.city : !placeName} onClick={() => setParams({ city: c.city, province: "", district: "" })} className={chipGlass(c.city ? city === c.city : !placeName)}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold">You need</h2>
            <div role="group" aria-label="Deals in" className={`mt-2 ${chipRow}`}>
              {(["", ...Object.keys(SPECIALITIES)] as (Speciality | "")[]).map((s) => (
                <button key={s || "any"} type="button" aria-pressed={type === s} onClick={() => setParams({ type: s })} className={chipGlass(type === s)}>
                  {s ? SPECIALITIES[s].label.replace("&", "and").replace("Flats", "flats") : "Anything"}
                </button>
              ))}
            </div>
          </div>
        </div>
        <details className="mt-4" open={!!(province && !city) || !!query || undefined}>
          <summary className="inline-block cursor-pointer list-none text-[15px] font-bold underline decoration-brand-500 decoration-2 underline-offset-[6px] [&::-webkit-details-marker]:hidden">Search by name or another city</summary>
          <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">{fields(box)}</div>
        </details>
      </PhotoTop>

      <div className={`${wrap} py-8 lg:py-14`}>
        {/* ---------- Ginti + tarteeb ---------- */}
        <div className="mb-4 flex items-center justify-between gap-4 text-[16px]">
          <p aria-live="polite" className="font-bold">
            {results.length} {results.length === 1 ? one : noun}
            {(activeCount > 0 || query) && (
              <button type="button" onClick={reset} className={`ml-3 text-[15px] ${textLink}`}>
                Show all
              </button>
            )}
          </p>
          <label>
            <span className="sr-only">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as SortId)} className={`${fieldBox} !h-11 cursor-pointer !px-3 !text-[15px] font-bold`}>
              {SORTS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {fallback && (
          <p className="mb-5 rounded-2xl bg-brand-50 px-5 py-4 text-[16px] leading-relaxed ring-1 ring-brand-200">
            <strong className="font-bold">
              No {noun} in {placeName} yet.
            </strong>{" "}
            Here are {noun} from other cities.{" "}
            <Link href={joinHref} className={textLink}>
              Work in {placeName}? Join free
            </Link>
          </p>
        )}

        {results.length ? (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {agenciesShown.map((item) => (
                <AgencyCard key={item.slug} item={item} />
              ))}
            </div>
            {results.length > agenciesShown.length && (
              <div className="mt-7 text-center">
                <button type="button" onClick={() => setMore(true)} className={`${btnSoft} max-sm:w-full`}>
                  Show {results.length - agenciesShown.length} more {noun}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className={`${panel} px-5 py-12 text-center`}>
            <p className="text-[20px] font-bold">No {noun} match your search</p>
            <p className="mt-1.5 text-[16px] text-neutral-700">Check the spelling, or show everyone.</p>
            <button type="button" onClick={reset} className={`mt-5 ${btnMain}`}>
              Show all {noun}
            </button>
          </div>
        )}

        {/* ---------- Join ---------- */}
        <section className="mt-12 flex flex-col gap-5 rounded-2xl bg-brand-500 p-6 text-white sm:p-8 md:flex-row md:items-center md:justify-between lg:mt-16">
          <div>
            <h2 className={h2}>Do you have an agency?</h2>
            <p className="mt-1.5 max-w-xl text-[16px] leading-relaxed text-white lg:text-[17px]">Make a free profile, add your team and get messages from buyers near you.</p>
          </div>
          <Link href={joinHref} className={btnSoft}>
            Add your agency
          </Link>
        </section>
      </div>
    </div>
  );
}

/** Jumle ke andar badalne wala lafz: dikhne me text, asal me select (mobile ki apni list khulti hai) */
function Pick({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: ReactNode }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="inline max-w-full cursor-pointer appearance-none border-b-[3px] border-brand-500 bg-transparent p-0 font-wide text-brand-500 outline-none transition-colors [field-sizing:content] hover:border-white focus-visible:bg-white/10 [&>option]:bg-white [&>option]:font-sans [&>option]:text-[16px] [&>option]:text-ink"
    >
      {children}
    </select>
  );
}