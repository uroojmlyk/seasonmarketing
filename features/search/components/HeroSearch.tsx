// FILE PATH: features/search/components/HeroSearch.tsx   (REPLACE)
// Main property search (home hero, buy aur rent pages). Ek aam insaan ke liye seedha tareeqa:
//   1) Buy / Rent / Projects chuno
//   2) "Where?" me city ya area chuno  ->  Search
//   3) (Optional) usi patti me Type, Price, Beds, More (mobile par Beds "More" ke andar)
// Koi icon nahi: saaf likhe hue lafz. Kaale background par rakhein (tabs safed hain).
// Har filter ek professional dropdown hai: desktop par popover, mobile par neeche se bottom sheet.
// URL params results page (PropertyGrid) ke filters se match karte hain, is liye sab filters kaam karte hain.
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Intent } from "@/lib/constants/search";
import { allProperties } from "@/lib/constants/data";
import { glassMove } from "@/components/ui/glass";
import { FilterPopover, useFilterMenus } from "./filters/FilterUI";
import {
  EMPTY_MORE,
  LocationPanel,
  MorePanel,
  PricePanel,
  RoomsPanel,
  TypePanel,
  cityName,
  moreCount,
  priceText,
  roomsText,
  type MoreValues,
  type TypeGroup,
} from "./filters/SearchPanels";

// Type values pehle jaise (results page hyphen / underscore dono match karta hai)
const TYPE_GROUPS: TypeGroup[] = [
  {
    key: "homes",
    label: "Homes",
    options: [
      { value: "house", label: "House" },
      { value: "flat", label: "Flat" },
      { value: "upper-portion", label: "Upper portion" },
      { value: "lower-portion", label: "Lower portion" },
      { value: "farm-house", label: "Farm house" },
      { value: "penthouse", label: "Penthouse" },
      { value: "room", label: "Room" },
    ],
  },
  {
    key: "plots",
    label: "Plots",
    options: [
      { value: "residential-plot", label: "Residential plot" },
      { value: "commercial-plot", label: "Commercial plot" },
    ],
  },
  {
    key: "commercial",
    label: "Commercial",
    options: [
      { value: "shop", label: "Shop" },
      { value: "office", label: "Office" },
    ],
  },
];

const typeText = (v: string) => {
  if (!v) return "";
  const [cat, type] = v.split(":");
  const g = TYPE_GROUPS.find((x) => x.key === cat);
  if (!g) return "";
  if (!type) return `All ${g.label.toLowerCase()}`;
  return g.options.find((o) => o.value === type)?.label ?? type;
};

const LOCALITIES = Array.from(new Map(allProperties.map((p) => [p.location, { name: p.location.split(",")[0].trim(), city: p.city }])).values());

export default function HeroSearch({
  defaultTab = "buy",
  tone = "light",
  stacked = false,
}: {
  defaultTab?: Intent;
  /** Purana size (ab har jagah ek hi patti hai) */
  compact?: boolean;
  /** "dark": khulne wala panel andhera (home hero) */
  tone?: "light" | "dark";
  /** Home hero: baayen taraf teen qataron wala chhota form (lambi patti nahi) */
  stacked?: boolean;
}) {
  const router = useRouter();
  const { bind, setOpenId } = useFilterMenus();
  const [tab, setTab] = useState<Intent>(defaultTab);

  const [city, setCity] = useState("");
  const [locality, setLocality] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [beds, setBeds] = useState("");
  const [baths, setBaths] = useState("");
  const [more, setMoreState] = useState<MoreValues>(EMPTY_MORE);
  const [error, setError] = useState("");

  const setMore = (patch: Partial<MoreValues>) => setMoreState((m) => ({ ...m, ...patch }));
  const rent = tab === "rent";
  const project = tab === "project";
  const extra = moreCount(more);
  const anyFilter = !!(category || minPrice || maxPrice || beds || baths || extra);

  const locationText = useMemo(() => [locality, cityName(city)].filter(Boolean).join(", "), [city, locality]);

  const pickTab = (t: Intent) => {
    setTab(t);
    setMinPrice("");
    setMaxPrice("");
    setOpenId(null);
  };

  const clearFilters = () => {
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setBeds("");
    setBaths("");
    setMoreState(EMPTY_MORE);
    setError("");
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setOpenId(null);
    if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
      setError("Minimum price is higher than the maximum. Please fix the price.");
      return;
    }
    if (more.areaMin && more.areaMax && Number(more.areaMin) > Number(more.areaMax)) {
      setError("Minimum size is higher than the maximum.");
      return;
    }
    setError("");

    const p = new URLSearchParams();
    const add = (k: string, v: string) => v.trim() && p.set(k, v.trim());
    p.set("intent", tab);
    add("city", city);
    add("locality", locality);
    if (!project) {
      const [cat, type] = category.split(":");
      add("category", cat ?? "");
      add("type", type ?? "");
      add("beds", beds);
      add("baths", baths);
    }
    add("minPrice", minPrice);
    add("maxPrice", maxPrice);
    if (more.areaMin || more.areaMax) {
      add("areaMin", more.areaMin);
      add("areaMax", more.areaMax);
      p.set("areaUnit", more.areaUnit);
    }
    add("furnishing", more.furnishing);
    add("parking", more.parking);
    add("possession", more.possession);
    add("added", more.added);
    if (more.idChecked) p.set("idChecked", "1");
    if (more.available) p.set("available", "confirmed");
    if (more.amenities.length) p.set("amenities", more.amenities.join(","));

    router.push(`/properties?${p.toString()}`);
  };

  const handleMap = () => {
    const p = new URLSearchParams();
    p.set("intent", rent ? "rent" : "buy");
    if (city) p.set("city", city);
    if (locality.trim()) p.set("q", locality.trim());
    router.push(`/map-search?${p.toString()}`);
  };

  const tabs: { value: Intent; label: string }[] = [
    { value: "buy", label: "Buy" },
    { value: "rent", label: "Rent" },
    { value: "project", label: "Projects" },
  ];

  return (
    <div className="w-full text-left">
      {/* 1. Kya chahiye? Saada likhe hue tabs (kaale background par) */}
      <div className={`flex items-end justify-between gap-4 text-white ${stacked ? "mb-2.5" : ""}`}>
        <div role="tablist" aria-label="What do you want?" className={stacked ? "flex gap-5" : "flex gap-6 sm:gap-9"}>
          {tabs.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={tab === t.value}
              onClick={() => pickTab(t.value)}
              className={`font-bold transition-colors duration-300 ${stacked ? "border-b-2 pb-1.5 text-[15.5px]" : "border-b-[3px] pb-2.5 text-[18px] sm:text-[20px]"} ${tab === t.value ? "border-brand-500" : "border-transparent text-white/75 hover:text-white"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button type="button" onClick={handleMap} className={`font-semibold text-white underline decoration-white/40 underline-offset-[6px] transition-colors hover:decoration-brand-500 ${stacked ? "pb-2 text-[14px]" : "pb-3 text-[15px] sm:text-[17px]"}`}>
          Search on map
        </button>
      </div>

      {/* 2. Ek hi safed patti: kahan, kya, kitne me, Search */}
      <form onSubmit={handleSearch} noValidate>
        <div
          onPointerMove={stacked ? glassMove : undefined}
          className={`grid overflow-hidden ${stacked ? "glass glass-live rounded-2xl [&>div]:border-white/15" : "rounded-lg bg-white text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)] [&>div]:border-neutral-200"} ${
            stacked
              ? "grid-cols-2 sm:grid-cols-6"
              : `grid-cols-2 lg:divide-x lg:divide-neutral-200 ${project ? "lg:grid-cols-[1.8fr_1fr_1fr_auto]" : "lg:grid-cols-[1.7fr_1.1fr_1fr_1.1fr_0.9fr_auto]"}`
          }`}
        >
          <div className={`col-span-2 min-w-0 border-b ${stacked ? "sm:col-span-6" : "lg:col-span-1 lg:border-b-0"}`}>
            <FilterPopover
              {...bind("loc")}
              variant="field"
              glass={stacked}
              tone={tone}
              label="Where"
              placeholder="City, area or society"
              value={locationText}
              title="Where do you want to live?"
              width={480}
              onClear={() => {
                setCity("");
                setLocality("");
              }}
            >
              <LocationPanel
                city={city}
                setCity={(v) => {
                  setCity(v);
                  setLocality("");
                }}
                locality={locality}
                setLocality={setLocality}
                localities={LOCALITIES}
              />
            </FilterPopover>
          </div>
          {!project && (
            <div className={`min-w-0 border-b border-r ${stacked ? "sm:col-span-2" : "lg:border-b-0"}`}>
              <FilterPopover {...bind("type")} variant="field" glass={stacked} tone={tone} label="Type" placeholder="Any type" value={typeText(category)} title="Property type" width={420} onClear={() => setCategory("")}>
                <TypePanel
                  groups={TYPE_GROUPS}
                  value={category}
                  onChange={(v) => {
                    setCategory(v);
                    // Qism chun li to list khud band: ek tap kam
                    if (stacked && v) bind("type").onOpenChange(false);
                  }}
                />
              </FilterPopover>
            </div>
          )}
          <div className={`min-w-0 border-b ${stacked ? (project ? "border-r sm:col-span-3" : "sm:col-span-2 sm:border-r") : `lg:border-b-0 ${project ? "border-r" : ""}`}`}>
            <FilterPopover
              {...bind("price")}
              variant="field"
              glass={stacked}
              tone={tone}
              label={rent ? "Rent" : "Price"}
              placeholder="Any price"
              value={priceText(minPrice, maxPrice, rent)}
              title={rent ? "Monthly rent (PKR)" : "Price range (PKR)"}
              width={420}
              onClear={() => {
                setMinPrice("");
                setMaxPrice("");
              }}
            >
              <PricePanel rent={rent} min={minPrice} max={maxPrice} setMin={setMinPrice} setMax={setMaxPrice} />
            </FilterPopover>
          </div>
          {!project && (
            <div className={stacked ? "hidden min-w-0 border-b sm:col-span-2 sm:block" : "hidden min-w-0 lg:block"}>
              <FilterPopover
                {...bind("rooms")}
                variant="field"
                glass={stacked}
                tone={tone}
                label="Beds and baths"
                placeholder="Any"
                value={roomsText(beds, baths)}
                title="Bedrooms and bathrooms"
                width={420}
                onClear={() => {
                  setBeds("");
                  setBaths("");
                }}
              >
                <RoomsPanel beds={beds} setBeds={setBeds} baths={baths} setBaths={setBaths} />
              </FilterPopover>
            </div>
          )}
          <div className={`min-w-0 border-b ${stacked ? (project ? "sm:col-span-3" : "col-span-2 sm:border-b-0") : `lg:border-b-0 ${project ? "" : "col-span-2 max-lg:[&>*]:min-h-0 lg:col-span-1"}`}`}>
            <FilterPopover
              {...bind("more")}
              variant="field"
              glass={stacked}
              tone={tone}
              label="More"
              placeholder="All filters"
              badge={extra + (beds || baths ? 1 : 0)}
              title="All filters"
              width={500}
              onClear={() => {
                setMoreState(EMPTY_MORE);
                setBeds("");
                setBaths("");
              }}
            >
              {/* Mobile par Beds ka alag khana nahi, is liye yahan */}
              {!project && (
                <div className={`mb-6 border-b border-neutral-100 pb-6 ${stacked ? "sm:hidden" : "lg:hidden"}`}>
                  <RoomsPanel beds={beds} setBeds={setBeds} baths={baths} setBaths={setBaths} />
                </div>
              )}
              <MorePanel values={more} set={setMore} rent={rent} />
            </FilterPopover>
          </div>
          <button type="submit" className={`col-span-2 bg-brand-500 font-bold text-white transition-colors duration-300 ${stacked ? "min-h-[46px] px-6 text-[15.5px] hover:bg-brand-600" : "min-h-[60px] px-9 text-[18px] hover:bg-ink"} ${stacked ? (project ? "sm:col-span-6" : "sm:col-span-4") : "lg:col-span-1"}`}>
            Search
          </button>
        </div>

        {(anyFilter || error) && (
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px] text-white">
            {error && (
              <p role="alert" className="rounded bg-red-700 px-3 py-1.5 font-semibold">
                {error}
              </p>
            )}
            {anyFilter && (
              <button type="button" onClick={clearFilters} className="font-semibold underline underline-offset-4 hover:text-brand-400">
                Clear filters
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  );
}