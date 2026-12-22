// FILE PATH: features/properties/components/PropertyGrid.tsx   (REPLACE)
// Results page ki listings + filters.
// Filters ab upar ek sticky bar me hain (sidebar ki jagah), wahi professional dropdowns jo home search me hain:
// Sale/Rent, Property type, Price, Beds & baths, Size. Desktop par popover, mobile par bottom sheet.
// Filter badalte hi results update (URL ke saath). URL ke baqi params (intent, city, locality) ab nahi mitte.
// Data fetch aur filtering ka logic pehle jaisa.
"use client";

import { matchesPossession } from "@/lib/constants/listing-options";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBed, faHouse, faLocationDot, faMoneyBillWave, faRotateLeft, faSliders, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { FilterPopover, Segmented, useFilterMenus } from "@/features/search/components/filters/FilterUI";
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
} from "@/features/search/components/filters/SearchPanels";
import PropertyCard from "@/features/properties/components/PropertyCard";
import { mergeProperties } from "@/features/properties/lib/mergeProperties";
import { allProperties } from "@/lib/constants/data";
import { PROPERTY_CATEGORIES, getTypesByCategory } from "@/lib/constants/dropdowns";

// Type / furnishing jaisi values ko ek jaisa banao ("Upper Portion", "upper_portion", "upper-portion" sab barabar)
const norm = (v: unknown) =>
  String(v ?? "")
    .toLowerCase()
    .trim()
    .replace(/[\s_-]+/g, "-");

const LOCALITIES = Array.from(new Map(allProperties.map((p) => [p.location, { name: p.location.split(",")[0].trim(), city: p.city }])).values());

const TYPE_GROUPS: TypeGroup[] = PROPERTY_CATEGORIES.map((c) => ({ key: c.value, label: c.label, options: getTypesByCategory(c.value) }));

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
  // Extra filters (seedha URL se; inka apna state nahi)
  const urlLocality = (searchParams.get("locality") ?? "").trim();
  const urlFurnishing = searchParams.get("furnishing") ?? "";
  const urlPossession = searchParams.get("possession") ?? "";
  const urlParking = searchParams.get("parking") ?? "";
  const urlAdded = searchParams.get("added") ?? "";
  const urlIdChecked = searchParams.get("idChecked") === "1";
  const urlAvailable = searchParams.get("available") ?? "";
  const urlAmenities = searchParams.get("amenities") ?? "";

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
  const { bind, setOpenId } = useFilterMenus();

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
        // DB me type underscore ke saath hai ("upper_portion"), search hyphen bhejta hai
        if (urlType) params.set("type", urlType.replace(/-/g, "_"));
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

  const wantedAmenities = useMemo(
    () =>
      urlAmenities
        .split(",")
        .map((a) => a.trim().toLowerCase())
        .filter(Boolean),
    [urlAmenities]
  );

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
      if (type && norm(p.type) !== norm(type)) return false;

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

      // Location: area / society / address me dhoondo
      if (urlLocality) {
        const hay = [p.locality, p.society, p.location, p.title].filter(Boolean).join(" ").toLowerCase();
        if (!hay.includes(urlLocality.toLowerCase())) return false;
      }
      // Furnishing / construction status (jin listings me ye info nahi, wo nahi aatin)
      if (urlFurnishing && norm(p.furnishing) !== norm(urlFurnishing)) return false;
      if (urlPossession && !matchesPossession(p, urlPossession)) return false;
      const amen: string[] = Array.isArray(p.amenities) ? p.amenities.map((a: string) => a.toLowerCase()) : [];
      if (urlParking && !amen.some((a) => a.includes("parking") || a.includes("garage"))) return false;
      if (wantedAmenities.length && !wantedAmenities.every((w) => amen.includes(w))) return false;
      // Kitne din pehle list hui
      if (urlAdded) {
        const t = new Date(p.createdAt ?? 0).getTime();
        if (!t || Date.now() - t > Number(urlAdded) * 86400000) return false;
      }
      // Owner ki pehchan check: approved asli listing (documents ke baghair admin tak nahi jati)
      if (urlIdChecked && !(p._isReal && !p.isDummy) && !p.ownerVerified) return false;
      // Availability confirm
      if (urlAvailable === "confirmed") {
        const re = p.lastReconfirmedAt ? Date.now() - new Date(p.lastReconfirmedAt).getTime() < 30 * 86400000 : false;
        if (p.availability !== "confirmed" && !re) return false;
      }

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
    urlLocality,
    urlFurnishing,
    urlPossession,
    urlParking,
    urlAdded,
    urlIdChecked,
    urlAvailable,
    wantedAmenities,
  ]);

  // Filters URL me (intent / city / locality jaise baqi params rehte hain)
  type FilterState = {
    category: string;
    purpose: string;
    type: string;
    minPrice: string;
    maxPrice: string;
    beds: string;
    baths: string;
    areaMin: string;
    areaMax: string;
    areaUnit: string;
  };
  const current: FilterState = { category, purpose, type, minPrice, maxPrice, beds, baths, areaMin, areaMax, areaUnit };

  const pushFilters = (f: FilterState) => {
    const params = new URLSearchParams(searchParams.toString());
    const put = (k: string, v: string) => (v ? params.set(k, v) : params.delete(k));
    put("category", f.category !== "all" ? f.category : "");
    put("purpose", f.purpose);
    put("type", f.type);
    put("minPrice", f.minPrice);
    put("maxPrice", f.maxPrice);
    put("beds", f.beds);
    put("baths", f.baths);
    put("areaMin", f.areaMin);
    put("areaMax", f.areaMax);
    put("areaUnit", f.areaMin || f.areaMax ? f.areaUnit : "");
    // Sale/Rent khud chuna to purana intent hatao, warna dono takra sakte hain
    if (f.purpose) params.delete("intent");
    const qs = params.toString();
    router.push(qs ? `?${qs}` : window.location.pathname, { scroll: false });
  };

  const update = (patch: Partial<FilterState>) => {
    const next = { ...current, ...patch };
    if (patch.category !== undefined) setCategory(next.category);
    if (patch.type !== undefined) setType(next.type);
    if (patch.purpose !== undefined) setPurpose(next.purpose);
    if (patch.minPrice !== undefined) setMinPrice(next.minPrice);
    if (patch.maxPrice !== undefined) setMaxPrice(next.maxPrice);
    if (patch.beds !== undefined) setBeds(next.beds);
    if (patch.baths !== undefined) setBaths(next.baths);
    if (patch.areaMin !== undefined) setAreaMin(next.areaMin);
    if (patch.areaMax !== undefined) setAreaMax(next.areaMax);
    if (patch.areaUnit !== undefined) setAreaUnit(next.areaUnit);
    pushFilters(next);
  };

  // URL ke extra params seedha badlo (furnishing, locality wagaira)
  const setParams = (patch: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(patch).forEach(([k, v]) => (v ? params.set(k, v) : params.delete(k)));
    const qs = params.toString();
    router.push(qs ? `?${qs}` : window.location.pathname, { scroll: false });
  };

  const EXTRA_KEYS = ["locality", "furnishing", "possession", "parking", "added", "idChecked", "available", "amenities"];

  const resetFilters = () => {
    setOpenId(null);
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
    const params = new URLSearchParams(searchParams.toString());
    ["category", "type", "purpose", "minPrice", "maxPrice", "beds", "baths", "areaMin", "areaMax", "areaUnit", ...EXTRA_KEYS].forEach((k) => params.delete(k));
    const qs = params.toString();
    router.push(qs ? `?${qs}` : window.location.pathname, { scroll: false });
  };

  // More filters panel ki values (size state se, baqi URL se)
  const moreValues: MoreValues = {
    ...EMPTY_MORE,
    areaMin,
    areaMax,
    areaUnit: areaUnit || "Marla",
    furnishing: urlFurnishing,
    parking: urlParking,
    possession: urlPossession,
    added: urlAdded,
    idChecked: urlIdChecked,
    available: urlAvailable === "confirmed",
    amenities: urlAmenities ? urlAmenities.split(",").filter(Boolean) : [],
  };
  const setMoreValues = (p: Partial<MoreValues>) => {
    if (p.areaMin !== undefined || p.areaMax !== undefined || p.areaUnit !== undefined) {
      update({ areaMin: p.areaMin ?? areaMin, areaMax: p.areaMax ?? areaMax, areaUnit: p.areaUnit ?? (areaUnit || "Marla") });
      return;
    }
    const patch: Record<string, string> = {};
    if (p.furnishing !== undefined) patch.furnishing = p.furnishing;
    if (p.parking !== undefined) patch.parking = p.parking;
    if (p.possession !== undefined) patch.possession = p.possession;
    if (p.added !== undefined) patch.added = p.added;
    if (p.idChecked !== undefined) patch.idChecked = p.idChecked ? "1" : "";
    if (p.available !== undefined) patch.available = p.available ? "confirmed" : "";
    if (p.amenities !== undefined) patch.amenities = p.amenities.join(",");
    setParams(patch);
  };
  const extraCount = moreCount(moreValues);
  const lockedCity = (city ?? "").trim();
  const locCity = lockedCity || searchParams.get("city") || "";
  const locationLabel = [urlLocality, lockedCity ? "" : cityName(locCity)].filter(Boolean).join(", ");

  const activeFilterCount = [category !== "all", purpose, type, minPrice, maxPrice, beds, baths, urlLocality, !lockedCity && searchParams.get("city")].filter(Boolean).length + extraCount;

  // Type dropdown ki value "category:type" format me
  const typeValue = category === "all" ? "" : `${category}:${type}`;
  const typeLabel = (() => {
    if (category === "all") return "";
    const g = TYPE_GROUPS.find((x) => x.key === category);
    if (!type) return `All ${g?.label.toLowerCase() ?? category}`;
    return g?.options.find((o) => o.value === type)?.label ?? type;
  })();
  const effectiveRent = purpose ? purpose === "For Rent" : urlIntent === "rent";

  return (
    <div>
      {showFilters && (
        <div className="sticky top-[76px] z-30 mb-6 rounded-2xl border border-neutral-200 bg-white/95 p-3 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.3)] backdrop-blur-md sm:top-[88px]">
          <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <Segmented
              value={purpose === "For Rent" ? "rent" : purpose === "For Sale" ? "sale" : "any"}
              onChange={(v) => update({ purpose: v === "rent" ? "For Rent" : v === "sale" ? "For Sale" : "" })}
              options={[
                { value: "any", label: "All" },
                { value: "sale", label: "For sale" },
                { value: "rent", label: "For rent" },
              ]}
            />
            <FilterPopover
              {...bind("loc")}
              variant="pill"
              label="Location"
              icon={faLocationDot}
              placeholder="Location"
              value={locationLabel}
              title="Where do you want to live?"
              width={480}
              onClear={() => setParams(lockedCity ? { locality: "" } : { city: "", locality: "" })}
            >
              <LocationPanel
                city={locCity}
                setCity={(v) => (lockedCity ? undefined : setParams({ city: v, locality: "" }))}
                locality={urlLocality}
                setLocality={(v) => setParams({ locality: v })}
                localities={LOCALITIES}
              />
            </FilterPopover>
            <FilterPopover
              {...bind("type")}
              variant="pill"
              label="Property type"
              icon={faHouse}
              placeholder="Property type"
              value={typeLabel}
              width={420}
              onClear={() => update({ category: "all", type: "" })}
            >
              <TypePanel
                groups={TYPE_GROUPS}
                value={typeValue}
                onChange={(v) => {
                  const [c, t] = v.split(":");
                  update({ category: c || "all", type: t ?? "" });
                }}
              />
            </FilterPopover>
            <FilterPopover
              {...bind("price")}
              variant="pill"
              label="Price"
              icon={faMoneyBillWave}
              placeholder="Price"
              value={priceText(minPrice, maxPrice, effectiveRent)}
              title={effectiveRent ? "Monthly rent (PKR)" : "Price range (PKR)"}
              width={420}
              onClear={() => update({ minPrice: "", maxPrice: "" })}
            >
              <PricePanel rent={effectiveRent} min={minPrice} max={maxPrice} setMin={(v) => update({ minPrice: v })} setMax={(v) => update({ maxPrice: v })} />
            </FilterPopover>
            <FilterPopover
              {...bind("rooms")}
              variant="pill"
              label="Beds & baths"
              icon={faBed}
              placeholder="Beds & baths"
              value={roomsText(beds, baths)}
              width={420}
              onClear={() => update({ beds: "", baths: "" })}
            >
              <RoomsPanel beds={beds} setBeds={(v) => update({ beds: v })} baths={baths} setBaths={(v) => update({ baths: v })} />
            </FilterPopover>
            <FilterPopover
              {...bind("more")}
              variant="pill"
              label="More filters"
              icon={faSliders}
              placeholder="More filters"
              badge={extraCount}
              title="More filters"
              width={500}
              onClear={() => {
                update({ areaMin: "", areaMax: "", areaUnit: "" });
                setParams({ furnishing: "", parking: "", possession: "", added: "", idChecked: "", available: "", amenities: "" });
              }}
            >
              <MorePanel values={moreValues} set={setMoreValues} rent={effectiveRent} />
            </FilterPopover>
            {activeFilterCount > 0 && (
              <button type="button" onClick={resetFilters} className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-semibold text-brand-700 hover:bg-brand-50">
                <FontAwesomeIcon icon={faRotateLeft} className="h-3 w-3" />
                Clear all
              </button>
            )}
          </div>
          <p className="mt-2 text-sm font-medium text-neutral-700">
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <FontAwesomeIcon icon={faSpinner} className="animate-spin" />
                Loading listings...
              </span>
            ) : (
              <>
                <strong className="font-bold text-ink">{filtered.length}</strong> {filtered.length === 1 ? "property" : "properties"} found
              </>
            )}
          </p>
        </div>
      )}

      {fetchError && <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800">{fetchError}</div>}

      {loading ? (
        <div className="flex justify-center py-20">
          <FontAwesomeIcon icon={faSpinner} className="h-8 w-8 animate-spin text-brand-500" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
          <p className="text-lg font-bold text-ink">No properties found</p>
          <p className="mt-2 text-[15px] text-neutral-700">Try a wider budget, another area, or fewer filters. New listings are added every day.</p>
          {activeFilterCount > 0 && (
            <button type="button" onClick={resetFilters} className="mt-5 rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white hover:bg-brand-600">
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4">
          {filtered.map((p) => (
            <PropertyCard key={p._id ?? p.id} property={p} />
          ))}
        </div>
      )}
    </div>
  );
}