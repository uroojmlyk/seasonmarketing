// FILE PATH: features/city/engine/types.ts   (NEW)
// public/city/layout.json ki shakal (Blender wala naqsha generator yahi banata hai).
export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export interface Plot {
  arch: string;
  x: number;
  y: number;
  rot: number;
  v: number;
  w?: number;
  d?: number;
  far?: number;
}
export interface Plaza extends Plot {
  floors?: number;
}
export interface Tree {
  x: number;
  y: number;
  sp: "broad" | "pine";
  s: number;
  r: number;
}
export interface Light {
  x: number;
  y: number;
  rot: number;
  t: "single" | "double";
}
export interface Car {
  x: number;
  y: number;
  rot: number;
  m: number;
  c: number;
}
export interface Gate {
  slug: string;
  name: string;
  x: number;
  y: number;
  rot: number;
  v: number;
}
export interface Block extends Rect {
  i: number;
  j: number;
  kind: "houses" | "season-heights" | "markaz" | "park" | "mosque" | "plaza-row";
}
export interface CityLayout {
  blvdY: number;
  blvdHalf: number;
  ew: number[];
  ns: number[];
  roadW: number;
  walk: number;
  northEdge: number;
  roads: (Rect & { kind: "blvd" | "street" | "soc" })[];
  walks: Rect[];
  medians: Rect[];
  blocks: Block[];
  plots: Plot[];
  plazas: Plaza[];
  trees: Tree[];
  lights: Light[];
  cars: Car[];
  lanes: { y: number; dir: number }[];
  gates: Gate[];
  lahoreSign: { x: number; y: number; rot: number; names: string[]; slugs: string[] };
  colliders: Rect[];
}
export interface SkyInfo {
  sun: [number, number, number];
  fog: [number, number, number];
  fogSun: [number, number, number];
}