// FILE PATH: features/city/engine/config.ts   (REPLACE)
// 3D city ki files kahan hain aur device ke hisab se quality.
export const CITY_DIR = "/city";

export type Quality = "high" | "medium" | "low";

export interface QualitySettings {
  pixelRatio: number;
  shadowSize: number;
  shadowRange: number;
  msaa: number;
  bloom: boolean;
  /** Kitni door tak poori detail wale ghar (meter) */
  lodNear: number;
  /** Kitni door tak darakht (baaki dhund me) */
  treeFar: number;
}

export const QUALITY: Record<Quality, QualitySettings> = {
  high: { pixelRatio: 1.5, shadowSize: 4096, shadowRange: 170, msaa: 4, bloom: true, lodNear: 260, treeFar: 1600 },
  medium: { pixelRatio: 1.15, shadowSize: 2048, shadowRange: 140, msaa: 4, bloom: true, lodNear: 150, treeFar: 1100 },
  low: { pixelRatio: 1, shadowSize: 1024, shadowRange: 110, msaa: 0, bloom: true, lodNear: 90, treeFar: 700 },
};

/** Map (x = mashriq, y = shimal) se three.js (x, y = upar, z = junoob) */
export const toWorld = (x: number, y: number, h = 0): [number, number, number] => [x, h, -y];