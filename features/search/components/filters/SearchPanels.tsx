// FILE PATH: features/search/components/filters/SearchPanels.tsx   (NEW)
// Search ke dropdowns ka andar ka hissa (Location, Property type, Price, Beds/Baths, More filters).
// HeroSearch (home, buy, rent) aur PropertyGrid (results page) dono yehi use karte hain,
// taake poori website par filters ek jaise aur professional hon.
// Filters: spec ki Appendix A (transaction, category/subtype, city, locality, price, area + unit,
// beds, baths, furnishing, parking, possession status, listing date, availability, verification).
"use client";

import { useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faLocationDot, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { AMENITIES, CITIES, PROVINCES, FURNISHING_OPTIONS, POSSESSION_OPTIONS } from "@/lib/constants/dropdowns";
import { formatPkr } from "@/lib/formatters/currency";
import { Chip, FieldLabel, inputCls } from "./FilterUI";

/* ================= Location ================= */

export const POPULAR_CITIES = ["lahore", "karachi", "islamabad", "rawalpindi", "faisalabad", "multan", "peshawar", "quetta"];

export const cityName = (v: string) => CITIES.find((c) => c.value === v)?.label ?? (v ? v.replace(/^\w/, (c) => c.toUpperCase()) : "");

export function LocationPanel({
  city,
  setCity,
  locality,
  setLocality,
  localities,
}: {
  city: string;
  setCity: (v: string) => void;
  locality?: string;
  setLocality?: (v: string) => void;
  /** Har city ke areas / societies (suggestions) */
  localities?: { name: string; city: string }[];
}) {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();

  const areaList = useMemo(() => {
    if (!localities) return [];
    return Array.from(new Set(localities.filter((l) => !city || l.city === city).map((l) => l.name))).slice(0, 40);
  }, [localities, city]);

  const cityMatches = query ? CITIES.filter((c) => c.label.toLowerCase().includes(query)) : [];
  const areaMatches = query ? areaList.filter((a) => a.toLowerCase().includes(query)).slice(0, 8) : [];

  return (
    <div className="space-y-5">
      <div className="relative">
        <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search city, area or society" className={`${inputCls} pl-10`} aria-label="Search location" />
      </div>

      {query ? (
        <div className="space-y-1">
          {cityMatches.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => {
                setCity(c.value);
                setQ("");
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-neutral-100"
            >
              <FontAwesomeIcon icon={faLocationDot} className="h-3.5 w-3.5 text-brand-500" />
              <span className="text-[15px] font-semibold text-ink">{c.label}</span>
              <span className="text-sm text-neutral-500">City</span>
            </button>
          ))}
          {setLocality &&
            areaMatches.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => {
                  setLocality(a);
                  setQ("");
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-neutral-100"
              >
                <FontAwesomeIcon icon={faLocationDot} className="h-3.5 w-3.5 text-neutral-400" />
                <span className="text-[15px] font-semibold text-ink">{a}</span>
                <span className="text-sm text-neutral-500">Area</span>
              </button>
            ))}
          {setLocality && (
            <button
              type="button"
              onClick={() => {
                setLocality(q.trim());
                setQ("");
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] font-semibold text-brand-700 hover:bg-brand-50"
            >
              <FontAwesomeIcon icon={faMagnifyingGlass} className="h-3.5 w-3.5" />
              Search for &ldquo;{q.trim()}&rdquo;
            </button>
          )}
        </div>
      ) : (
        <>
          <div>
            <FieldLabel>Popular cities</FieldLabel>
            <div className="flex flex-wrap gap-2">
              <Chip selected={!city} onClick={() => setCity("")}>
                All Pakistan
              </Chip>
              {POPULAR_CITIES.map((v) => (
                <Chip key={v} selected={city === v} onClick={() => setCity(city === v ? "" : v)}>
                  {cityName(v)}
                </Chip>
              ))}
            </div>
          </div>

          {setLocality && areaList.length > 0 && (
            <div>
              <FieldLabel>{city ? `Areas in ${cityName(city)}` : "Popular areas"}</FieldLabel>
              <div className="flex flex-wrap gap-2">
                {areaList.slice(0, 12).map((a) => (
                  <Chip key={a} selected={locality === a} onClick={() => setLocality(locality === a ? "" : a)}>
                    {a}
                  </Chip>
                ))}
              </div>
            </div>
          )}

          <div>
            <FieldLabel>All cities by province</FieldLabel>
            <div className="space-y-3">
              {PROVINCES.map((p) => {
                const list = CITIES.filter((c) => c.province === p.value);
                if (!list.length) return null;
                return (
                  <div key={p.value}>
                    <p className="mb-1 text-[13px] font-semibold text-neutral-500">{p.label}</p>
                    <div className="flex flex-wrap gap-x-1 gap-y-0.5">
                      {list.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() => setCity(c.value)}
                          className={`rounded-lg px-2.5 py-1.5 text-[15px] font-medium ${city === c.value ? "bg-brand-50 font-semibold text-brand-700" : "text-ink hover:bg-neutral-100"}`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ================= Property type ================= */

export interface TypeGroup {
  key: string;
  label: string;
  options: { value: string; label: string }[];
}

/** value format: "category:type" ("homes:" = sab homes, "" = sab kuch) */
export function TypePanel({ groups, value, onChange }: { groups: TypeGroup[]; value: string; onChange: (v: string) => void }) {
  const [cat] = value.split(":");
  const [active, setActive] = useState(cat || groups[0]?.key || "");
  const group = groups.find((g) => g.key === active) ?? groups[0];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-neutral-100 p-1">
        {groups.map((g) => (
          <button
            key={g.key}
            type="button"
            onClick={() => setActive(g.key)}
            className={`h-10 rounded-lg text-sm font-semibold transition-colors ${active === g.key ? "bg-white text-ink shadow-sm" : "text-neutral-700 hover:text-ink"}`}
          >
            {g.label}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <TypeOption selected={value === `${group.key}:`} onClick={() => onChange(value === `${group.key}:` ? "" : `${group.key}:`)} label={`All ${group.label.toLowerCase()}`} />
        {group.options.map((o) => {
          const v = `${group.key}:${o.value}`;
          return <TypeOption key={v} selected={value === v} onClick={() => onChange(value === v ? "" : v)} label={o.label} />;
        })}
      </div>
    </div>
  );
}

function TypeOption({ selected, onClick, label }: { selected: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex h-12 items-center justify-between gap-2 rounded-xl border px-3.5 text-left text-[15px] font-semibold transition-colors ${
        selected ? "border-brand-500 bg-brand-50 text-ink" : "border-neutral-200 text-ink hover:border-neutral-400"
      }`}
    >
      <span className="truncate">{label}</span>
      {selected && <FontAwesomeIcon icon={faCheck} className="h-3.5 w-3.5 shrink-0 text-brand-600" />}
    </button>
  );
}

/* ================= Price ================= */

export const BUY_PRICES = [2500000, 5000000, 7500000, 10000000, 15000000, 20000000, 30000000, 50000000, 75000000, 100000000, 200000000];
export const RENT_PRICES = [10000, 15000, 25000, 35000, 50000, 75000, 100000, 150000, 200000, 300000, 500000];

export const priceText = (min: string, max: string, rent = false) => {
  const f = (v: string) => formatPkr(Number(v));
  const suffix = rent ? " / mo" : "";
  if (min && max) return `${f(min)} to ${f(max)}${suffix}`;
  if (min) return `${f(min)}+${suffix}`;
  if (max) return `Up to ${f(max)}${suffix}`;
  return "";
};

export function PricePanel({
  rent,
  min,
  max,
  setMin,
  setMax,
}: {
  rent: boolean;
  min: string;
  max: string;
  setMin: (v: string) => void;
  setMax: (v: string) => void;
}) {
  const [side, setSide] = useState<"min" | "max">("min");
  const list = rent ? RENT_PRICES : BUY_PRICES;
  const bad = !!(min && max && Number(min) > Number(max));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {(["min", "max"] as const).map((k) => {
          const v = k === "min" ? min : max;
          return (
            <label key={k} className="block">
              <span className="mb-1.5 block text-[13px] font-bold uppercase tracking-[0.06em] text-neutral-600">{k === "min" ? "Minimum" : "Maximum"} (PKR)</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={v}
                onFocus={() => setSide(k)}
                onChange={(e) => (k === "min" ? setMin(e.target.value) : setMax(e.target.value))}
                placeholder={k === "min" ? "No min" : "No max"}
                className={`${inputCls} ${side === k ? "border-brand-500" : ""}`}
              />
              <span className="mt-1 block h-4 text-xs font-medium text-neutral-600">{v ? formatPkr(Number(v)) : ""}</span>
            </label>
          );
        })}
      </div>
      {bad && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">Minimum is higher than maximum.</p>}
      <div>
        <FieldLabel>Quick pick {side === "min" ? "minimum" : "maximum"}</FieldLabel>
        <div className="grid grid-cols-3 gap-2">
          <Chip
            selected={side === "min" ? !min : !max}
            onClick={() => {
              if (side === "min") {
                setMin("");
                setSide("max");
              } else setMax("");
            }}
          >
            Any
          </Chip>
          {list.map((p) => {
            const v = String(p);
            const sel = side === "min" ? min === v : max === v;
            const disabled = side === "max" && !!min && p < Number(min);
            return (
              <Chip
                key={p}
                selected={sel}
                className={disabled ? "pointer-events-none opacity-35" : ""}
                onClick={() => {
                  if (side === "min") {
                    setMin(v);
                    setSide("max");
                  } else setMax(v);
                }}
              >
                {formatPkr(p)}
              </Chip>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ================= Beds / Baths ================= */

export const roomsText = (beds: string, baths: string) => [beds && `${beds}+ beds`, baths && `${baths}+ baths`].filter(Boolean).join(", ");

export function RoomsPanel({ beds, setBeds, baths, setBaths }: { beds: string; setBeds: (v: string) => void; baths: string; setBaths: (v: string) => void }) {
  const row = (val: string, set: (v: string) => void, max: number) => (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
      <Chip selected={!val} onClick={() => set("")}>
        Any
      </Chip>
      {Array.from({ length: max }, (_, i) => String(i + 1)).map((n) => (
        <Chip key={n} selected={val === n} onClick={() => set(val === n ? "" : n)}>
          {n}
          {n === String(max) ? "+" : ""}
        </Chip>
      ))}
    </div>
  );
  return (
    <div className="space-y-5">
      <div>
        <FieldLabel>Bedrooms</FieldLabel>
        {row(beds, setBeds, 6)}
      </div>
      <div>
        <FieldLabel>Bathrooms</FieldLabel>
        {row(baths, setBaths, 6)}
      </div>
    </div>
  );
}

/* ================= More filters ================= */

export interface MoreValues {
  areaMin: string;
  areaMax: string;
  areaUnit: string;
  furnishing: string;
  parking: string;
  possession: string;
  added: string;
  idChecked: boolean;
  available: boolean;
  amenities: string[];
}

export const EMPTY_MORE: MoreValues = {
  areaMin: "",
  areaMax: "",
  areaUnit: "Marla",
  furnishing: "",
  parking: "",
  possession: "",
  added: "",
  idChecked: false,
  available: false,
  amenities: [],
};

export const moreCount = (m: Partial<MoreValues>) =>
  [m.areaMin, m.areaMax, m.furnishing, m.parking, m.possession, m.added].filter(Boolean).length + (m.idChecked ? 1 : 0) + (m.available ? 1 : 0) + (m.amenities?.length ?? 0);

const UNITS = ["Marla", "Kanal", "Sq. Ft.", "Sq. Yd.", "Acre"];
const LISTED = [
  { value: "1", label: "24 hours" },
  { value: "7", label: "7 days" },
  { value: "14", label: "14 days" },
  { value: "30", label: "30 days" },
];

export function MorePanel({
  values,
  set,
  rent,
  show = { furnishing: true, parking: true, possession: true, added: true, checks: true, amenities: true },
}: {
  values: MoreValues;
  set: (patch: Partial<MoreValues>) => void;
  rent: boolean;
  show?: { furnishing?: boolean; parking?: boolean; possession?: boolean; added?: boolean; checks?: boolean; amenities?: boolean };
}) {
  return (
    <div className="space-y-6">
      <div>
        <FieldLabel>Area size</FieldLabel>
        <div className="mb-3 flex flex-wrap gap-2">
          {UNITS.map((u) => (
            <Chip key={u} selected={values.areaUnit === u} onClick={() => set({ areaUnit: u })}>
              {u}
            </Chip>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input type="number" inputMode="decimal" min={0} value={values.areaMin} onChange={(e) => set({ areaMin: e.target.value })} placeholder={`Min ${values.areaUnit}`} aria-label="Minimum area" className={inputCls} />
          <input type="number" inputMode="decimal" min={0} value={values.areaMax} onChange={(e) => set({ areaMax: e.target.value })} placeholder={`Max ${values.areaUnit}`} aria-label="Maximum area" className={inputCls} />
        </div>
      </div>

      {show.furnishing && (
        <div>
          <FieldLabel>Furnishing</FieldLabel>
          <div className="flex flex-wrap gap-2">
            <Chip selected={!values.furnishing} onClick={() => set({ furnishing: "" })}>
              Any
            </Chip>
            {FURNISHING_OPTIONS.map((o) => (
              <Chip key={o.value} selected={values.furnishing === o.value} onClick={() => set({ furnishing: values.furnishing === o.value ? "" : o.value })}>
                {o.label}
              </Chip>
            ))}
          </div>
        </div>
      )}

      {show.possession && (
        <div>
          <FieldLabel>Construction status</FieldLabel>
          <div className="flex flex-wrap gap-2">
            <Chip selected={!values.possession} onClick={() => set({ possession: "" })}>
              Any
            </Chip>
            {POSSESSION_OPTIONS.map((o) => (
              <Chip key={o.value} selected={values.possession === o.value} onClick={() => set({ possession: values.possession === o.value ? "" : o.value })}>
                {o.label}
              </Chip>
            ))}
          </div>
        </div>
      )}

      {show.added && (
        <div>
          <FieldLabel>Listed in the last</FieldLabel>
          <div className="flex flex-wrap gap-2">
            <Chip selected={!values.added} onClick={() => set({ added: "" })}>
              Any time
            </Chip>
            {LISTED.map((o) => (
              <Chip key={o.value} selected={values.added === o.value} onClick={() => set({ added: values.added === o.value ? "" : o.value })}>
                {o.label}
              </Chip>
            ))}
          </div>
        </div>
      )}

      {show.amenities && (
        <div>
          <FieldLabel>Amenities</FieldLabel>
          <div className="flex flex-wrap gap-2">
            {AMENITIES.map((a) => {
              const on = values.amenities.includes(a);
              return (
                <Chip key={a} selected={on} onClick={() => set({ amenities: on ? values.amenities.filter((x) => x !== a) : [...values.amenities, a] })}>
                  {on && <FontAwesomeIcon icon={faCheck} className="h-3 w-3" />}
                  {a}
                </Chip>
              );
            })}
          </div>
        </div>
      )}

      {(show.parking || show.checks) && (
        <div>
          <FieldLabel>Must have</FieldLabel>
          <div className="space-y-2">
            {show.parking && <Toggle on={values.parking === "yes"} onChange={(v) => set({ parking: v ? "yes" : "" })} title="Parking" text="Car parking or garage" />}
            {show.checks && (
              <>
                <Toggle on={values.idChecked} onChange={(v) => set({ idChecked: v })} title="Owner identity checked" text="Our team checked the CNIC of the advertiser" />
                <Toggle on={values.available} onChange={(v) => set({ available: v })} title="Availability confirmed" text="Advertiser confirmed it is still available" />
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Toggle({ on, onChange, title, text }: { on: boolean; onChange: (v: boolean) => void; title: string; text: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={`flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left transition-colors ${on ? "border-brand-500 bg-brand-50" : "border-neutral-200 hover:border-neutral-400"}`}
    >
      <span>
        <span className="block text-[15px] font-semibold text-ink">{title}</span>
        <span className="block text-[13px] text-neutral-600">{text}</span>
      </span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? "bg-brand-500" : "bg-neutral-300"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
      </span>
    </button>
  );
}