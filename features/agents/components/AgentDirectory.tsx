// FILE PATH: features/agents/components/AgentDirectory.tsx   (REPLACE)
// Agents page. (Agencies page ab AgencyDirectory.tsx se banti hai, jo yahan ke chhote helpers use karti hai.)
// - Upar: chhota header (title, ek line, Agents / Agencies tabs) aur Season Marketing ke office ki tasveer.
// - Baayen: filters (Province > District > City, speciality). Mobile par "Filters" button ke andar.
// - Daayen: list. Har agent ek row: photo, naam, ilaqe, tajurba, aur rabte ke buttons.
// - Province ya district akela chunne par bhi list filter hoti hai. Jahan koi na ho wahan saaf likha
//   aata hai aur baaki sab dikhte hain (abhi data thora hai).
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faEnvelope, faLocationDot, faMagnifyingGlass, faSliders, faXmark } from "@fortawesome/free-solid-svg-icons";
import { WhatsAppIcon } from "@/features/societies/components/SocietyUI";
import { agents, agencies, SPECIALITIES } from "@/lib/constants/agents";
import type { DirectoryItem, Speciality } from "@/lib/constants/agents";
import { PROVINCES } from "@/lib/auth/role-fields";
import { citiesOf, districtsOf, DISTRICTS, isProvinceValue } from "@/lib/constants/pakistan-locations";
import { SITE } from "@/lib/constants/site";
import { whatsappLink } from "@/lib/constants/season";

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

/* -------------------------------------------------------------------- row */

/** Photo na khule to naam ke pehle huroof */
export function Photo({ item }: { item: DirectoryItem }) {
  const [failed, setFailed] = useState(false);
  const agent = item.kind === "agent";
  return (
    <div className={`relative shrink-0 overflow-hidden rounded-lg bg-stone ${agent ? "h-24 w-20 sm:h-32 sm:w-28" : "h-20 w-24 sm:h-32 sm:w-44"}`}>
      {failed ? (
        <span className="absolute inset-0 flex items-center justify-center font-wide text-2xl font-semibold text-night/45">
          {item.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
        </span>
      ) : (
        <Image src={item.image} alt={item.name} fill sizes={agent ? "112px" : "176px"} className="object-cover" onError={() => setFailed(true)} />
      )}
    </div>
  );
}

function Row({ item }: { item: DirectoryItem }) {
  const agent = item.kind === "agent";
  const years = THIS_YEAR - item.since;
  const facts = agent
    ? [`${years} years' experience`, item.languages?.length ? `Speaks ${item.languages.join(", ")}` : ""]
    : [`${years} years in business`, item.teamSize ? `${item.teamSize} ${item.teamSize === 1 ? "agent" : "agents"}` : ""];

  return (
    <article className="group relative grid gap-4 border-b border-night/10 p-4 transition-colors duration-200 last:border-b-0 hover:bg-brand-50 sm:p-5 lg:grid-cols-[minmax(0,1fr)_190px] lg:gap-6">
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 origin-top scale-y-0 bg-brand-500 transition-transform duration-300 group-hover:scale-y-100" />
      <div className="flex min-w-0 gap-4 sm:gap-5">
        <Photo item={item} />
        <div className="min-w-0 flex-1">
          <h3 className="text-[1.15rem] font-bold leading-tight text-night transition-colors group-hover:text-brand-700 sm:text-[1.3rem]">{item.name}</h3>
          <p className="mt-1 text-[14.5px] text-night/70">{agent ? item.agency || "Independent agent" : item.specialities.map((s) => SPECIALITIES[s].label).join(", ")}</p>
          <p className="mt-2 flex items-start gap-2 text-[14.5px] text-night">
            <FontAwesomeIcon icon={faLocationDot} className="mt-1 h-3 w-3 shrink-0 text-brand-600" />
            <span>
              <strong className="font-semibold">{item.cityName}</strong>: {item.areas.join(", ")}
            </span>
          </p>
          {agent && <p className="mt-1.5 text-[14.5px] text-night/70">Deals in {item.specialities.map((s) => SPECIALITIES[s].label.toLowerCase()).join(", ")}</p>}
          <p className="mt-1.5 text-[14px] text-night/70">{facts.filter(Boolean).join(". ")}</p>
          {item.idChecked && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-emerald-800">
              <FontAwesomeIcon icon={faCircleCheck} className="h-3.5 w-3.5" /> ID checked
            </p>
          )}
        </div>
      </div>

      <div className="flex gap-2 lg:flex-col lg:justify-center">
        <a
          href={whatsappLink(`Hi Season Marketing, I want to talk to ${item.name} in ${item.cityName}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 px-3 text-[14px] font-bold text-white transition-colors hover:bg-brand-600 lg:flex-none"
        >
          <WhatsAppIcon className="h-4 w-4" />
          Contact
        </a>
        <Link href={item.href} className="inline-flex h-11 flex-1 items-center justify-center rounded-lg border border-night/25 bg-white px-3 text-[14px] font-semibold text-night transition-colors hover:border-brand-500 hover:text-brand-700 lg:flex-none">
          {item.listings > 0 ? `${item.listings} listings` : "Listings"}
        </Link>
        {agent ? (
          <a
            href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Enquiry for ${item.name}`)}`}
            aria-label={`Email about ${item.name}`}
            className="inline-flex h-11 w-11 items-center justify-center gap-2 rounded-lg text-[14px] font-semibold text-night/70 transition-colors hover:text-brand-700 lg:h-8 lg:w-auto"
          >
            <FontAwesomeIcon icon={faEnvelope} className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Email</span>
          </a>
        ) : (
          <Link href={`/agents?city=${item.city}&q=${encodeURIComponent(item.name)}`} className="inline-flex h-11 items-center justify-center px-2 text-[14px] font-semibold text-night/70 transition-colors hover:text-brand-700 lg:h-8">
            See agents
          </Link>
        )}
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------- page */

export const SORTS = [
  { id: "listings", label: "Most listings" },
  { id: "experience", label: "Most experienced" },
  { id: "name", label: "Name, A to Z" },
] as const;
export type SortId = (typeof SORTS)[number]["id"];

export const fieldCls =
  "h-12 w-full rounded-lg border border-night/25 bg-white px-3 text-[15px] text-night outline-none transition-colors hover:border-night/50 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/25 disabled:cursor-not-allowed disabled:border-night/10 disabled:bg-stone/50 disabled:text-night/45";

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
  const placeName = cityName || district || PROVINCES.find((p) => p.value === province)?.label || "";

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [sort, setSort] = useState<SortId>("listings");
  const [showFilters, setShowFilters] = useState(false);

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
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : sort === "experience" ? a.since - b.since : b.listings - a.listings));

  const activeCount = [province, district, city, type].filter(Boolean).length;
  const reset = () => {
    setQuery("");
    router.replace(pathname, { scroll: false });
  };
  const tabParams = new URLSearchParams();
  if (city) tabParams.set("city", city);
  if (province) tabParams.set("province", province);
  if (district) tabParams.set("district", district);
  const tabQs = tabParams.size ? `?${tabParams}` : "";
  const joinHref = `/register?category=${encodeURIComponent(isAgent ? "Property Dealer / Agent" : "Real Estate Agency")}`;

  return (
    <div className="min-h-screen bg-marble pb-20">
      {/* ---------- Header ---------- */}
      <header className="border-b border-night/10 bg-white pt-24 sm:pt-28">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:px-8">
          <div className="flex min-w-0 flex-col">
            <h1 className="mt-2 text-balance font-wide text-[2rem] font-semibold leading-[1.06] text-night sm:text-[2.75rem]">
              {isAgent ? "Property agents" : "Property agencies"}
              {placeName ? ` in ${placeName}` : " in Pakistan"}
            </h1>
            <p className="mt-3 max-w-lg text-[16px] leading-relaxed text-night/75">
              {isAgent ? "Choose your city, see which areas each agent covers, and contact them on WhatsApp." : "Choose your city and see what each agency deals in, then open its listings."}
            </p>
            <nav aria-label="Directory" className="mt-8 flex gap-7 lg:mt-auto lg:pt-8">
              {[
                { on: isAgent, href: `/agents${tabQs}`, label: "Agents" },
                { on: !isAgent, href: `/agencies${tabQs}`, label: "Agencies" },
              ].map((t) => (
                <Link
                  key={t.label}
                  href={t.href}
                  aria-current={t.on ? "page" : undefined}
                  className={`border-b-[3px] pb-3 text-[16px] font-bold transition-colors ${t.on ? "border-brand-500 text-night" : "border-transparent text-night/60 hover:border-brand-200 hover:text-brand-700"}`}
                >
                  {t.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="relative hidden h-[220px] overflow-hidden rounded-t-xl lg:block">
            <Image src="/images/about-hero.jpg" alt="Season Marketing office reception" fill priority sizes="440px" className="object-cover" />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:grid lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-10 lg:px-8 lg:pt-8">
        {/* ---------- Filters ---------- */}
        <aside>
          <button
            type="button"
            aria-expanded={showFilters}
            onClick={() => setShowFilters((v) => !v)}
            className="flex h-12 w-full items-center justify-center gap-2.5 rounded-lg border border-night/25 bg-white text-[15px] font-bold text-night lg:hidden"
          >
            <FontAwesomeIcon icon={faSliders} className="h-3.5 w-3.5 text-brand-600" />
            {showFilters ? "Hide filters" : activeCount ? `Filters (${activeCount} on)` : "Filters: city and speciality"}
          </button>

          <div className={`${showFilters ? "block" : "hidden"} mt-4 space-y-6 lg:sticky lg:top-28 lg:mt-0 lg:block`}>
            <fieldset className="space-y-3">
              <legend className="mb-3 text-[16px] font-bold text-night">Location</legend>
              <label className="block text-[14px] font-medium text-night/80">
                Province
                <select value={isProvinceValue(province) ? province : ""} onChange={(e) => setParams({ province: e.target.value, district: "", city: "" })} className={`${fieldCls} mt-1.5`}>
                  <option value="">All provinces</option>
                  {PROVINCES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-[14px] font-medium text-night/80">
                District
                <select value={district} disabled={!isProvinceValue(province)} onChange={(e) => setParams({ province, district: e.target.value, city: "" })} className={`${fieldCls} mt-1.5`}>
                  <option value="">{province ? "All districts" : "Choose a province first"}</option>
                  {districtsOf(province).map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </label>
              <label className="block text-[14px] font-medium text-night/80">
                City
                <select value={city} disabled={!district && !city} onChange={(e) => setParams({ province, district, city: e.target.value })} className={`${fieldCls} mt-1.5`}>
                  <option value="">{district ? "All cities" : "Choose a district first"}</option>
                  {city && !citiesOf(province, district).some((c) => slug(c) === city) && <option value={city}>{cityName}</option>}
                  {citiesOf(province, district).map((c) => (
                    <option key={c} value={slug(c)}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-[16px] font-bold text-night">Deals in</legend>
              {(["", ...Object.keys(SPECIALITIES)] as (Speciality | "")[]).map((s) => (
                <label key={s || "any"} className="flex cursor-pointer items-center gap-3 py-2 text-[15px] text-night/85 transition-colors hover:text-brand-700">
                  <input type="radio" name="speciality" checked={type === s} onChange={() => setParams({ type: s })} className="h-[18px] w-[18px] accent-brand-500" />
                  <span className="flex-1">{s ? SPECIALITIES[s].label : "Any property"}</span>
                  <span className="tabular-nums text-night/55">{pool.filter((x) => !s || x.specialities.includes(s)).length}</span>
                </label>
              ))}
            </fieldset>

            {(activeCount > 0 || query) && (
              <button type="button" onClick={reset} className="text-[15px] font-semibold text-brand-700 underline underline-offset-4 hover:text-brand-600">
                Clear all filters
              </button>
            )}
          </div>
        </aside>

        {/* ---------- List ---------- */}
        <div className="mt-5 min-w-0 lg:mt-0">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative block flex-1">
              <span className="sr-only">Search {noun}</span>
              <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-night/50" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={isAgent ? "Name, agency or area" : "Agency name or area"} className={`${fieldCls} !pl-11 !pr-11 placeholder:text-night/55`} />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-night/60 hover:text-night">
                  <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
                </button>
              )}
            </label>
            <select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as SortId)} className={`${fieldCls} sm:!w-[190px]`}>
              {SORTS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {fallback && (
            <p className="mt-4 border-l-4 border-brand-500 bg-brand-50 px-4 py-3 text-[15px] leading-relaxed text-night">
              <strong className="font-bold">
                No {noun} in {placeName} yet.
              </strong>{" "}
              Showing {noun} from other cities.{" "}
              <Link href={joinHref} className="font-semibold text-brand-700 underline underline-offset-4">
                Work in {placeName}? Join free
              </Link>
            </p>
          )}

          <p className="mb-3 mt-5 text-[15px] text-night/75" aria-live="polite">
            {results.length} {results.length === 1 ? one : noun}
            {placeName && !fallback ? ` in ${placeName}` : ""}
          </p>

          {results.length > 0 ? (
            <div className="overflow-hidden rounded-xl border border-night/15 bg-white">
              {results.map((item) => (
                <Row key={item.slug} item={item} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-night/15 bg-white px-6 py-14 text-center">
              <p className="text-lg font-bold text-night">No {noun} match your search</p>
              <p className="mt-1 text-[15px] text-night/70">Check the spelling, or clear the filters to see everyone.</p>
              <button type="button" onClick={reset} className="mt-5 h-11 rounded-lg bg-brand-500 px-6 text-[15px] font-bold text-white transition-colors hover:bg-brand-600">
                Clear all filters
              </button>
            </div>
          )}

          <p className="mt-4 text-[13.5px] leading-relaxed text-night/65">
            &ldquo;ID checked&rdquo; means our team reviewed the advertiser&apos;s identity documents. It is not a check of property ownership or title.
          </p>

          <div className="mt-10 flex flex-col gap-5 rounded-xl bg-brand-500 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h2 className="text-[1.4rem] font-bold leading-tight">{isAgent ? "Are you a property agent?" : "Do you run an agency?"}</h2>
              <p className="mt-1.5 text-[15.5px]">Create a free profile, add your listings and get enquiries.</p>
            </div>
            <Link href={joinHref} className="inline-flex h-12 shrink-0 items-center justify-center rounded-lg bg-night px-6 text-[15px] font-bold text-white transition-colors hover:bg-white hover:text-night">
              Create free profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}