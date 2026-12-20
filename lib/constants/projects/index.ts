// FILE PATH: lib/constants/projects/index.ts   (NEW)
//
// High-rise projects ki list aur helpers (unit id, status, floor ki units).
// Naya project: lib/constants/projects/<slug>.ts banao aur neeche PROJECTS me daal do.

import { SEASON_HEIGHTS } from "./season-heights";
import type { ExplorerProject, Tower, UnitSlot, UnitStatus, UnitType } from "./types";

export type { ExplorerProject, Tower, UnitSlot, UnitStatus, UnitType, Room, RoomKind } from "./types";

export const PROJECTS: ExplorerProject[] = [SEASON_HEIGHTS];

export function getProject(slug: string): ExplorerProject | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

/** "A-503": tower A, floor 5, unit 03 */
export function unitId(tower: Tower, floor: number, slot: UnitSlot): string {
  return `${tower.id}-${floor}${String(slot.no).padStart(2, "0")}`;
}

/** Chhota sa hash: demo status har dafa ek jaisa aaye */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // Aakhri mixing (warna milte julte ids ka status ek jaisa aata hai)
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

export function unitStatus(project: ExplorerProject, id: string, floor: number): UnitStatus {
  const official = project.unitStatus?.[id];
  if (official) return official;
  // Demo: neeche ki manzilen zyada bik chuki
  const r = hash(project.slug + id);
  const lowBias = Math.max(0, 0.18 - floor * 0.012);
  if (r < project.demoMix.sold + lowBias) return "sold";
  if (r < project.demoMix.sold + lowBias + project.demoMix.reserved) return "reserved";
  return "available";
}

export function unitTypeOf(project: ExplorerProject, id: string): UnitType {
  return project.unitTypes.find((t) => t.id === id) ?? project.unitTypes[0];
}

export interface FloorUnit {
  id: string;
  slot: UnitSlot;
  type: UnitType;
  status: UnitStatus;
}

export function floorUnits(project: ExplorerProject, tower: Tower, floor: number): FloorUnit[] {
  return tower.slots.map((slot) => {
    const id = unitId(tower, floor, slot);
    return { id, slot, type: unitTypeOf(project, slot.type), status: unitStatus(project, id, floor) };
  });
}

/** Residential manzilen (neeche se upar) */
export function residentialFloors(tower: Tower): number[] {
  const out: number[] = [];
  for (let f = tower.firstResidentialFloor; f <= tower.floors; f++) out.push(f);
  return out;
}

export const STATUS_LABEL: Record<UnitStatus, string> = { available: "Available", reserved: "Reserved", sold: "Sold" };