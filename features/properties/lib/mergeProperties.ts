// FILE PATH: features/properties/lib/mergeProperties.ts
//
// Real (DB) listings + dummy listings ko ek list me merge karta hai.
// Rule: approved real listings sab se upar (newest first), uske baad dummy.
// Duplicate _id / slug ek hi baar dikhte hain. Existing data ko modify nahi karta.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyProperty = any;

export type MergeSortBy = "newest" | "price-asc" | "price-desc";

interface MergeOptions {
  sortBy?: MergeSortBy;
}

function timeOf(p: AnyProperty): number {
  const t = new Date(p?.createdAt ?? p?.updatedAt ?? 0).getTime();
  return Number.isFinite(t) ? t : 0;
}

function priceOf(p: AnyProperty): number {
  const n = Number(p?.priceValue ?? p?.price);
  return Number.isFinite(n) ? n : 0;
}

function isDummyItem(p: AnyProperty): boolean {
  return Boolean(p?.isDummy || p?.isDemo || p?._isReal === false);
}

/**
 * Constants wali dummy shape (slug, image, price string) ko card/grid
 * ki shape (_id, images[], numeric price) me badalta hai.
 * DB se aaye hue objects (jinke paas _id ya images ho) jaise hain waise rehte hain.
 */
function normalize(p: AnyProperty, isReal: boolean): AnyProperty {
  if (!p) return p;

  const looksLikeConstant = !p._id && !p.images && (p.slug || p.image);
  if (!looksLikeConstant) {
    return { ...p, _isReal: p._isReal ?? isReal };
  }

  return {
    ...p,
    _id: p.slug,
    id: p.slug,
    images: p.image ? [p.image] : [],
    price: Number(p.priceValue) || 0,
    purpose: p.purpose,
    _isReal: false,
    isDummy: true,
  };
}

export function mergeProperties(
  real: AnyProperty[] = [],
  dummy: AnyProperty[] = [],
  options: MergeOptions = {}
): AnyProperty[] {
  const { sortBy = "newest" } = options;

  const seen = new Set<string>();
  const out: AnyProperty[] = [];

  const push = (p: AnyProperty) => {
    const key = String(p?._id ?? p?.id ?? p?.slug ?? "");
    if (key) {
      if (seen.has(key)) return;
      seen.add(key);
    }
    out.push(p);
  };

  // Real API list me DB-wali dummy bhi ho sakti hai, isliye flag se alag karte hain
  const realItems = (real ?? []).map((p) => normalize(p, true));
  const dummyItems = (dummy ?? []).map((p) => normalize(p, false));

  const realOnly = realItems.filter((p) => !isDummyItem(p));
  const dummyAll = [...realItems.filter((p) => isDummyItem(p)), ...dummyItems];

  const sorter = (a: AnyProperty, b: AnyProperty) => {
    if (sortBy === "price-asc") return priceOf(a) - priceOf(b);
    if (sortBy === "price-desc") return priceOf(b) - priceOf(a);
    return timeOf(b) - timeOf(a);
  };

  // Array.sort stable hai, is liye dummy ki original order barqarar rehti hai
  // jab createdAt na ho.
  realOnly.sort(sorter);
  dummyAll.sort(sorter);

  realOnly.forEach(push);
  dummyAll.forEach(push);

  return out;
}

export default mergeProperties;