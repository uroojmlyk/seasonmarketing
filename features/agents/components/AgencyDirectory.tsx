// FILE PATH: features/agents/components/AgencyDirectory.tsx   (NEW)
// Agencies page: jagah ke hisab se.
// - Upar: title, phir ek hi patti me Province > District > City + naam se talash.
// - Neeche: agencies shehar ke hisab se groups me (baayen shehar ka naam, daayen us ki agencies).
// - Jahan koi agency na ho wahan saaf likha aata hai aur baaki shehron wali dikhti hain (abhi data thora hai).
// Filters URL me rehte hain (?province=&district=&city=&type=), is liye navbar ke links seedhe khulte hain.
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { WhatsAppIcon } from "@/features/societies/components/SocietyUI";
import { agencies, SPECIALITIES } from "@/lib/constants/agents";
import type { DirectoryItem, Speciality } from "@/lib/constants/agents";
import { PROVINCES } from "@/lib/auth/role-fields";
import { citiesOf, districtsOf, isProvinceValue } from "@/lib/constants/pakistan-locations";
import { whatsappLink } from "@/lib/constants/season";
import { inPlace, locate, slug, SORTS, THIS_YEAR, titleOf, type SortId } from "./AgentDirectory";

const provinceLabel = (v?: string) => PROVINCES.find((p) => p.value === v)?.label ?? "";
const plural = (n: number) => (n === 1 ? "agency" : "agencies");

/** Jin shehron me agencies hain, ginti ke saath */
const CITY_COUNTS = Array.from(new Map(agencies.map((a) => [a.city, a.cityName])))
  .map(([city, name]) => ({ city, name, count: agencies.filter((a) => a.city === city).length }))
  .sort((a, b) => a.name.localeCompare(b.name));

function AgencyTile({ item }: { item: DirectoryItem }) {
  const [failed, setFailed] = useState(false);
  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-stone">
        {failed ? (
          <span className="absolute inset-0 flex items-center justify-center font-wide text-3xl font-semibold text-night/40">
            {item.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
          </span>
        ) : (
          <Image src={item.image} alt={`${item.name} office`} fill sizes="(min-width: 1024px) 440px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" onError={() => setFailed(true)} />
        )}
      </div>
      <h3 className="mt-4 text-[1.25rem] font-bold leading-tight text-night transition-colors group-hover:text-brand-700">{item.name}</h3>
      {item.idChecked && (
        <p className="mt-1.5 flex items-center gap-1.5 text-[13.5px] font-semibold text-emerald-800">
          <FontAwesomeIcon icon={faCircleCheck} className="h-3.5 w-3.5" /> ID checked
        </p>
      )}
      <dl className="mb-4 mt-3 space-y-1.5 text-[14.5px]">
        {[
          ["Areas", item.areas.join(", ")],
          ["Deals in", item.specialities.map((s) => SPECIALITIES[s].label).join(", ")],
          ["Working for", `${THIS_YEAR - item.since} years`],
          ["Team", item.teamSize ? `${item.teamSize} ${item.teamSize === 1 ? "agent" : "agents"}` : ""],
        ]
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="grid grid-cols-[92px_minmax(0,1fr)]">
              <dt className="text-night/60">{k}</dt>
              <dd className="font-medium text-night">{v}</dd>
            </div>
          ))}
      </dl>
      <div className="mt-auto flex flex-wrap gap-2">
        <a
          href={whatsappLink(`Hi Season Marketing, I want to talk to ${item.name} in ${item.cityName}.`)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Contact ${item.name} on WhatsApp`}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 text-[14px] font-bold text-white transition-colors hover:bg-brand-600"
        >
          <WhatsAppIcon className="h-4 w-4" />
          Contact
        </a>
        <Link href={item.href} className="inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-lg border border-night/25 px-4 text-[14px] font-semibold text-night transition-colors hover:border-brand-500 hover:text-brand-700">
          {item.listings > 0 ? `${item.listings} listings` : "Listings"}
        </Link>
        <Link href={`/agents?city=${item.city}&q=${encodeURIComponent(item.name)}`} className="inline-flex h-11 flex-1 items-center justify-center whitespace-nowrap rounded-lg border border-night/25 px-4 text-[14px] font-semibold text-night transition-colors hover:border-brand-500 hover:text-brand-700">
          Agents
        </Link>
      </div>
    </article>
  );
}

export default function AgencyDirectory() {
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
  const [sort, setSort] = useState<SortId>("listings");

  const setParams = (patch: Record<string, string>) => {
    const p = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) p.set(k, v);
      else p.delete(k);
    }
    const qs = p.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  const reset = () => {
    setQuery("");
    router.replace(pathname, { scroll: false });
  };

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matched = agencies.filter((x) => words.every((w) => x.searchText.includes(w)));
  const local = matched.filter((x) => inPlace(x, province, district, city));
  const fallback = !!placeName && local.length === 0 && matched.length > 0;
  const pool = fallback ? matched : local;
  const results = pool
    .filter((x) => !type || x.specialities.includes(type))
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : sort === "experience" ? a.since - b.since : b.listings - a.listings));
  const groups = CITY_COUNTS.map((c) => ({ ...c, items: results.filter((r) => r.city === c.city) })).filter((g) => g.items.length);

  const agentsQs = new URLSearchParams(Object.entries({ city, province, district }).filter(([, v]) => v)).toString();
  const joinHref = `/register?category=${encodeURIComponent("Real Estate Agency")}`;
  const cell = "block border-night/15 px-4 pb-2 pt-3 text-[13px] font-medium text-night/65 transition-colors focus-within:bg-brand-50";
  const control = "mt-0.5 block h-8 w-full bg-transparent text-[16px] font-semibold text-night outline-none disabled:cursor-not-allowed disabled:font-medium disabled:text-night/50";

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* ---------- Title + jagah ---------- */}
      <header className="bg-brand-50 pt-24 sm:pt-28">
        <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8 lg:pb-10">
          <nav aria-label="Directory" className="mt-2 flex gap-6 text-[15px] font-semibold">
            <Link href={`/agents${agentsQs ? `?${agentsQs}` : ""}`} className="pb-1 text-night/65 transition-colors hover:text-brand-700">
              Agents
            </Link>
            <span aria-current="page" className="border-b-2 border-brand-500 pb-1 text-night">
              Agencies
            </span>
          </nav>
          <h1 className="mt-5 text-balance font-wide text-[2rem] font-semibold leading-[1.06] text-night sm:text-[2.75rem]">
            Property agencies{placeName ? ` in ${placeName}` : " in Pakistan"}
          </h1>

          <div className="mt-7 grid overflow-hidden rounded-xl border border-night/25 bg-white sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.25fr]">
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
            <label className={`${cell} relative`}>
              Agency name or area
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="For example, Clifton" className={`${control} pr-8 placeholder:font-medium placeholder:text-night/50`} />
              <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute bottom-4 right-4 h-4 w-4 text-brand-600" />
            </label>
          </div>

          <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] text-night/75">
            Cities with agencies:
            {CITY_COUNTS.map((c) => (
              <button
                key={c.city}
                type="button"
                aria-pressed={city === c.city}
                onClick={() => setParams({ city: city === c.city ? "" : c.city, province: "", district: "" })}
                className={`py-1 font-semibold underline underline-offset-4 transition-colors ${city === c.city ? "text-brand-700 decoration-brand-500 decoration-2" : "text-night decoration-night/30 hover:text-brand-700 hover:decoration-brand-500"}`}
              >
                {c.name} ({c.count})
              </button>
            ))}
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ---------- Kaam ki qisam + sort ---------- */}
        <div className="flex flex-col gap-4 border-b border-night/15 pt-5 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Deals in" className="-mb-px flex gap-6 overflow-x-auto [scrollbar-width:none]">
            {(["", ...Object.keys(SPECIALITIES)] as (Speciality | "")[]).map((s) => (
              <button
                key={s || "any"}
                type="button"
                aria-pressed={type === s}
                onClick={() => setParams({ type: s })}
                className={`shrink-0 border-b-[3px] pb-3 pt-1 text-[15px] font-semibold transition-colors ${type === s ? "border-brand-500 text-night" : "border-transparent text-night/65 hover:text-brand-700"}`}
              >
                {s ? SPECIALITIES[s].label : "All agencies"} <span className="font-medium text-night/55">{pool.filter((x) => !s || x.specialities.includes(s)).length}</span>
              </button>
            ))}
          </div>
          <label className="order-first flex items-center gap-2 text-[15px] text-night/70 lg:order-none lg:pb-3">
            Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value as SortId)} className="h-9 bg-transparent font-semibold text-night outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
              {SORTS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {fallback && (
          <p className="mt-6 border-l-4 border-brand-500 bg-brand-50 px-4 py-3 text-[15px] leading-relaxed text-night">
            <strong className="font-bold">No agencies in {placeName} yet.</strong> Showing agencies from other cities.{" "}
            <Link href={joinHref} className="font-semibold text-brand-700 underline underline-offset-4">
              Run an agency in {placeName}? Join free
            </Link>
          </p>
        )}
        <p className="sr-only" aria-live="polite">
          {results.length} {plural(results.length)}
        </p>

        {/* ---------- Shehar ke hisab se ---------- */}
        {groups.map((g) => (
          <section key={g.city} aria-labelledby={`city-${g.city}`} className="grid gap-6 border-b border-night/15 py-10 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-10">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 id={`city-${g.city}`} className="font-wide text-[1.7rem] font-semibold leading-tight text-night">
                {g.name}
              </h2>
              <p className="mt-1 text-[15px] text-night/70">{provinceLabel(locate(g.city)?.province)}</p>
              <p className="mt-1 text-[15px] font-semibold text-brand-700">
                {g.items.length} {plural(g.items.length)}
              </p>
            </div>
            <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
              {g.items.map((item) => (
                <AgencyTile key={item.slug} item={item} />
              ))}
            </div>
          </section>
        ))}

        {results.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-lg font-bold text-night">No agencies match your search</p>
            <p className="mt-1 text-[15px] text-night/70">Check the spelling, or clear the filters to see everyone.</p>
            <button type="button" onClick={reset} className="mt-5 h-11 rounded-lg bg-brand-500 px-6 text-[15px] font-bold text-white transition-colors hover:bg-brand-600">
              Clear all filters
            </button>
          </div>
        )}

        <p className="mt-6 text-[13.5px] leading-relaxed text-night/65">
          &ldquo;ID checked&rdquo; means our team reviewed the advertiser&apos;s identity documents. It is not a check of property ownership or title.
        </p>

        <div className="mt-8 flex flex-col gap-5 rounded-xl bg-brand-500 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-[1.4rem] font-bold leading-tight">Do you run an agency?</h2>
            <p className="mt-1.5 text-[15.5px]">Create a free profile, add your team and get enquiries from your city.</p>
          </div>
          <Link href={joinHref} className="inline-flex h-12 shrink-0 items-center justify-center rounded-lg bg-night px-6 text-[15px] font-bold text-white transition-colors hover:bg-white hover:text-night">
            Add your agency
          </Link>
        </div>
      </div>
    </div>
  );
}