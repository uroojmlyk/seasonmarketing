// FILE PATH: lib/constants/societies/index.ts   (UPDATED)
//
// Server-side loader. Poora data sirf us page par load hota hai jo khula ho (dynamic import).

import type { Society } from "./types";
import { getSocietyMeta } from "./registry";

export * from "./types";
export * from "./registry";

const LOADERS: Record<string, () => Promise<{ default: Society }>> = {
  "ruda-ravi-city-lahore": () => import("./ruda-ravi-city-lahore"),
  "etihad-town-lahore": () => import("./etihad-town-lahore"),
  "new-lahore-city-zaitoon-city-lahore": () => import("./new-lahore-city-zaitoon-city-lahore"),
  "lahore-smart-city-lahore": () => import("./lahore-smart-city-lahore"),
  "citi-housing-all-projects-lahore": () => import("./citi-housing-all-projects-lahore"),
  "central-park-housing-scheme-lahore": () => import("./central-park-housing-scheme-lahore"),
  "union-town-lahore": () => import("./union-town-lahore"),
  // ───── Islamabad ─────
  "bahria-enclave-ii-islamabad": () => import("./bahria-enclave-ii-islamabad"),
  "b-17-multi-gardens-islamabad": () => import("./b-17-multi-gardens-islamabad"),
  "dha-homes-islamabad": () => import("./dha-homes-islamabad"),
  "gandhara-city-islamabad": () => import("./gandhara-city-islamabad"),
  "airport-green-garden-islamabad": () => import("./airport-green-garden-islamabad"),
};

export async function getSociety(slug: string): Promise<Society | null> {
  if (!getSocietyMeta(slug)) return null;
  const load = LOADERS[slug];
  if (!load) return null;
  return (await load()).default;
}