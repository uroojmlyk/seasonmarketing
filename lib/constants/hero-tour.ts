// FILE PATH: lib/constants/hero-tour.ts   (NEW)
//
// Home hero ka 3D safar: camera khud building ke andar jata hai (bahar, balcony, living room, kitchen, bedroom).
// Files: public/images/hero/tour/  ->  geo.bin (apartment ka 3D dhancha) aur har jagah ki tasveer + gehrai.
// Points us 3D scene se nikle hain jis se tasveerein bani hain, is liye haath se mat badlein.

export interface TourKey {
  id: string;
  /** Safar shuru hone ke kitne second baad camera yahan hota hai */
  t: number;
  /** Camera ki jagah (meter) */
  p: number[];
  /** Camera kidhar dekh raha hai (degree, 0 = andar ki taraf, + = daayen) */
  look: number;
  /** Tasveer kahan se kahan tak hai (degree) */
  u0: number;
  u1: number;
}

export const TOUR_DIR = "/images/hero/tour";
export const TOUR_VERTICAL = { min: -36, max: 34 };
export const TOUR_GEO = { vertices: 42165, triangles: 57101, lo: [-12.16, -28.21, -0.2], hi: [24.16, 31.0, 11.65] };
export const TOUR_KEYS: TourKey[] = [
  { id: "e0", t: 0, p: [3.35, 3.0, 46], look: 0, u0: -62.000, u1: 44.000 },
  { id: "e1", t: 1.5, p: [3.35, 2.2, 27], look: 0, u0: -62.000, u1: 44.000 },
  { id: "e2", t: 2.7, p: [3.35, 1.75, 17.5], look: 0, u0: -62.000, u1: 44.000 },
  { id: "k1", t: 4.2, p: [3.35, 1.62, 12.4], look: -1, u0: -67.161, u1: 48.839 },
  { id: "k2", t: 6.4, p: [3.45, 1.5, 9.6], look: -6, u0: -77.609, u1: 48.391 },
  { id: "k3", t: 8.4, p: [4.2, 1.5, 7.3], look: -19, u0: -93.800, u1: 36.200 },
  { id: "k4", t: 10.6, p: [4.35, 1.5, 5.4], look: -40, u0: -115.946, u1: 19.054 },
  { id: "k5", t: 12.4, p: [4.35, 1.5, 4.1], look: 38, u0: -68.690, u1: 131.310 },
  { id: "k6", t: 13.5, p: [7.0, 1.5, 4.0], look: 88, u0: 25.000, u1: 145.000 },
  { id: "k7", t: 15, p: [9.45, 1.5, 4.15], look: 138, u0: 62.943, u1: 217.943 },
  { id: "k8", t: 18, p: [9.75, 1.5, 5.5], look: 156, u0: 83.045, u1: 223.045 },
];

/** Poore safar ka waqt (second), us ke baad camera wapas bahar */
export const TOUR_LENGTH = 20.5;

/** Neeche ke buttons: kis second par kaunsa kamra */
export const TOUR_ROOMS = [
  { label: "Balcony", from: 3.2, at: 4 },
  { label: "Living room", from: 5, at: 5.6 },
  { label: "Kitchen", from: 9.2, at: 10.2 },
  { label: "Bedroom", from: 14.2, at: 15.6 },
] as const;