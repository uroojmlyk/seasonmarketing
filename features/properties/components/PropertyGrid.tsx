"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFilter,
  faXmark,
  faSpinner,
  faSliders,
} from "@fortawesome/free-solid-svg-icons";
import PropertyCard from "@/features/properties/components/PropertyCard";
import { mergeProperties } from "@/features/properties/lib/mergeProperties";
import { allProperties } from "@/lib/constants/data";
import {
  PROPERTY_CATEGORIES,
  getTypesByCategory,
  AREA_UNITS,
  BED_OPTIONS,
  BATH_OPTIONS,
} from "@/lib/constants/dropdowns";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyProperty = any;

interface PropertyGridProps {
  initialProperties?: AnyProperty[];
  dummyProperties?: AnyProperty[];
  city?: string;
  showFilters?: boolean;
}

export default function PropertyGrid({
  initialProperties = [],
  // Demo listings hamesha neeche (real listings upar). Default: site ka demo data.
  dummyProperties = allProperties,
  city,
  showFilters = true,
}: PropertyGridProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // --- Real API state ---
  const [realProperties, setRealProperties] =
    useState<AnyProperty[]>(initialProperties);
  const [loading, setLoading] = useState(initialProperties.length === 0);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // --- Filters (URL synced) ---
  const urlCategory = searchParams.get("category") ?? "all";
  const urlType = searchParams.get("type") ?? "";
  const urlPurpose = searchParams.get("purpose") ?? "";
  const urlMinPrice = searchParams.get("minPrice") ?? "";
  const urlMaxPrice = searchParams.get("maxPrice") ?? "";
  const urlBeds = searchParams.get("beds") ?? "";
  const urlBaths = searchParams.get("baths") ?? "";
  const urlAreaMin = searchParams.get("areaMin") ?? "";
  const urlAreaMax = searchParams.get("areaMax") ?? "";
  const urlAreaUnit = searchParams.get("areaUnit") ?? "";
  const urlCity = (city ?? searchParams.get("city") ?? "").trim().toLowerCase();
  const urlIntent = searchParams.get("intent") ?? "";
  const urlPromoted = searchParams.get("promoted") === "1";

  const [category, setCategory] = useState(urlCategory);
  const [type, setType] = useState(urlType);
  const [purpose, setPurpose] = useState(urlPurpose);
  const [minPrice, setMinPrice] = useState(urlMinPrice);
  const [maxPrice, setMaxPrice] = useState(urlMaxPrice);
  const [beds, setBeds] = useState(urlBeds);
  const [baths, setBaths] = useState(urlBaths);
  const [areaMin, setAreaMin] = useState(urlAreaMin);
  const [areaMax, setAreaMax] = useState(urlAreaMax);
  const [areaUnit, setAreaUnit] = useState(urlAreaUnit);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync state when URL changes (back/forward)
  useEffect(() => {
    setCategory(urlCategory);
    setType(urlType);
    setPurpose(urlPurpose);
    setMinPrice(urlMinPrice);
    setMaxPrice(urlMaxPrice);
    setBeds(urlBeds);
    setBaths(urlBaths);
    setAreaMin(urlAreaMin);
    setAreaMax(urlAreaMax);
    setAreaUnit(urlAreaUnit);
  }, [
    urlCategory,
    urlType,
    urlPurpose,
    urlMinPrice,
    urlMaxPrice,
    urlBeds,
    urlBaths,
    urlAreaMin,
    urlAreaMax,
    urlAreaUnit,
  ]);

  // Fetch real properties from API
  useEffect(() => {
    if (initialProperties.length > 0) return; // already provided by server

    const controller = new AbortController();
    (async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        params.set("scope", "public"); // login role ke bawajood public listings
        if (city) params.set("city", city);
        if (urlCategory !== "all") params.set("category", urlCategory);
        if (urlPurpose) params.set("purpose", urlPurpose);
        if (urlType) params.set("type", urlType);
        if (urlMinPrice) params.set("minPrice", urlMinPrice);
        if (urlMaxPrice) params.set("maxPrice", urlMaxPrice);
        if (urlBeds) params.set("beds", urlBeds);
        if (urlBaths) params.set("baths", urlBaths);

        const res = await fetch(`/api/properties?${params.toString()}`, {
          signal: controller.signal,
        });
        const json = await res.json();
        if (json?.success) {
          setRealProperties(json.data?.properties ?? json.data ?? []);
        } else {
          setRealProperties([]);
        }
        setFetchError(null);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setFetchError("Could not load listings. Showing demo properties.");
          setRealProperties([]);
        }
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [
    city,
    urlCategory,
    urlType,
    urlPurpose,
    urlMinPrice,
    urlMaxPrice,
    urlBeds,
    urlBaths,
    initialProperties.length,
  ]);

  // Types dropdown based on category
  const typesForCategory = useMemo(() => {
    if (category === "all") {
      // all categories ke saare types
      const all = new Set<string>();
      PROPERTY_CATEGORIES.forEach((c) => {
        getTypesByCategory(c.value).forEach((t) => all.add(t.value));
      });
      return Array.from(all).map((v) => ({ value: v, label: v }));
    }
    return getTypesByCategory(category);
  }, [category]);

  // Apply filters client-side (URL params + local state)
  const filtered = useMemo(() => {
    const merged = mergeProperties(realProperties, dummyProperties, {
      sortBy: "newest",
    });

    return merged.filter((p) => {
      // URL se aane wale city / intent / promoted filters (home page links, hero search)
      if (urlCity && String(p.city ?? "").trim().toLowerCase() !== urlCity) return false;
      if (!purpose && urlIntent === "buy" && p.purpose !== "For Sale") return false;
      if (!purpose && urlIntent === "rent" && p.purpose !== "For Rent") return false;
      if (urlPromoted && !(p.promoted || p.featured)) return false;

      if (category !== "all" && p.category !== category) return false;
      if (purpose && p.purpose !== purpose) return false;
      if (type && p.type !== type) return false;

      const price = Number(p.price) || 0;
      if (minPrice && price < Number(minPrice)) return false;
      if (maxPrice && price > Number(maxPrice)) return false;

      if (beds && Number(p.beds) < Number(beds)) return false;
      if (baths && Number(p.baths) < Number(baths)) return false;

      // Area: use areaValue if present, else parse from `area` string
      const av = Number(p.areaValue ?? parseFloat(String(p.area ?? "0")));
      if (areaMin && av < Number(areaMin)) return false;
      if (areaMax && av > Number(areaMax)) return false;
      if (areaUnit && p.areaUnit && p.areaUnit !== areaUnit) return false;

      return true;
    });
  }, [
    realProperties,
    dummyProperties,
    category,
    purpose,
    type,
    minPrice,
    maxPrice,
    beds,
    baths,
    areaMin,
    areaMax,
    areaUnit,
    urlCity,
    urlIntent,
    urlPromoted,
  ]);

  // Push filters to URL
  const applyFilters = () => {
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    if (purpose) params.set("purpose", purpose);
    if (type) params.set("type", type);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (beds) params.set("beds", beds);
    if (baths) params.set("baths", baths);
    if (areaMin) params.set("areaMin", areaMin);
    if (areaMax) params.set("areaMax", areaMax);
    if (areaUnit) params.set("areaUnit", areaUnit);

    const qs = params.toString();
    router.push(qs ? `?${qs}` : window.location.pathname, { scroll: false });
    setMobileFiltersOpen(false);
  };

  const resetFilters = () => {
    setCategory("all");
    setType("");
    setPurpose("");
    setMinPrice("");
    setMaxPrice("");
    setBeds("");
    setBaths("");
    setAreaMin("");
    setAreaMax("");
    setAreaUnit("");
    router.push(window.location.pathname, { scroll: false });
  };

  const activeFilterCount = [
    category !== "all",
    purpose,
    type,
    minPrice,
    maxPrice,
    beds,
    baths,
    areaMin,
    areaMax,
    areaUnit,
  ].filter(Boolean).length;

  const FiltersPanel = (
    <div className="space-y-5">
      {/* Category tabs */}
      <div>
        <p className="mb-2 text-xs font-black uppercase tracking-wider text-neutral-500">
          Category
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setType("");
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              category === "all"
                ? "bg-brand-500 text-white"
                : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
            }`}
          >
            All
          </button>
          {PROPERTY_CATEGORIES.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => {
                setCategory(c.value);
                setType("");
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                category === c.value
                  ? "bg-brand-500 text-white"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Purpose */}
      <div>
        <p className="mb-2 text-xs font-black uppercase tracking-wider text-neutral-500">
          Purpose
        </p>
        <div className="flex gap-1.5">
          {["For Sale", "For Rent"].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPurpose(purpose === p ? "" : p)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                purpose === p
                  ? "bg-brand-500 text-white"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Type */}
      <div>
        <label className="mb-2 block text-xs font-black uppercase tracking-wider text-neutral-500">
          Type
        </label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        >
          <option value="">All Types</option>
          {typesForCategory.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {/* Price */}
      <div>
        <p className="mb-2 text-xs font-black uppercase tracking-wider text-neutral-500">
          Price (PKR)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min"
            className="rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max"
            className="rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Beds/Baths */}
      <div>
        <p className="mb-2 text-xs font-black uppercase tracking-wider text-neutral-500">
          Beds / Baths
        </p>
        <div className="grid grid-cols-2 gap-2">
          <select
            value={beds}
            onChange={(e) => setBeds(e.target.value)}
            className="rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          >
            <option value="">Beds</option>
            {BED_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b}+
              </option>
            ))}
          </select>
          <select
            value={baths}
            onChange={(e) => setBaths(e.target.value)}
            className="rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          >
            <option value="">Baths</option>
            {BATH_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b}+
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Area */}
      <div>
        <p className="mb-2 text-xs font-black uppercase tracking-wider text-neutral-500">
          Area
        </p>
        <div className="grid grid-cols-3 gap-2">
          <input
            type="number"
            value={areaMin}
            onChange={(e) => setAreaMin(e.target.value)}
            placeholder="Min"
            className="rounded-lg border border-neutral-200 px-2 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
          <input
            type="number"
            value={areaMax}
            onChange={(e) => setAreaMax(e.target.value)}
            placeholder="Max"
            className="rounded-lg border border-neutral-200 px-2 py-2 text-sm focus:border-brand-500 focus:outline-none"
          />
          <select
            value={areaUnit}
            onChange={(e) => setAreaUnit(e.target.value)}
            className="rounded-lg border border-neutral-200 px-2 py-2 text-sm focus:border-brand-500 focus:outline-none"
          >
            <option value="">Unit</option>
            {AREA_UNITS.map((u) => (
              <option key={u.value} value={u.value}>
                {u.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <button
          type="button"
          onClick={applyFilters}
          className="flex-1 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-600"
        >
          Apply Filters
        </button>
        <button
          type="button"
          onClick={resetFilters}
          className="rounded-lg border border-neutral-200 px-4 py-2.5 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
        >
          Reset
        </button>
      </div>
    </div>
  );

  return (
    <div>
      {showFilters && (
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="text-sm text-neutral-500">
            {loading ? (
              <span className="flex items-center gap-2">
                <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
                Loading listings...
              </span>
            ) : (
              <>
                <strong className="text-ink">{filtered.length}</strong> listings
                found
              </>
            )}
          </p>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="flex items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 lg:hidden"
          >
            <FontAwesomeIcon icon={faSliders} />
            Filters
            {activeFilterCount > 0 && (
              <span className="rounded-full bg-brand-500 px-1.5 text-xs text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {showFilters && (
          <aside className="hidden lg:block">
            <div className="rounded-2xl border border-neutral-200 bg-white p-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-black text-ink">
                  <FontAwesomeIcon icon={faFilter} className="h-3.5 w-3.5" />
                  Filters
                </h3>
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs text-brand-600 hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>
              {FiltersPanel}
            </div>
          </aside>
        )}

        <div>
          {fetchError && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-700">
              {fetchError}
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-20">
              <FontAwesomeIcon
                icon={faSpinner}
                className="h-8 w-8 animate-spin text-brand-500"
              />
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
              <p className="text-lg font-bold text-ink">No properties found</p>
              <p className="mt-2 text-sm text-neutral-500">
                Filters adjust karo ya baad mein check karo.
              </p>
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-600"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => (
                <PropertyCard key={p._id ?? p.id} property={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="absolute right-0 top-0 h-full w-full max-w-sm overflow-y-auto bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-black text-ink">Filters</h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg p-2 text-neutral-500 hover:bg-neutral-100"
              >
                <FontAwesomeIcon icon={faXmark} className="h-5 w-5" />
              </button>
            </div>
            {FiltersPanel}
          </div>
        </div>
      )}
    </div>
  );
}