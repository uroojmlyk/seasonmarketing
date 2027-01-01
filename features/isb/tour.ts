// FILE PATH: features/isb/tour.ts   (REPLACE)
// Season Heights ki har manzil: naam, andar ki tasveerein (360), finish. Tower ki maloomat lib/constants/projects se.
import { floorUnits, getProject, type FloorUnit } from "@/lib/constants/projects";
import { HERO_RENDER } from "@/lib/constants/hero-media";
import { walkStops, type WalkStop } from "@/features/projects/plan";
import { TOWERS, type TowerId } from "./engine/tower-data";

const IMG = "/images/projects/season-heights";
export const project = getProject(HERO_RENDER.projectSlug)!;

/** 3 bed flats ki finish manzil ke hisab se. */
const FINISH = [
  { upTo: 8, name: "Oak finish", key: "oak" },
  { upTo: 15, name: "Walnut finish", key: "walnut" },
  { upTo: 99, name: "White marble finish", key: "marble" },
];

export interface FloorInfo {
  floor: number;
  short: string;
  title: string;
  line: string;
  units: FloorUnit[];
}

const COMMON: Record<string, { title: string; line: string; src: string }> = {
  lobby: { title: "Lobby", line: "Reception, sitting area and lifts", src: `${IMG}/tour/lobby.webp` },
  gym: { title: "Gym", line: "For everyone who lives here", src: `${IMG}/tour/gym.webp` },
  roof: { title: "Rooftop", line: "Pool, garden seating and city views", src: `${IMG}/tour/roof.webp` },
};
const commonOf = (t: TowerId, f: number) => (f === 0 ? COMMON.lobby : f === 1 ? COMMON.gym : f > TOWERS[t].floors ? COMMON.roof : null);

/** Upar se neeche: chhat ... lobby */
export function floorsOf(t: TowerId): FloorInfo[] {
  const tower = project.towers.find((x) => x.id === t)!;
  const out: FloorInfo[] = [];
  for (let f = TOWERS[t].floors + 1; f >= 0; f--) {
    const c = commonOf(t, f);
    if (c) out.push({ floor: f, short: f === 0 ? "G" : f === 1 ? "1" : "R", title: c.title, line: c.line, units: [] });
    else {
      const units = floorUnits(project, tower, f), n = units.filter((u) => u.status === "available").length;
      out.push({ floor: f, short: String(f), title: `Floor ${f}`, line: n ? `${n} of ${units.length} flats available` : "All flats taken", units });
    }
  }
  return out;
}

export interface Visit {
  /** agar src na mile */
  base: string;
  /** is folder / tasveer me kya hai */
  src: string;
  /** aate hi kis taraf dekhna hai (degree, 0 = tasveer ka beech) */
  yaw: number;
  stop: WalkStop | null;
  finish: string;
}

const stopsCache = new Map<string, WalkStop[]>();
export function stopsOf(typeId: string) {
  let s = stopsCache.get(typeId);
  if (!s) {
    // Aam insaan pehle living dekhna chahta hai
    const all = walkStops(typeOf(typeId));
    s = [...all.filter((x) => x.kind === "living"), ...all.filter((x) => x.kind !== "living")];
    stopsCache.set(typeId, s);
  }
  return s;
}
export const typeOf = (id: string) => project.unitTypes.find((t) => t.id === id)!;

/** In kamron me khirki hai, is liye din aur raat ki alag tasveer hai */
const WINDOW = new Set(["living", "living-dining", "master-bedroom", "bedroom", "bedroom-2", "balcony", "kitchen"]);

export function visitOf(t: TowerId, floor: number, typeId: string, room: number, day: boolean): Visit {
  const c = commonOf(t, floor);
  if (c) return { src: day && floor > 0 ? c.src.replace("/tour/", "/tour/day-") : c.src, base: c.src, yaw: floor === 0 ? 14 : floor === 1 ? 0 : -57, stop: null, finish: "" };
  const stops = stopsOf(typeId), s = stops[room] ?? stops[0];
  const yaw = (Math.atan2(s.lookX - s.x, -(s.lookY - s.y)) * 180) / Math.PI;
  const type = typeOf(typeId), base = `${type.walk}/${s.id}.webp`, fin = type.bedrooms === 3 ? FINISH.find((x) => floor <= x.upTo)! : FINISH[0];
  const beds = type.bedrooms === 3 ? "oak" : type.bedrooms === 2 ? "two" : "one";
  const lit = WINDOW.has(s.id);
  const src = fin === FINISH[0] ? (day || !lit ? base : `${IMG}/tour/night-${beds}-${s.id}.webp`) : `${IMG}/tour/${day && lit ? "day-" : ""}${fin.key}-${s.id}.webp`;
  return { src, base, yaw, stop: s, finish: fin.name };
}