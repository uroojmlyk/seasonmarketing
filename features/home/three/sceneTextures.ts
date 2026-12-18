// FILE PATH: features/home/three/sceneTextures.ts   (NEW)
//
// Home hero 3D ke "asli jaise" textures, browser me hi bante hain (koi image download nahi):
// ghaas, plaster, pathar ki cladding, lakri, marble, paving, interlock, asphalt, pool tiles,
// chaal (bark), kapra, aur darakht ke patte / ghaas ke tinke (transparent).
// Har texture "tileable" hai (kinare milte hain) aur saath me normal map (ubhar) bhi banta hai.

import * as THREE from "three";

/* ---------------- tileable noise ---------------- */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LAT = 256;

class Noise {
  private v: Float32Array;
  rnd: () => number;
  constructor(seed: number) {
    this.rnd = mulberry32(seed);
    this.v = new Float32Array(LAT * LAT);
    for (let i = 0; i < this.v.length; i++) this.v[i] = this.rnd();
  }
  /** value noise, `per` (<= 256) par dohraata hai */
  at(x: number, y: number, per: number) {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const x0 = ((xi % per) + per) % per;
    const y0 = ((yi % per) + per) % per;
    const x1 = (x0 + 1) % per;
    const y1 = (y0 + 1) % per;
    const a = this.v[y0 * LAT + x0];
    const b = this.v[y0 * LAT + x1];
    const c = this.v[y1 * LAT + x0];
    const d = this.v[y1 * LAT + x1];
    const u = xf * xf * (3 - 2 * xf);
    const w = yf * yf * (3 - 2 * yf);
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  }
  /** fbm 0..1, u v 0..1 me (tileable) */
  fbm(u: number, v: number, base: number, oct = 5) {
    let s = 0;
    let amp = 0.5;
    let f = base;
    let norm = 0;
    for (let i = 0; i < oct && f <= LAT; i++) {
      s += amp * this.at(u * f, v * f, f);
      norm += amp;
      amp *= 0.5;
      f *= 2;
    }
    return s / norm;
  }
}

/* ---------------- builders ---------------- */

type RGB = [number, number, number];
const clamp = (x: number) => (x < 0 ? 0 : x > 255 ? 255 : x);
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export interface TexSet {
  map: THREE.Texture;
  normalMap?: THREE.Texture;
  roughnessMap?: THREE.Texture;
}

let maxAniso = 4;
export function setAnisotropy(n: number) {
  maxAniso = Math.max(1, Math.min(8, n));
}

function dataTex(data: Uint8Array, size: number, srgb: boolean, h = size) {
  const t = new THREE.DataTexture(data, size, h, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = maxAniso;
  t.needsUpdate = true;
  return t;
}

/** Height (0..1) se normal map */
function normalFrom(h: Float32Array, w: number, hh: number, strength: number): Uint8Array {
  const out = new Uint8Array(w * hh * 4);
  for (let y = 0; y < hh; y++) {
    const yu = ((y - 1 + hh) % hh) * w;
    const yd = ((y + 1) % hh) * w;
    for (let x = 0; x < w; x++) {
      const xl = (x - 1 + w) % w;
      const xr = (x + 1) % w;
      const dx = (h[y * w + xl] - h[y * w + xr]) * strength;
      const dy = (h[yu + x] - h[yd + x]) * strength;
      const l = Math.hypot(dx, dy, 1);
      const i = (y * w + x) * 4;
      out[i] = ((dx / l) * 0.5 + 0.5) * 255;
      out[i + 1] = ((dy / l) * 0.5 + 0.5) * 255;
      out[i + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      out[i + 3] = 255;
    }
  }
  return out;
}

/** Ek texture: har pixel ka rang + ubhar (height) */
function build(size: number, seed: number, px: (u: number, v: number, n: Noise) => { c: RGB; h: number; r?: number }, normalStrength: number, w = size, roughness = false): TexSet {
  const n = new Noise(seed);
  const col = new Uint8Array(w * size * 4);
  const hgt = new Float32Array(w * size);
  const rough: Uint8Array | null = roughness ? new Uint8Array(w * size * 4) : null;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < w; x++) {
      const p = px(x / w, y / size, n);
      const i = y * w + x;
      col[i * 4] = clamp(p.c[0]);
      col[i * 4 + 1] = clamp(p.c[1]);
      col[i * 4 + 2] = clamp(p.c[2]);
      col[i * 4 + 3] = 255;
      hgt[i] = p.h;
      if (rough) {
        const r = clamp((p.r ?? 0.8) * 255);
        rough[i * 4] = r;
        rough[i * 4 + 1] = r;
        rough[i * 4 + 2] = r;
        rough[i * 4 + 3] = 255;
      }
    }
  }
  const set: TexSet = { map: dataTex(col, w, true, size) };
  if (normalStrength > 0) set.normalMap = dataTex(normalFrom(hgt, w, size, normalStrength), w, false, size);
  if (rough) set.roughnessMap = dataTex(rough, w, false, size);
  return set;
}

/* ---------------- materials ke textures ---------------- */

export function grassTex(size: number): TexSet {
  return build(
    size,
    11,
    (u, v, n) => {
      const big = n.fbm(u, v, 4, 3);
      const mid = n.fbm(u, v, 16, 4);
      const fine = n.at(u * 256, v * 256, 256);
      let c = mix([46, 74, 28], [104, 134, 52], mid * 0.8 + fine * 0.35);
      c = mix(c, [128, 128, 64], Math.max(0, big - 0.58) * 1.6); // kahin kahin sookhi ghaas
      c = mix(c, [30, 52, 20], Math.max(0, 0.38 - big) * 1.2);
      return { c, h: fine * 0.6 + mid * 0.4 };
    },
    3
  );
}

export function plasterTex(size: number): TexSet {
  return build(
    size,
    21,
    (u, v, n) => {
      const a = n.fbm(u, v, 8, 5);
      const f = n.at(u * 128, v * 128, 128);
      const k = 0.93 + a * 0.07 + f * 0.02;
      return { c: [244 * k, 240 * k, 232 * k], h: a * 0.5 + f * 0.5 };
    },
    1.2
  );
}

/** Sandstone jaisi cladding (alag alag size ke pathar, beech me grout) */
export function stoneTex(size: number): TexSet {
  const rows = 14;
  const rr = mulberry32(5);
  // har row me pathron ki kinariyan
  const cuts: number[][] = [];
  const tones: RGB[][] = [];
  const palette: RGB[] = [
    [205, 190, 166],
    [182, 168, 148],
    [221, 210, 190],
    [160, 148, 132],
    [196, 176, 150],
    [176, 160, 140],
  ];
  for (let r = 0; r < rows; r++) {
    const c: number[] = [0];
    let x = 0;
    while (x < 1) {
      x += 0.16 + rr() * 0.3;
      c.push(Math.min(1, x));
    }
    c[c.length - 1] = 1;
    cuts.push(c);
    tones.push(c.map(() => palette[Math.floor(rr() * palette.length)]));
  }
  return build(
    size,
    31,
    (u, v, n) => {
      const ry = v * rows;
      const r = Math.min(rows - 1, Math.floor(ry));
      const fy = ry - r;
      const shift = (r * 0.37) % 1;
      const uu = (u + shift) % 1;
      const c = cuts[r];
      let k = 1;
      while (k < c.length - 1 && uu > c[k]) k++;
      const left = c[k - 1];
      const right = c[k];
      const dx = Math.min(uu - left, right - uu);
      const dy = Math.min(fy, 1 - fy) / rows;
      const edge = Math.min(dx, dy);
      const grain = n.fbm(u, v, 16, 4);
      const fine = n.at(u * 256, v * 256, 256);
      if (edge < 0.0028) return { c: [118, 110, 100], h: 0.1, r: 0.95 };
      const bevel = Math.min(1, (edge - 0.0028) / 0.004);
      const base = tones[r][k - 1];
      const k2 = 0.86 + grain * 0.22 + fine * 0.06;
      return { c: [base[0] * k2, base[1] * k2, base[2] * k2], h: 0.4 + bevel * 0.4 + grain * 0.2, r: 0.85 };
    },
    5
  );
}

/** Teak jaisi lakri (lambi rug) */
export function woodTex(size: number, dark = false): TexSet {
  return build(
    size,
    dark ? 47 : 41,
    (u, v, n) => {
      const warp = n.fbm(u, v, 4, 4);
      const ring = Math.sin((u * 26 + warp * 5) * Math.PI);
      const streak = n.at(u * 128, v * 4, 128);
      const t = 0.5 + ring * 0.22 + (streak - 0.5) * 0.35;
      const c = dark ? mix([70, 42, 24], [118, 74, 42], t) : mix([120, 72, 38], [184, 124, 74], t);
      return { c, h: t, r: 0.55 + t * 0.15 };
    },
    1.2,
    size,
    true
  );
}

export function marbleTex(size: number): TexSet {
  return build(
    size,
    53,
    (u, v, n) => {
      const w = n.fbm(u, v, 4, 6);
      const vein = Math.pow(Math.abs(Math.sin((u * 2 + v * 3 + w * 9) * Math.PI)), 0.09);
      const soft = n.fbm(u, v, 8, 3);
      const c = mix([186, 182, 176], [242, 240, 236], vein * 0.88 + soft * 0.12);
      return { c, h: 0.5, r: 0.12 };
    },
    0,
    size,
    true
  );
}

/** Bari tiles (60x120) wali paving */
export function pavingTex(size: number): TexSet {
  return build(
    size,
    61,
    (u, v, n) => {
      const tx = u * 2;
      const ty = v * 4;
      const fx = tx - Math.floor(tx);
      const fy = ty - Math.floor(ty);
      const g = 0.012;
      const tile = Math.floor(tx) + Math.floor(ty) * 3;
      const tone = 0.92 + ((tile * 37) % 10) / 100;
      const s = n.fbm(u, v, 16, 4);
      if (fx < g || fx > 1 - g || fy < g * 2 || fy > 1 - g * 2) return { c: [120, 114, 104], h: 0, r: 0.95 };
      const k = tone * (0.9 + s * 0.15);
      return { c: [206 * k, 198 * k, 184 * k], h: 0.6 + s * 0.2, r: 0.7 };
    },
    3,
    size,
    true
  );
}

/** Gari ke raste ke liye interlock tiles */
export function interlockTex(size: number): TexSet {
  return build(
    size,
    67,
    (u, v, n) => {
      const ty = v * 8;
      const row = Math.floor(ty);
      const tx = u * 8 + (row % 2) * 0.5;
      const fx = tx - Math.floor(tx);
      const fy = ty - row;
      const id = (Math.floor(tx) * 13 + row * 7) % 9;
      const s = n.fbm(u, v, 32, 3);
      if (fx < 0.05 || fy < 0.07) return { c: [70, 66, 60], h: 0, r: 1 };
      const base: RGB = id < 3 ? [150, 118, 92] : id < 6 ? [128, 120, 112] : [168, 150, 128];
      const k = 0.85 + s * 0.25;
      return { c: [base[0] * k, base[1] * k, base[2] * k], h: 0.7, r: 0.9 };
    },
    4
  );
}

export function asphaltTex(size: number): TexSet {
  return build(
    size,
    71,
    (u, v, n) => {
      const s = n.fbm(u, v, 16, 4);
      const f = n.at(u * 256, v * 256, 256);
      const k = 52 + s * 22 + f * 18;
      return { c: [k, k, k * 1.02], h: f, r: 0.92 };
    },
    1.5
  );
}

export function poolTileTex(size: number): TexSet {
  return build(
    size,
    83,
    (u, v, n) => {
      const tx = u * 16;
      const ty = v * 16;
      const fx = tx - Math.floor(tx);
      const fy = ty - Math.floor(ty);
      const id = (Math.floor(tx) * 31 + Math.floor(ty) * 17) % 7;
      if (fx < 0.08 || fy < 0.08) return { c: [220, 230, 232], h: 0, r: 0.6 };
      const base: RGB = id < 3 ? [40, 140, 170] : id < 5 ? [60, 160, 185] : [30, 120, 155];
      const s = n.at(u * 64, v * 64, 64);
      const k = 0.9 + s * 0.15;
      return { c: [base[0] * k, base[1] * k, base[2] * k], h: 0.8, r: 0.2 };
    },
    2
  );
}

export function barkTex(size: number): TexSet {
  return build(
    size,
    91,
    (u, v, n) => {
      const s = n.fbm(u * 1, v, 8, 4);
      const st = n.at(u * 64, v * 6, 64);
      const t = s * 0.5 + st * 0.5;
      return { c: mix([52, 40, 30], [112, 94, 76], t), h: t, r: 0.95 };
    },
    4
  );
}

export function fabricTex(size: number, tone: RGB): TexSet {
  return build(
    size,
    97,
    (u, v, n) => {
      const weave = (Math.sin(u * size * Math.PI) * Math.sin(v * size * Math.PI) + 1) * 0.5;
      const s = n.fbm(u, v, 8, 3);
      const k = 0.88 + weave * 0.06 + s * 0.1;
      return { c: [tone[0] * k, tone[1] * k, tone[2] * k], h: weave, r: 0.95 };
    },
    1
  );
}

/** Rug: kinare par patti */
export function rugTex(size: number): TexSet {
  return build(
    size,
    101,
    (u, v, n) => {
      const b = Math.min(u, 1 - u, v, 1 - v);
      const s = n.fbm(u, v, 32, 3);
      let c: RGB = [196, 184, 166];
      if (b < 0.06) c = [150, 132, 112];
      else if (b < 0.08) c = [214, 204, 188];
      const k = 0.9 + s * 0.15;
      return { c: [c[0] * k, c[1] * k, c[2] * k], h: s, r: 1 };
    },
    0.8,
    size
  );
}

/* ---------------- patte aur ghaas (transparent) ---------------- */

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

/** Patton ka guccha (ek card par 60-90 patte) */
export function leafCardTex(seed: number, palette: string[]) {
  const r = mulberry32(seed);
  return canvasTex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    // chhoti tehniyan
    g.strokeStyle = "rgba(62,48,32,0.9)";
    g.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(128, 250);
      g.quadraticCurveTo(128 + (r() - 0.5) * 80, 160, 40 + r() * 176, 30 + r() * 140);
      g.stroke();
    }
    for (let i = 0; i < 90; i++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * 108;
      const x = 128 + Math.cos(a) * d;
      const y = 120 + Math.sin(a) * d * 0.95;
      const L = 14 + r() * 16;
      const W = L * (0.38 + r() * 0.16);
      g.save();
      g.translate(x, y);
      g.rotate(r() * Math.PI * 2);
      const col = palette[Math.floor(r() * palette.length)];
      const grad = g.createLinearGradient(-W, 0, W, 0);
      grad.addColorStop(0, col);
      grad.addColorStop(1, "rgba(20,32,12,1)");
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, -L);
      g.quadraticCurveTo(W, 0, 0, L);
      g.quadraticCurveTo(-W, 0, 0, -L);
      g.fill();
      g.strokeStyle = "rgba(255,255,220,0.18)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, -L * 0.9);
      g.lineTo(0, L * 0.9);
      g.stroke();
      g.restore();
    }
  });
}

/** Ghaas ke tinke */
export function grassBladeTex() {
  const r = mulberry32(7);
  return canvasTex(128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    for (let i = 0; i < 26; i++) {
      const x = 8 + r() * 112;
      const hgt = 60 + r() * 64;
      const lean = (r() - 0.5) * 30;
      const w = 2 + r() * 2.5;
      const grad = g.createLinearGradient(0, 128, 0, 128 - hgt);
      grad.addColorStop(0, "#2c4419");
      grad.addColorStop(0.6, r() > 0.5 ? "#5f8a33" : "#6f9a3c");
      grad.addColorStop(1, "#9fbf5f");
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(x - w, 128);
      g.quadraticCurveTo(x + lean * 0.4, 128 - hgt * 0.5, x + lean, 128 - hgt);
      g.quadraticCurveTo(x + lean * 0.4 + w * 0.3, 128 - hgt * 0.5, x + w, 128);
      g.fill();
    }
  });
}

/** Paani ki lehrein (normal map) */
export function waterNormal(size: number) {
  return build(
    size,
    111,
    (u, v, n) => {
      const h = n.fbm(u, v, 4, 5) * 0.6 + n.fbm(u, v, 16, 3) * 0.4;
      return { c: [128, 128, 255], h, r: 0 };
    },
    6
  ).normalMap!;
}