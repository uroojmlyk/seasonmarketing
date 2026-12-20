// FILE PATH: lib/constants/projects/season-heights.ts   (NEW)
//
// DEMO project (official renders, plans aur prices aane tak). Naam, units, statuses sab demo hain.
// Official data aane par: naam, location, towers, unitTypes, gallery aur unitStatus yahan badal do.

import type { ExplorerProject, Room, Tower, UnitType } from "./types";

/* ---------- Unit types (meter me kamre; y = 0 corridor ki taraf, y = d bahar / balcony ki taraf) ---------- */

const T3_ROOMS: Room[] = [
  { kind: "kitchen", label: "Kitchen", x: 0, y: 0, w: 3.5, d: 4 },
  { kind: "bath", label: "Bath", x: 3.5, y: 0, w: 2, d: 3 },
  { kind: "bed", label: "Bedroom 3", x: 5.5, y: 0, w: 3.5, d: 3.5 },
  { kind: "bath", label: "Master Bath", x: 9, y: 0, w: 3, d: 3 },
  { kind: "living", label: "Living & Dining", x: 0, y: 4, w: 5.5, d: 6 },
  { kind: "bed", label: "Bedroom 2", x: 5.5, y: 4.5, w: 3.5, d: 5.5 },
  { kind: "bed", label: "Master Bedroom", x: 9, y: 3, w: 3, d: 7 },
];

const T2_ROOMS: Room[] = [
  { kind: "kitchen", label: "Kitchen", x: 0, y: 0, w: 3.5, d: 4 },
  { kind: "bath", label: "Bath", x: 3.5, y: 0, w: 2, d: 3 },
  { kind: "bed", label: "Bedroom 2", x: 5.5, y: 0, w: 4.5, d: 4.5 },
  { kind: "living", label: "Living & Dining", x: 0, y: 4, w: 5.5, d: 6 },
  { kind: "bed", label: "Master Bedroom", x: 5.5, y: 4.5, w: 4.5, d: 5.5 },
];

const T1_ROOMS: Room[] = [
  { kind: "kitchen", label: "Kitchen", x: 0, y: 0, w: 3, d: 3.5 },
  { kind: "bath", label: "Bath", x: 3, y: 0, w: 3, d: 3 },
  { kind: "living", label: "Living", x: 0, y: 3.5, w: 3, d: 6.5 },
  { kind: "bed", label: "Bedroom", x: 3, y: 3, w: 3, d: 7 },
];

// Kamron ki tasveerein: abhi website ki sample interiors. Official renders aane par badal do.
const GALLERY_BIG = [
  { room: "Living & Dining", src: "/images/flat-3.jpg" },
  { room: "Lounge", src: "/images/penthouse-1.jpg" },
  { room: "Living", src: "/images/flat-4.jpg" },
  { room: "Master Bedroom", src: "/images/flat-1.jpg" },
  { room: "Family Room", src: "/images/flat-2.jpg" },
];
const GALLERY_SMALL = [
  { room: "Living", src: "/images/flat-4.jpg" },
  { room: "Bedroom", src: "/images/flat-1.jpg" },
  { room: "Living & Kitchen", src: "/images/flat-3.jpg" },
];

const UNIT_TYPES: UnitType[] = [
  {
    id: "type-1",
    name: "Type 1",
    bedrooms: 1,
    bathrooms: 1,
    areaSqft: 646,
    w: 6,
    d: 10,
    rooms: T1_ROOMS,
    balcony: { x: 0, w: 3 },
    gallery: GALLERY_SMALL,
    priceNote: "Price on request",
  },
  {
    id: "type-2",
    name: "Type 2",
    bedrooms: 2,
    bathrooms: 1,
    areaSqft: 1076,
    w: 10,
    d: 10,
    rooms: T2_ROOMS,
    balcony: { x: 0, w: 5.5 },
    gallery: GALLERY_BIG.slice(0, 4),
    priceNote: "Price on request",
  },
  {
    id: "type-3",
    name: "Type 3",
    bedrooms: 3,
    bathrooms: 2,
    areaSqft: 1292,
    w: 12,
    d: 10,
    rooms: T3_ROOMS,
    balcony: { x: 0, w: 5.5 },
    gallery: GALLERY_BIG,
    priceNote: "Price on request",
  },
];

/* ---------- Floor plate: 44 m x 22 m, beech me 2 m corridor, south side par lift / stairs core ---------- */

const plate = (id: string, name: string, floors: number, offsetX: number): Tower => ({
  id,
  name,
  floors,
  firstResidentialFloor: 2,
  offsetX,
  plateW: 44,
  plateD: 22,
  corridor: 2,
  core: { x: 18, w: 8 },
  slots: [
    { no: 1, type: "type-3", side: "north", x: 0 },
    { no: 2, type: "type-2", side: "north", x: 12 },
    { no: 3, type: "type-2", side: "north", x: 22 },
    { no: 4, type: "type-3", side: "north", x: 32 },
    { no: 5, type: "type-3", side: "south", x: 32 },
    { no: 6, type: "type-1", side: "south", x: 26 },
    { no: 7, type: "type-1", side: "south", x: 12 },
    { no: 8, type: "type-3", side: "south", x: 0 },
  ],
});

export const SEASON_HEIGHTS: ExplorerProject = {
  slug: "season-heights-islamabad",
  name: "Season Heights",
  demo: true,
  tagline: "Two residential towers with Margalla views",
  city: "Islamabad",
  location: "Islamabad",
  status: "Demo project",
  developer: "Demo developer",
  summary:
    "A demo of how Season Marketing will show high-rise projects: pick a tower, pick a floor, see which apartments are available, then open the unit plan and rooms. Official renders, plans and prices will replace this demo.",
  locationImage: "/images/islamabadhero1.jpg",
  coverImage: "/images/project-1.jpg",
  highlights: [
    { label: "Towers", value: "2" },
    { label: "Floors", value: "22 and 18" },
    { label: "Apartments", value: "1, 2 and 3 bed" },
    { label: "Status", value: "Demo" },
  ],
  driveTimes: [
    { time: "10 min", label: "Srinagar Highway" },
    { time: "20 min", label: "Faisal Mosque" },
    { time: "25 min", label: "Islamabad Airport" },
  ],
  amenities: ["Lobby and reception", "Lifts and backup power", "Basement parking", "Gym", "Rooftop garden", "24/7 security"],
  nearbySocieties: ["park-view-city-islamabad", "b-17-multi-gardens-islamabad", "faisal-town-phase-1-islamabad", "dha-homes-islamabad"],
  towers: [plate("A", "Tower A", 22, -30), plate("B", "Tower B", 18, 30)],
  unitTypes: UNIT_TYPES,
  demoMix: { sold: 0.28, reserved: 0.12 },
  seo: {
    title: "Season Heights (Demo) | Explore Towers, Floors and Apartments | Season Marketing",
    description: "Explore a high-rise project floor by floor: towers, floor plans, available apartments, unit plans and rooms.",
  },
};