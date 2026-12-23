// FILE PATH: lib/constants/projects/types.ts   (REPLACE)
//
// High-rise project explorer ka data (video jaisa: Location > Building > Floor plan > Unit > Rooms).
// Har cheez data se banti hai: tower ki manzilen, floor par units, har unit type ke kamre.
// Official data aane par sirf project ki file badlo (lib/constants/projects/<slug>.ts), code wahi rahega.

/** Kamre ki qisam: 3D plan me farsh aur furniture isi se */
export type RoomKind = "living" | "bed" | "kitchen" | "bath" | "store";

export interface Room {
  kind: RoomKind;
  /** Plan par naam, jaise "Master Bedroom" */
  label: string;
  /** Meter me: unit ke andar x, y (y = 0 corridor wali taraf), chaurai, lambai */
  x: number;
  y: number;
  w: number;
  d: number;
}

export interface UnitType {
  /** "Type 1", "Type 2" ... */
  id: string;
  name: string;
  bedrooms: number;
  bathrooms: number;
  /** Covered area sq ft (dikhane ke liye) */
  areaSqft: number;
  /** Unit ka size meter me (chaurai x lambai) */
  w: number;
  d: number;
  rooms: Room[];
  /** Balcony (bahar ki taraf), meter me: x aur chaurai */
  balcony?: { x: number; w: number };
  /**
   * "Go inside" ki 360 tasveeron ka folder, jaise "/images/projects/season-heights/type-3".
   * Us me har kamre ki <kamra>.webp (naam walkStops se) aur upar se plan.webp. Na ho to sirf 3D plan dikhta hai.
   */
  walk?: string;
  priceNote: string;
}

/** Floor par ek jagah: kaunsa type, kis taraf (north = upar, south = neeche) aur x position */
export interface UnitSlot {
  no: number;
  type: string;
  side: "north" | "south";
  /** Floor plate me x (meter) */
  x: number;
}

export interface Tower {
  id: string;
  /** "Tower A" */
  name: string;
  floors: number;
  /** Pehli residential manzil (neeche podium / lobby) */
  firstResidentialFloor: number;
  /** 3D scene me x position (meter) */
  offsetX: number;
  /** Floor plate meter me */
  plateW: number;
  plateD: number;
  /** Corridor ki chaurai (beech me) */
  corridor: number;
  /** Lift / stairs core: x aur chaurai (south side par) */
  core: { x: number; w: number };
  slots: UnitSlot[];
}

export type UnitStatus = "available" | "reserved" | "sold";

export interface ExplorerProject {
  slug: string;
  name: string;
  /** "Demo project" jab tak official data na aaye */
  demo: boolean;
  tagline: string;
  city: string;
  location: string;
  status: string;
  developer: string;
  summary: string;
  /** Location stage ki tasveer (asli shehar) */
  locationImage: string;
  /** Card / listing ki tasveer */
  coverImage: string;
  highlights: { label: string; value: string }[];
  driveTimes: { time: string; label: string }[];
  amenities: string[];
  /** Isi shehar ki societies (website ke society pages) */
  nearbySocieties: string[];
  towers: Tower[];
  unitTypes: UnitType[];
  /** Status ka hisaab: kitne % sold / reserved (demo). Official me har unit ka status alag aayega. */
  demoMix: { sold: number; reserved: number };
  /** Official data me: har unit ka status, jaise { "A-503": "sold" } */
  unitStatus?: Record<string, UnitStatus>;
  seo: { title: string; description: string };
}