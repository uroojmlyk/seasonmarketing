// FILE PATH: lib/constants/societies/covers.ts   (NEW)
// Har society ki cover tasveer. Abhi yeh Season Marketing ki banayi hui "aerial illustration" hain
// (3D render, asli photo nahi), is liye card aur page par chhota "Illustration" likha aata hai.
//
// Asli photo lagani ho: usi naam se file badal do (public/images/societies/<slug>.webp aur
// <slug>-card.webp) aur neeche us society ke saath `photo: true` likh do, "Illustration" hat jayega.
//
// Data (registry, society files) is file se alag hai: yahan sirf tasveer ka rasta.

export interface SocietyCover {
  /** Bari tasveer (society page ka hero), 1120 x 630 */
  hero: string;
  /** Chhoti tasveer (list ke cards), 640 x 360 */
  card: string;
  /** true = asli photo. false / na ho = illustration (chhota label dikhta hai) */
  photo?: boolean;
}

const SLUGS = [
  "airport-green-garden-islamabad",
  "al-hamra-avenue-islamabad",
  "al-makkah-city-islamabad",
  "b-17-multi-gardens-islamabad",
  "bahria-enclave-ii-islamabad",
  "blue-world-city-islamabad",
  "central-park-housing-scheme-lahore",
  "citi-housing-all-projects-lahore",
  "dha-homes-islamabad",
  "etihad-town-lahore",
  "faisal-hills-islamabad",
  "faisal-margalla-city-islamabad",
  "faisal-town-phase-1-islamabad",
  "faisal-town-phase-2-islamabad",
  "gandhara-city-islamabad",
  "kingdom-valley-islamabad",
  "lahore-smart-city-lahore",
  "mumtaz-city-islamabad",
  "new-city-paradise-islamabad",
  "new-lahore-city-zaitoon-city-lahore",
  "nova-city-islamabad",
  "park-view-city-islamabad",
  "rahman-enclave-islamabad",
  "ruda-ravi-city-lahore",
  "taj-residencia-islamabad",
  "union-town-lahore",
] as const;

/** Jin ki asli photo lag chuki hai (slug -> true) */
const REAL_PHOTOS: Partial<Record<string, true>> = {};

const COVERS: Record<string, SocietyCover> = Object.fromEntries(
  SLUGS.map((s) => [s, { hero: `/images/societies/${s}.webp`, card: `/images/societies/${s}-card.webp`, photo: !!REAL_PHOTOS[s] }])
);

/** Society ki cover; na ho to null (UI bina tasveer ke saaf chalti hai) */
export function coverOf(slug: string): SocietyCover | null {
  return COVERS[slug] ?? null;
}