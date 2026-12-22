// FILE PATH: features/search/components/HeroSearch.tsx   (REPLACE)
// Main property search (home hero, buy aur rent pages). Ek aam insaan ke liye seedha tareeqa:
//   1) Buy / Rent / Projects chuno
//   2) "Where?" me city ya area chuno  ->  Search
//   3) (Optional) neeche ke chhote filters: Type, Price, Beds, Filters (mobile par Beds "Filters" ke andar)
// Har filter ek professional dropdown hai: desktop par popover, mobile par neeche se bottom sheet.
// URL params results page (PropertyGrid) ke filters se match karte hain, is liye sab filters kaam karte hain.
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBed,
  faCity,
  faHouse,
  faKey,
  faLocationDot,
  faMagnifyingGlass,
  faMapLocationDot,
  faMoneyBillWave,
  faRotateLeft,
  faSliders,
} from "@fortawesome/free-solid-svg-icons";
import type { Intent } from "@/lib/constants/search";
import { allProperties } from "@/lib/constants/data";
import { FilterPopover, Segmented, useFilterMenus } from "./filters/FilterUI";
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
  compact = false,
  tone = "light",
}: {
  defaultTab?: Intent;
  /** Chhota size (home hero): kam unchai, taake peeche ki buildings nazar aayen */
  compact?: boolean;
  /** "dark": home hero par andhera glass panel, hero ke rang se match */
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  const size = compact ? "sm" : "md";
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

  return (
    <div
      className={`w-full text-left ${compact ? "rounded-2xl p-2.5" : "rounded-[22px] p-3 sm:p-4"} ${
        dark
          ? "bg-[linear-gradient(180deg,rgba(18,18,18,0.72),rgba(10,10,10,0.82))] text-white shadow-[0_30px_80px_-25px_rgba(0,0,0,0.8)] ring-1 ring-white/15 backdrop-blur-xl"
          : "bg-white text-ink shadow-[0_30px_80px_-25px_rgba(0,0,0,0.6)] ring-1 ring-black/5"
      }`}
    >
      {/* 1. Kya chahiye? */}
      <div className="flex items-center justify-between gap-2">
        <Segmented<Intent>
          value={tab}
          onChange={pickTab}
          dark={dark}
          size={size}
          options={[
            { value: "buy", label: "Buy", icon: faHouse },
            { value: "rent", label: "Rent", icon: faKey },
            { value: "project", label: "Projects", icon: faCity },
          ]}
        />
        <button
          type="button"
          onClick={handleMap}
          className={`hidden h-9 items-center gap-2 rounded-full px-3 text-sm font-semibold transition-colors sm:inline-flex ${dark ? "text-white hover:bg-white/10" : "text-ink hover:bg-neutral-100"}`}
        >
          <FontAwesomeIcon icon={faMapLocationDot} className="h-3.5 w-3.5 text-brand-500" />
          Map view
        </button>
      </div>

      <form onSubmit={handleSearch} noValidate>
        {/* 2. Kahan? + Search */}
        <div className={`flex items-stretch gap-2 ${compact ? "mt-2" : "mt-3"}`}>
          <div className="min-w-0 flex-1">
            <FilterPopover
              {...bind("loc")}
              variant="search"
              size={size}
              tone={tone}
              label="Where"
              icon={faLocationDot}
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
          <button
            type="submit"
            aria-label="Search"
            className={`inline-flex shrink-0 items-center justify-center gap-2 bg-brand-500 font-bold text-white transition-colors hover:bg-brand-600 ${
              compact ? "h-11 rounded-lg px-4 text-sm" : "h-14 rounded-xl px-5 text-base shadow-lg shadow-brand-500/30 sm:px-7"
            }`}
          >
            <FontAwesomeIcon icon={faMagnifyingGlass} className="h-4 w-4" />
            <span className="hidden sm:inline">Search</span>
          </button>
        </div>

        {/* 3. Optional filters */}
        <div className={`flex items-center overflow-x-auto [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden ${compact ? "-mx-2.5 mt-2 gap-1.5 px-2.5" : "-mx-3 mt-3 gap-2 px-3 pb-0.5"}`}>
          {!project && (
            <FilterPopover {...bind("type")} variant="pill" size={size} tone={tone} label="Property type" shortLabel="Type" icon={faHouse} placeholder="Property type" value={typeText(category)} title="Property type" width={420} onClear={() => setCategory("")}>
              <TypePanel groups={TYPE_GROUPS} value={category} onChange={setCategory} />
            </FilterPopover>
          )}
          <FilterPopover
            {...bind("price")}
            variant="pill" size={size} tone={tone}
            label={rent ? "Rent" : "Price"}
            icon={faMoneyBillWave}
            placeholder="Price"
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
          {!project && (
            <FilterPopover
              {...bind("rooms")}
              variant="pill" size={size} tone={tone}
              wrapperClassName="hidden sm:block"
              label="Beds"
              icon={faBed}
              placeholder="Beds & baths"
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
          )}
          <FilterPopover
            {...bind("more")}
            variant="pill" size={size} tone={tone}
            label="Filters"
            icon={faSliders}
            placeholder="Filters"
            badge={extra + (beds || baths ? 1 : 0)}
            title="All filters"
            width={500}
            onClear={() => {
              setMoreState(EMPTY_MORE);
              setBeds("");
              setBaths("");
            }}
          >
            {/* Mobile par Beds ka alag button nahi, is liye yahan */}
            {!project && (
              <div className="mb-6 border-b border-neutral-100 pb-6 sm:hidden">
                <RoomsPanel beds={beds} setBeds={setBeds} baths={baths} setBaths={setBaths} />
              </div>
            )}
            <MorePanel values={more} set={setMore} rent={rent} />
          </FilterPopover>
          {anyFilter && (
            <button
              type="button"
              onClick={clearFilters}
              className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3 font-semibold ${compact ? "text-[13px] sm:h-8" : "text-sm sm:h-11"} ${dark ? "text-brand-400 hover:bg-white/10" : "text-brand-700 hover:bg-brand-50"}`}
            >
              <FontAwesomeIcon icon={faRotateLeft} className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>

        {error && (
          <p role="alert" className={`mt-3 rounded-lg border px-3 py-2 text-sm font-medium ${dark ? "border-red-400/40 bg-red-500/15 text-red-200" : "border-red-200 bg-red-50 text-red-700"}`}>
            {error}
          </p>
        )}
      </form>
    </div>
  );
}