// FILE PATH: features/isb/engine/world.ts   (REPLACE)
//
// Poora 3D Islamabad browser me banta hai (koi bari model file download nahi): sectors, Blue Area, Rawalpindi, tamam
// societies, sarkein, gaariyan, darakht, Margalla, Rawal Lake, landmarks. Season Heights ka tower tower.ts me.
// Tez isliye: hazaron ghar instancing se, roshniyan shader me, koi saaya ya bhari effect nahi.
import * as THREE from "three";
import { Build, rng } from "./geo";
import { COMMON, LM, day, lightMap, sm, time } from "./glsl";
import { addLandmarks } from "./landmarks";
import { COLS, LAKE, PLACES, RAVI, ROADS, SEASON, U, footOf, type P2 } from "./map";
import { createTower, type Tower3D } from "./tower";

export interface IsbWorld {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  tower: Tower3D;
  /** zameen / pahar ki oonchai (x, z) par */
  ground: (x: number, z: number) => number;
  /** yahan deewar / pani hai? (paidal chalne ke liye) */
  blocked: (x: number, z: number) => boolean;
  /** 0 = raat, 1 = din */
  setDay: (v: number) => void;
  /** kisi jagah par roshni ka khamba (null = band) */
  beam: (at: P2 | null) => void;
  frame: (dt: number) => void;
  resize: () => void;
  setRatio: (r: number) => void;
  dispose: () => void;
}

/** Browser ko saans lene do: banate waqt page atakta nahi */
const tick = () => new Promise<void>((r) => setTimeout(r, 0));

// ---------- naqshe ki jali: kahan kya ban chuka hai ----------
const CELL = 4, X0 = -2700, X1 = 1800, Z0 = -1300, Z1 = 2500;
const GW = Math.ceil((X1 - X0) / CELL), GH = Math.ceil((Z1 - Z0) / CELL);

const WINDOWS = /* glsl */ `
/* khirkiyan: qareeb saaf chaukhat, door ausat roshni (chamakte daane nahi) */
vec3 windows(vec3 base, float u, float v, float cw, float fh, vec2 seed, float share, float top){
  vec2 g = vec2(u / cw, v / fh), id = floor(g), f = fract(g);
  vec2 w = fwidth(g) + 1e-4;
  vec2 a = smoothstep(vec2(0.17, 0.22) - w, vec2(0.17, 0.22) + w, f) * (1.0 - smoothstep(vec2(0.83, 0.80) - w, vec2(0.83, 0.80) + w, f));
  float m = a.x * a.y * step(v, top);
  float r = h21(id + seed), r2 = h21(id * 1.7 + seed + 9.1);
  float on = step(1.0 - share, r);
  vec3 warm = mix(vec3(1.0, 0.47, 0.10), vec3(1.0, 0.66, 0.28), r2) * (0.55 + 0.75 * r2);
  float shade = mix(0.65, 1.15, f.y) * (1.0 - 0.45 * smoothstep(0.02, 0.0, abs(f.x - 0.5) - w.x * 0.5));
  vec3 win = mix(vec3(0.010, 0.013, 0.021), warm * shade, on);
  win = mix(win, vec3(0.055, 0.095, 0.145) * (0.55 + 1.5 * r2 * r2 + 0.5 * f.y), uDay);
  float far = smoothstep(0.35, 1.1, max(w.x, w.y));
  vec2 a3 = smoothstep(vec2(0.13, 0.17) - w, vec2(0.13, 0.17) + w, f) * (1.0 - smoothstep(vec2(0.87, 0.85) - w, vec2(0.87, 0.85) + w, f));
  vec3 near_ = mix(mix(base, base * 1.35 + 0.004, a3.x * a3.y * step(v, top)), win * (1.0 - 0.8 * smoothstep(0.014 + w.x, 0.014, abs(f.x - 0.5)) * uDay), m);
  vec3 avg = mix(base, mix(vec3(1.0, 0.55, 0.17) * share * 0.85, vec3(0.09, 0.14, 0.20), uDay), 0.36 * step(v, top));
  return mix(near_, avg, far);
}
`;

export const bodyMaterial = () =>
  sm({
    side: THREE.DoubleSide,
    vertex: `attribute vec3 aCol; attribute float aK; varying vec3 vP, vN, vC; varying float vK;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vC = aCol; vK = aK; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragment: WINDOWS + `varying vec3 vP, vN, vC; varying float vK;
      void main(){ vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec3 c;
        float gr = n.y > 0.6 && vK < 0.5 ? 0.74 + 0.36 * vn(vP.xz * 2.3) * vn(vP.xz * 0.35 + 4.0) * 2.0 : 1.0;
        if (gr != 1.0) { gr *= grit(vP); if (vC.r > 0.16 && vC.r < 0.62 && vP.y < 0.5 && vC.b > vC.r * 0.6) { vec2 j = abs(fract(vP.xz / 1.3) - 0.5), w = fwidth(vP.xz / 1.3); gr *= 1.0 - 0.30 * max(smoothstep(0.485 - w.x, 0.49, j.x), smoothstep(0.485 - w.y, 0.49, j.y)) * (1.0 - smoothstep(0.1, 0.35, max(w.x, w.y))); } }
        if (vK > 2.5) { c = lit(vC, n, vP.y, 0.6, vP.xz); c += vC * vec3(1.0, 0.58, 0.25) * 0.50 * (0.30 + 0.70 * abs(dot(n, normalize(vec3(0.45, -0.25, 0.86))))) * exp(-vP.y * 0.014) * (1.0 - uDay); }
        else if (vK > 1.5) c = n.y > 0.6 && vC.r > vC.b * 1.25 ? vC * 0.10 : n.y > 0.6 ? vC * (0.35 + 1.1 * pow(1.0 - abs(vn(vP.xz * 1.3 + uTime * 0.35) - vn(vP.xz * 1.7 - uTime * 0.3)), 5.0)) : vC;
        if (vK > 1.5 && vK < 2.5) c = mix(c, vC.b > vC.r ? c * 1.25 + 0.04 : lit(vC * 0.62, n, vP.y, 0.0, vP.xz), uDay);
        if (vK < 1.5) { c = lit(vC * gr, n, vP.y, 0.9, vP.xz);
          if (vK > 0.5 && abs(n.y) < 0.4) { float u = abs(n.x) > abs(n.z) ? vP.z : vP.x; c = windows(c, u, vP.y, 1.9, 2.0, floor(vN.xz * 3.0 + 40.0), 0.66, 999.0); } }
        gl_FragColor = outc(haze(c, vP), 1.0); }`,
  });

export async function createIsb(canvas: HTMLCanvasElement, opt: { ratio: number; lite: boolean }): Promise<IsbWorld> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", stencil: false });
  renderer.setPixelRatio(opt.ratio);
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 1, 9000);
  const rnd = rng(20261);
  const taken = new Uint8Array(GW * GH);
  const at = (x: number, z: number) => Math.floor((x - X0) / CELL) + GW * Math.floor((z - Z0) / CELL);
  const mark = (x: number, z: number, r: number) => {
    for (let a = -r; a <= r; a += CELL) for (let b = -r; b <= r; b += CELL) if (a * a + b * b <= r * r + 8) taken[at(x + a, z + b)] = 1;
  };
  const free = (x: number, z: number, w: number, d: number) => {
    for (let a = -w / 2; a <= w / 2 + 0.1; a += Math.min(CELL, w / 2)) for (let b = -d / 2; b <= d / 2 + 0.1; b += Math.min(CELL, d / 2)) if (taken[at(x + a, z + b)]) return false;
    return true;
  };
  const inPoly = (x: number, y: number, poly: P2[]) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) if (poly[i][1] > y !== poly[j][1] > y && x < ((poly[j][0] - poly[i][0]) * (y - poly[i][1])) / (poly[j][1] - poly[i][1]) + poly[i][0]) c = !c;
    return c;
  };

  // ---------- sarkein ----------
  const rP: number[] = [], rU: number[] = [], rW: number[] = [];
  const lamps: number[] = [];
  const cars: { a: THREE.Vector3; b: THREE.Vector3; o: number; s: number; l: number }[] = [];
  const strip = (pts: THREE.Vector3[], w: number, big: number, y: number) => {
    let s = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], L = a.distanceTo(b);
      const side = (k: number) => {
        const p = pts[Math.max(0, k - 1)], q = pts[Math.min(pts.length - 1, k + 1)];
        return new THREE.Vector3(-(q.z - p.z), 0, q.x - p.x).normalize().multiplyScalar(w / 2);
      };
      const na = side(i), nb = side(i + 1);
      const v = [a.clone().sub(na), a.clone().add(na), b.clone().add(nb), b.clone().sub(nb)];
      for (const [k, u, t] of [[0, -1, 0], [1, 1, 0], [2, 1, 1], [0, -1, 0], [2, 1, 1], [3, -1, 1]] as const) {
        rP.push(v[k].x, y, v[k].z);
        rU.push(u, s + t * L);
        rW.push(w, big);
      }
      s += L;
    }
  };
  const road = (pts: P2[], w: number, big: number) => {
    const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x * U, 0, -y * U)), false, "centripetal");
    const L = c.getLength(), n = Math.max(1, Math.round(L / 14));
    const q = c.getSpacedPoints(n);
    q.forEach((p) => mark(p.x, p.z, w / 2 + 3));
    for (let i = 0; i < n; i++) mark((q[i].x + q[i + 1].x) / 2, (q[i].z + q[i + 1].z) / 2, w / 2 + 3);
    strip(q, w, big, 0.12 + big * 0.05);
    let acc = 0;
    for (let i = 0; i < n; i++) {
      const a = q[i], b = q[i + 1], l = a.distanceTo(b), nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l;
      acc += l;
      if (acc > 26) {
        acc = 0;
        for (const sd of [-1, 1]) lamps.push(a.x + nx * sd * (w / 2 + 0.6), 3.4, a.z + nz * sd * (w / 2 + 0.6), 1);
      }
      for (let k = 0; k < (opt.lite ? 1 : 2); k++)
        for (const sd of [-1, 1]) {
          if (rnd() > 0.62) continue;
          const off = sd * w * (0.14 + 0.2 * (k + rnd() * 0.4));
          const A = new THREE.Vector3(a.x + nx * off, 0.7, a.z + nz * off), B = new THREE.Vector3(b.x + nx * off, 0.7, b.z + nz * off);
          cars.push(sd > 0 ? { a: B, b: A, o: rnd(), s: 9 + rnd() * 5, l } : { a: A, b: B, o: rnd(), s: 9 + rnd() * 5, l });
        }
    }
  };
  ROADS.forEach((r) => road(r.pts, r.w, 1));
  const street = (x0: number, z0: number, x1: number, z1: number, w: number) => {
    const a = new THREE.Vector3(x0, 0, z0), b = new THREE.Vector3(x1, 0, z1), L = a.distanceTo(b);
    strip([a, b], w, 0, 0.1);
    for (let s = 6; s < L; s += 2) {
      const t = s / L, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      mark(x, z, w / 2);
      if (Math.floor(s) % 34 === 6 && s % 2 < 1) lamps.push(x + (z1 === z0 ? 0 : w / 2), 2.6, z + (z1 === z0 ? w / 2 : 0), 0.6);
    }
  };

  // ---------- imaratein ----------
  type Inst = { x: number; z: number; w: number; h: number; d: number; r: number };
  const houses: Inst[] = [], blocks: Inst[] = [], towers: Inst[] = [], trees: { x: number; y: number; z: number; s: number }[] = [];
  const ground = new Build();
  const plate = (x: number, z: number, w: number, d: number, c: string, y = 0.05, ry = 0) => {
    const g = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2);
    ground.add(g, new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z), c);
    g.dispose();
  };
  const tree = (x: number, z: number, s = 1, y = 0) => trees.push({ x, y, z, s: s * (0.75 + rnd() * 0.6) });

  // Rawal Lake, Ravi, pehle se bari khali jagahen
  const lakeShape = new THREE.Shape(new THREE.SplineCurve([...LAKE, LAKE[0]].map(([x, y]) => new THREE.Vector2(x * U, y * U))).getPoints(80));
  const raviC = new THREE.CatmullRomCurve3(RAVI.map(([x, y]) => new THREE.Vector3(x * U, 0, -y * U))).getSpacedPoints(60);
  for (let x = 300; x < 620; x += 4) for (let y = -630; y < -350; y += 4) if (inPoly(x / U, y / U, LAKE)) mark(x, -y, 8);
  raviC.forEach((p) => mark(p.x, p.z, 30));
  const SX = SEASON[0] * U, SZ = -SEASON[1] * U;
  for (let a = -62; a <= 62; a += 4) for (let b = -30; b <= 42; b += 4) taken[at(SX + a, SZ + b)] = 1;
  for (const p of PLACES) if (p.kind === "landmark" && !["blue-area", "rawalpindi", "rawal-lake", "lahore"].includes(p.id)) mark(p.at[0] * U, -p.at[1] * U, p.id === "airport" ? 120 : p.id === "faisal-mosque" ? 58 : 44);

  // ek sector: 4 x 4 gali, beech me markaz, kinare par hari patti
  const sector = (cx: number, cz: number, w: number, d: number, kind: "homes" | "park" | "industry") => {
    plate(cx, cz, w, d, kind === "park" ? "#213818" : "#5a5446");
    if (kind === "park") {
      for (let i = 0; i < 330; i++) {
        const x = cx + (rnd() - 0.5) * w * 0.94, z = cz + (rnd() - 0.5) * d * 0.94;
        if (free(x, z, 3, 3)) tree(x, z, 1.25);
      }
      street(cx - w / 2, cz, cx + w / 2, cz, 4);
      street(cx, cz - d / 2, cx, cz + d / 2, 4);
      return;
    }
    const nx = Math.max(1, Math.round(w / 46)), nz = Math.max(1, Math.round(d / 46));
    const bw = w / nx, bd = d / nz;
    for (let i = 0; i <= nx; i++) street(cx - w / 2 + i * bw, cz - d / 2, cx - w / 2 + i * bw, cz + d / 2, i % 2 ? 4.4 : 6);
    for (let i = 0; i <= nz; i++) street(cx - w / 2, cz - d / 2 + i * bd, cx + w / 2, cz - d / 2 + i * bd, i % 2 ? 4.4 : 6);
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const x0 = cx - w / 2 + (i + 0.5) * bw, z0 = cz - d / 2 + (j + 0.5) * bd;
        const mid = Math.abs(i - (nx - 1) / 2) < 1 && Math.abs(j - (nz - 1) / 2) < 1;
        const roll = rnd();
        if (kind === "industry" || (mid && nx > 2)) {
          for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
            const x = x0 + a * bw * 0.22, z = z0 + b * bd * 0.22, ww = bw * 0.36, dd = bd * 0.33;
            if (free(x, z, ww, dd)) blocks.push({ x, z, w: ww, h: kind === "industry" ? 4 + rnd() * 3 : 6 + Math.floor(rnd() * 5) * 2, d: dd, r: 0 });
          }
        } else if (roll < 0.1) {
          plate(x0, z0, bw - 7, bd - 7, "#26401d", 0.09);
          for (let k = 0; k < 16; k++) tree(x0 + (rnd() - 0.5) * (bw - 9), z0 + (rnd() - 0.5) * (bd - 9));
        } else {
          for (let a = 0; a < 3; a++)
            for (let b = 0; b < 2; b++) {
              const x = x0 - bw / 2 + 8.5 + a * ((bw - 17) / 2), z = z0 + (b ? 1 : -1) * bd * 0.215;
              const ww = 9 + rnd() * 2, dd = 10.5 + rnd() * 3;
              if (free(x, z, ww - 6, dd - 4)) houses.push({ x, z, w: ww, h: 3.7 + rnd() * 1.5, d: dd, r: b ? 0 : Math.PI });
              if (rnd() < 0.5 && free(x + 5.6, z, 1, 1)) tree(x + 5.6, z + (rnd() - 0.5) * 9, 0.8);
            }
        }
      }
  };
  for (const cx of COLS) {
    sector(cx * U, -1.13 * U, 184, 176, cx === -4 ? "park" : "homes"); // F
    sector(cx * U, 1.13 * U, 184, 176, "homes"); // G
    sector(cx * U, 3.3 * U, 184, 176, cx === 0 || cx === -2 ? "park" : cx < -7 ? "homes" : "industry"); // H
    if (cx > -9.5) sector(cx * U, 5.45 * U, 184, 176, cx === 0 ? "homes" : cx < -5 ? "homes" : "industry"); // I
    if (cx < 1) sector(cx * U, -2.72 * U, 184, 92, "homes"); // E
  }

  await tick();
  // Blue Area: Jinnah Avenue ke dono taraf oonchi imaratein
  road([[3.12, 0], [-1, 0], [-6, 0], [-11, 0]], 13, 1);
  for (let x = -230; x < 296; x += 14) {
    for (const sd of [-1, 1]) {
      const z = sd * 15.5, h = 12 + Math.floor(rnd() * 9) * 2 + (rnd() < 0.14 ? 18 : 0), w = 9 + rnd() * 3;
      if (free(x, z + sd * 1, 7, 6)) towers.push({ x, z, w, h, d: 11, r: sd > 0 ? 0 : Math.PI });
    }
  }

  // Rawalpindi: ghani, tang galiyan
  for (let x = -1010; x < 30; x += 13)
    for (let z = 690; z < 1200; z += 15) {
      const n = Math.sin(x * 0.021) * 40 + Math.sin(z * 0.03 + x * 0.01) * 40;
      if (z > 1150 + n || x < -960 + n) continue;
      const X = x + (rnd() - 0.5) * 5, Z = z + (rnd() - 0.5) * 5, w = 8 + rnd() * 4, d = 8 + rnd() * 5;
      if (rnd() < 0.09 || !free(X, Z, w, d)) continue;
      const c = Math.hypot(x + 500, z - 960);
      if (rnd() < (c < 170 ? 0.4 : 0.1)) blocks.push({ x: X, z: Z, w, h: 6 + Math.floor(rnd() * 4) * 2, d, r: 0 });
      else houses.push({ x: X, z: Z, w, h: 3.6 + rnd() * 2.6, d, r: Math.floor(rnd() * 4) * (Math.PI / 2) });
    }
  plate(-490, 930, 1080, 520, "#4e483d", 0.03);
  for (let x = -980; x < 20; x += 78) street(x, 685, x + 20, 1170, 5);
  for (let z = 730; z < 1170; z += 74) street(-980, z, 20, z + 12, 5);

  await tick();
  // Societies (Islamabad + Lahore): har ek ka apna chhota shehar
  const gates = new Build();
  const walls: Inst[] = [];
  PLACES.forEach((p, idx) => {
    if (p.kind === "landmark" || p.kind === "sector") return;
    const cx = p.at[0] * U, cz = -p.at[1] * U, R = rng(idx * 97 + 5), ry = ((idx * 37) % 24) / 50 - 0.24, S = 138;
    const T = (x: number, z: number): [number, number] => [cx + x * Math.cos(ry) + z * Math.sin(ry), cz - x * Math.sin(ry) + z * Math.cos(ry)];
    plate(cx, cz, S + 14, S + 14, "#454636", 0.04, ry);
    const st = (x0: number, z0: number, x1: number, z1: number, w: number) => street(...T(x0, z0), ...T(x1, z1), w);
    for (const q of [-1, 1]) {
      st((q * S) / 2, -S / 2, (q * S) / 2, S / 2, 5);
      st(-S / 2, (q * S) / 2, S / 2, (q * S) / 2, 5);
      st(q * S * 0.25, -S / 2, q * S * 0.25, S / 2, 4);
      st(-S / 2, q * S * 0.22, S / 2, q * S * 0.22, 4);
    }
    st(0, 18, 0, S / 2 + 22, 9);
    // beech ka park, masjid
    const [mx, mz] = T(0, 0);
    plate(mx, mz, 58, 50, "#28431e", 0.08, ry);
    gates.box(mx, 0, mz, 11, 5, 11, "#d9cdb8", 3, ry);
    gates.add(new THREE.SphereGeometry(4.4, 16, 8, 0, 6.3, 0, 1.6), new THREE.Matrix4().makeTranslation(mx, 5, mz), "#e6dcc8", 3);
    const [tx, tz] = T(8.5, 6);
    gates.cyl(tx, 0, tz, 0.9, 0.7, 15, "#e0d5c0", 3, 8).cyl(tx, 15, tz, 1, 0, 3, "#ffb35a", 2, 8);
    for (let k = 0; k < 26; k++) {
      const [x, z] = T((R() - 0.5) * 54, (R() - 0.5) * 46);
      if (Math.hypot(x - mx, z - mz) > 11) tree(x, z, 0.95);
    }
    for (let a = 0; a < 12; a++)
      for (let b = 0; b < 9; b++) {
        const lx = -S / 2 + 8 + a * ((S - 16) / 11), lz = -S / 2 + 9 + b * ((S - 18) / 8);
        if (Math.abs(lx) < 32 && Math.abs(lz) < 28) continue;
        const [x, z] = T(lx, lz);
        if (Math.abs(lx) < 9 && lz > 0) continue;
        const w = 8.2 + R() * 1.6, d = 9 + R() * 2;
        if (!free(x, z, 3, 3)) continue;
        if (Math.abs(lx) < 24 && lz > 26) blocks.push({ x, z, w: w + 1, h: 6 + Math.floor(R() * 3) * 2, d, r: ry });
        else houses.push({ x, z, w, h: 3.5 + R() * 1.4, d, r: ry + (b % 2 ? 0 : Math.PI) });
      }
    // darwaza (gate)
    const g = (x: number, y: number, z: number, w: number, h: number, d: number, c: string, k: number) => gates.box(...((q) => [q[0], y, q[1]] as [number, number, number])(T(x, z)), w, h, d, c, k, ry);
    for (const q of [-1, 1]) {
      g(q * 8, 0, S / 2 + 10, 3.4, 11, 3.4, "#d8c9ae", 3);
      g(q * 8, 11, S / 2 + 10, 4.2, 0.7, 4.2, "#ff8a2a", 2);
      g(q * 26, 0, S / 2 + 10, 30, 2, 0.8, "#b9ab92", 0);
      const [wx, wz] = T(q * 24, S / 2 + 10);
      walls.push({ x: wx, z: wz, w: 35, h: 2, d: 1.6, r: ry });
    }
    g(0, 8.4, S / 2 + 10, 17, 2.6, 1.8, "#efe0c4", 3);
    g(0, 9.1, S / 2 + 10.95, 12, 1.1, 0.2, "#ffb04a", 2);
  });

  // Lahore ka baqi shehar
  for (let i = 0; i < 4200; i++) {
    const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 300, x = -1300 + Math.cos(a) * r * 1.15, z = 1830 + Math.sin(a) * r * 0.75, w = 8 + rnd() * 4;
    if (!free(x, z, w + 3, w + 3)) continue;
    mark(x, z, 7);
    if (rnd() < 0.24) blocks.push({ x, z, w, h: 6 + Math.floor(rnd() * 6) * 2, d: w, r: 0 });
    else houses.push({ x, z, w, h: 4 + rnd() * 2, d: w + 1, r: 0 });
  }
  // khule ilaqe: chhote gaon aur darakht
  for (let i = 0; i < 1500; i++) {
    const x = -2500 + rnd() * 4000, y = 8.5 - rnd() * 24;
    if (y > footOf(x / U) - 0.3) continue;
    const z = -y * U;
    if (!free(x, z, 15, 15)) continue;
    const nearCity = x > -1100 && x < 420 && z < 700;
    if (!nearCity && rnd() < 0.42) {
      houses.push({ x, z, w: 8 + rnd() * 3, h: 3 + rnd() * 1.5, d: 8 + rnd() * 3, r: rnd() * 3 });
      mark(x, z, 8);
    } else for (let k = 0; k < 3; k++) tree(x + rnd() * 14 - 7, z + rnd() * 14 - 7, 1.1);
  }

  await tick();
  // ---------- ghar / plaza / tower ki shakal (1 x 1 x 1) ----------
  const unit = (list: [number, number, number, number, number, number, number][]) => {
    const g = new Build();
    for (const [x, y, z, w, h, d, k] of list) g.box(x, y, z, w, h, d, "#ffffff", k);
    return g.geometry();
  };
  // aK 3 = lakri / loha (darwaza, gate)
  const street_: [number, number, number, number, number, number, number][] = [[-0.3, 0, 0.375, 0.13, 0.36, 0.02, 3], [-0.16, 0, 0.5, 0.68, 0.3, 0.025, 0], [0.34, 0, 0.5, 0.32, 0.33, 0.02, 3]];
  const gHouse = unit([
    ...(opt.lite ? [] : street_),
    [0, 0, -0.06, 1, 0.52, 0.86, 1],
    [-0.12, 0.52, -0.12, 0.74, 0.42, 0.7, 1],
    [0.26, 0.5, 0.2, 0.46, 0.03, 0.44, 0],
    [-0.12, 0.94, -0.12, 0.78, 0.04, 0.74, 0],
    [-0.3, 0.98, -0.3, 0.24, 0.13, 0.24, 0],
  ]);
  const gBlock = unit([
    [0, 0, 0, 1, 0.97, 1, 1],
    [0, 0.97, 0, 1.03, 0.03, 1.03, 0],
    [0.2, 1, -0.2, 0.3, 0.12, 0.3, 0],
    [-0.25, 1, 0.2, 0.18, 0.07, 0.2, 0],
  ]);
  const gTower = unit([
    [0, 0, 0, 1.06, 0.12, 1.06, 1],
    [0, 0.12, 0, 0.94, 0.84, 0.94, 1],
    [0, 0.96, 0, 0.98, 0.02, 0.98, 2],
    [0, 0.98, 0, 0.5, 0.07, 0.5, 0],
  ]);
  const instMat = (cw: number, fh: number, share: number) =>
    sm({
      vertex: `attribute float aK; varying vec3 vP, vN, vL; varying float vH; flat varying float vK; flat varying vec2 vS;
        void main(){ vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
          vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vP = w.xyz; vL = position * sc; vH = sc.y;
          vN = normalize(mat3(instanceMatrix) * (normal / (sc * sc))); vK = aK + (abs(normal.x) > 0.5 ? 0.25 : 0.0); vS = floor(mod(instanceMatrix[3].xz, 97.0)); gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragment: WINDOWS + `varying vec3 vP, vN, vL; varying float vH; flat varying float vK; flat varying vec2 vS;
        void main(){ vec3 n = normalize(vN); float r = h21(vS), r2 = h21(vS + 3.3);
          vec3 alb = r < 0.34 ? vec3(0.62, 0.54, 0.42) : r < 0.6 ? vec3(0.50, 0.41, 0.30) : r < 0.82 ? vec3(0.70, 0.66, 0.59) : r < 0.93 ? vec3(0.40, 0.22, 0.14) : vec3(0.30, 0.32, 0.35);
          alb *= 0.8 + 0.3 * r2;
          alb *= 0.93 + 0.14 * vn(vec2(vP.x + vP.z, vP.y) * 2.2); if (n.y > 0.5) alb = mix(alb, vec3(0.30, 0.28, 0.27), 0.7) * (0.9 + 0.2 * vn(vP.xz * 0.6));
          if (vK > 2.9) { alb = r2 > 0.5 ? vec3(0.16, 0.085, 0.045) : vec3(0.06, 0.062, 0.068); float q = vP.y * 3.6, fw = fwidth(q); alb *= mix(0.35 + 0.65 * smoothstep(0.10, 0.10 + fw, fract(q)), 0.9, smoothstep(0.3, 0.9, fw)); }
          vec3 c = lit(alb, n, vP.y, 0.9, vP.xz);
          float side = fract(vK) > 0.1 ? 1.0 : 0.0; float k = floor(vK + 0.01);
          if (k > 1.5 && k < 2.5) c = mix(vec3(1.0, 0.52, 0.16) * (r2 > 0.4 ? 1.15 : 0.25), c, uDay);
          else if (k > 0.5 && k < 1.5 && abs(n.y) < 0.5) c = windows(c, (side > 0.5 ? vL.z : vL.x) + 50.0, vL.y, ${cw.toFixed(2)}, ${fh.toFixed(2)}, vS + side * 7.0, ${share.toFixed(2)}, vH * 0.965);
          gl_FragColor = outc(haze(c, vP), 1.0); }`,
    });
  const disposables: { dispose: () => void }[] = [];
  /** Tukron me (300 unit), taake jo screen par nahi wo bane hi nahi */
  const place = (g: THREE.BufferGeometry, m: THREE.Material, list: Inst[]) => {
    const cell = new Map<string, Inst[]>();
    for (const i of list) {
      const k = `${Math.floor(i.x / 420)},${Math.floor(i.z / 420)}`;
      (cell.get(k) ?? cell.set(k, []).get(k)!).push(i);
    }
    const o = new THREE.Object3D();
    for (const l of cell.values()) {
      const im = new THREE.InstancedMesh(g, m, l.length);
      l.forEach((i, k) => {
        o.position.set(i.x, 0.06, i.z);
        o.rotation.y = i.r;
        o.scale.set(i.w, i.h, i.d);
        o.updateMatrix();
        im.setMatrixAt(k, o.matrix);
      });
      im.computeBoundingSphere();
      scene.add(im);
      disposables.push(im);
    }
    disposables.push(g, m);
  };
  place(gHouse, instMat(2.3, 1.95, 0.5), houses);
  place(gBlock, instMat(1.9, 2, 0.62), blocks);
  place(gTower, instMat(1.7, 2, 0.68), towers);

  // ---------- zameen ----------
  const gm = sm({
    vertex: `varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragment: `varying vec3 vP; void main(){ float n = vn(vP.xz * 0.012), m = vn(vP.xz * 0.09);
      vec3 a = mix(vec3(0.085, 0.14, 0.06), vec3(0.17, 0.155, 0.09), smoothstep(0.42, 0.75, n)); a *= (0.7 + 0.6 * m) * grit(vP) * mix(1.0, 0.8, uDay);
      vec2 f = abs(fract(vP.xz / 46.0 + n) - 0.5); a *= 1.0 - 0.18 * smoothstep(0.47, 0.5, max(f.x, f.y));
      gl_FragColor = outc(haze(lit(a, vec3(0.0, 1.0, 0.0), 0.0, 0.9, vP.xz), vP), 1.0); }`,
  });
  const gMesh = new THREE.Mesh(new THREE.PlaneGeometry(12000, 9000).rotateX(-Math.PI / 2), gm);
  gMesh.position.set(-400, -0.2, 600);
  scene.add(gMesh);
  const body = bodyMaterial();
  const flat = new THREE.Mesh(ground.geometry(), body);
  scene.add(flat, new THREE.Mesh(gates.geometry(), body));

  // ---------- sarkon ka mesh: lamps ke gol peele dhabbe shader me ----------
  const rg = new THREE.BufferGeometry();
  rg.setAttribute("position", new THREE.Float32BufferAttribute(rP, 3));
  rg.setAttribute("aU", new THREE.Float32BufferAttribute(rU, 2));
  rg.setAttribute("aW", new THREE.Float32BufferAttribute(rW, 2));
  const rm = sm({
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertex: `attribute vec2 aU, aW; varying vec2 vU, vW; varying vec3 vP; void main(){ vU = aU; vW = aW; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragment: `varying vec2 vU, vW; varying vec3 vP;
      float ln(float x, float at, float w){ float f = fwidth(x); return (1.0 - smoothstep(w, w + f, abs(x - at))) * min(1.0, w * 2.0 / f); }
      void main(){ float x = vU.x * vW.x * 0.5, y = vU.y, big = vW.y;
        float e = vW.x * 0.5, p = pool(vP.xz);
        vec3 c = mix(vec3(0.055, 0.053, 0.058), vec3(0.115, 0.115, 0.120), uDay) * (0.8 + 0.4 * vn(vP.xz * 0.9)) * grit(vP);
        vec3 L = vec3(0.16, 0.20, 0.32) + vec3(1.0, 0.50, 0.13) * (p * 7.5 + 0.35);
        L = mix(L, vec3(0.28, 0.34, 0.44) + vec3(1.05, 0.94, 0.76) * (1.0 - shade(vP.xz)), uDay);
        c *= L;
        float dash = step(fract(y / 7.0), 0.5);
        float m = big > 0.5 ? ln(abs(x), e - 0.7, 0.10) + dash * ln(abs(x), e * 0.5, 0.09) : dash * ln(x, 0.0, 0.08);
        c += vec3(0.8, 0.72, 0.55) * m * (0.34 * (0.15 + p) + 0.42 * uDay);
        if (big > 0.5) c = mix(c, vec3(0.022, 0.050, 0.016) * L, ln(x, 0.0, 0.7));
        c = mix(c, vec3(0.30, 0.27, 0.23) * L * 0.5, smoothstep(0.93, 0.95, abs(vU.x)));
        gl_FragColor = outc(haze(c, vP), 1.0); }`,
  });
  const rMesh = new THREE.Mesh(rg, rm);
  scene.add(rMesh);

  // ---------- roshni ke nuqte ----------
  const px = { value: 1 };
  const dot = (list: number[], col: string, size: number) => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array((list.length / 4) * 3), s = new Float32Array(list.length / 4);
    for (let i = 0; i < s.length; i++) {
      p.set([list[i * 4], list[i * 4 + 1], list[i * 4 + 2]], i * 3);
      s[i] = list[i * 4 + 3];
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("aS", new THREE.BufferAttribute(s, 1));
    const m = sm({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uPx: px },
      vertex: `attribute float aS; uniform float uPx, uDay; varying float vA; void main(){ vec4 v = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v; float s = uPx * ${size.toFixed(1)} * aS / -v.z; gl_PointSize = clamp(s, 2.2, 90.0); vA = min(1.0, 0.25 + s / 2.2) * (1.0 - smoothstep(1400.0, 3600.0, -v.z) * 0.7) * (1.0 - uDay); if (uDay > 0.98) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
      fragment: `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = exp(-d * d * 22.0) * 1.3 + exp(-d * d * 4.0) * 0.20 * (1.0 - d); gl_FragColor = vec4(${col} * max(a, 0.0) * vA, 1.0); }`,
    });
    const o = new THREE.Points(g, m);
    o.renderOrder = 5;
    o.frustumCulled = false;
    scene.add(o);
    disposables.push(g, m);
  };

  // ---------- gaariyan: headlight / taillight, GPU par chalti hain ----------
  {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    const A = new Float32Array(cars.length * 3), B = new Float32Array(cars.length * 3), C = new Float32Array(cars.length * 2);
    cars.forEach((c, i) => {
      c.a.toArray(A, i * 3);
      c.b.toArray(B, i * 3);
      C.set([c.o, c.s / c.l], i * 2);
    });
    g.setAttribute("aA", new THREE.InstancedBufferAttribute(A, 3));
    g.setAttribute("aB", new THREE.InstancedBufferAttribute(B, 3));
    g.setAttribute("aT", new THREE.InstancedBufferAttribute(C, 2));
    g.instanceCount = cars.length;
    const m = sm({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertex: `uniform float uTime, uDay; attribute vec3 aA, aB; attribute vec2 aT; varying vec2 vQ; varying float vF, vA;
        void main(){ float t = fract(aT.x + uTime * aT.y); vec3 p = mix(aA, aB, t), d = normalize(aB - aA); vec3 s = vec3(-d.z, 0.0, d.x);
          vec3 v = normalize(cameraPosition - p); vF = step(0.0, dot(v, d)); vQ = position.xy; float D = distance(cameraPosition, p); float k = 1.0 + D * 0.0011;
          vA = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.92, t) * (1.0 - uDay);
          vec3 w = p + s * position.x * 0.62 * k + d * position.y * 1.5 * k + vec3(0.0, abs(position.x) * 0.0, 0.0);
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
      fragment: `varying vec2 vQ; varying float vF, vA; void main(){ float two = exp(-pow((abs(vQ.x) - 0.5) * 3.6, 2.0) - vQ.y * vQ.y * 5.0) + exp(-dot(vQ, vQ) * 3.0) * 0.35; vec3 c = mix(vec3(1.0, 0.09, 0.03) * 0.9, vec3(1.0, 0.86, 0.58) * 1.3, vF); gl_FragColor = vec4(c * two * vA, 1.0); }`,
    });
    const o = new THREE.Mesh(g, m);
    o.frustumCulled = false;
    scene.add(o);
    disposables.push(g, m);
  }

  // gaariyon ka jism (din me bhi, paidal bhi nazar aaye): GPU par wahi raasta
  {
    const b = new Build().box(0, 0.16, 0, 1.15, 0.5, 2.7, "#ffffff", 0).box(0, 0.66, -0.12, 1.0, 0.42, 1.5, "#0d1116", 0);
    for (const x of [-0.5, 0.5]) for (const z of [-0.85, 0.85]) b.box(x, 0, z, 0.2, 0.42, 0.46, "#050505", 0);
    const src = b.geometry(), g = new THREE.InstancedBufferGeometry();
    for (const n of ["position", "normal", "aCol"]) g.setAttribute(n, src.getAttribute(n));
    if (src.index) g.setIndex(src.index);
    const o0 = scene.children[scene.children.length - 1] as THREE.Mesh;
    for (const n of ["aA", "aB", "aT"]) g.setAttribute(n, o0.geometry.getAttribute(n));
    g.instanceCount = cars.length;
    const m = sm({
      vertex: `uniform float uTime; attribute vec3 aA, aB, aCol; attribute vec2 aT; varying vec3 vP, vN, vC;
        void main(){ float t = fract(aT.x + uTime * aT.y); vec3 p = mix(aA, aB, t), d = normalize(aB - aA), s = vec3(d.z, 0.0, -d.x); float k = smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.95, t) * step(distance(cameraPosition, p), 700.0);
          vP = vec3(p.x, 0.18, p.z) + (s * position.x + d * position.z + vec3(0.0, position.y, 0.0)) * k; vN = s * normal.x + d * normal.z + vec3(0.0, normal.y, 0.0);
          float r = fract(aT.x * 71.3); vec3 q = r < 0.42 ? vec3(0.80) : r < 0.6 ? vec3(0.32, 0.34, 0.37) : r < 0.78 ? vec3(0.03) : r < 0.9 ? vec3(0.32, 0.03, 0.02) : vec3(0.04, 0.09, 0.22); vC = aCol.r > 0.9 ? q : aCol;
          gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
      fragment: `varying vec3 vP, vN, vC; void main(){ vec3 n = normalize(vN); vec3 v = normalize(vP - cameraPosition), rf = reflect(v, n); vec3 c = lit(vC, n, 1.3, 1.0, vP.xz) + skyCol(vec3(rf.x, abs(rf.y), rf.z)) * (0.05 + 0.35 * pow(1.0 - abs(dot(v, n)), 4.0)); gl_FragColor = outc(haze(c, vP), 1.0); }`,
    });
    const o = new THREE.Mesh(g, m);
    o.frustumCulled = false;
    scene.add(o);
    disposables.push(g, m, src);
  }

  await tick();
  // ---------- Margalla ----------
  const hillH = (x: number, y: number) => {
    const f = footOf(x / U) * U, t = (y - f) / 100;
    if (t <= 0) return 0;
    const v = (a: number, b: number) => Math.sin(a * 0.011 + Math.sin(b * 0.007) * 1.4) * Math.cos(b * 0.009 + a * 0.004);
    const rise = Math.min(1, t / 3.4), ridge = Math.pow(rise, 0.95) * (150 + 46 * v(x, y) + 26 * v(x * 2.3 + 40, y * 2.1));
    const gully = 1 - 0.34 * Math.abs(Math.sin(x * 0.035 + Math.sin(y * 0.02) * 1.7)) * (1 - rise * 0.4);
    const back = Math.max(0, t - 3.4) * 24;
    return Math.max(0, ridge * gully * (x > 700 ? Math.max(0.25, 1 - (x - 700) / 1400) : 1) + back * (0.7 + 0.4 * v(x * 0.6, y * 0.7)));
  };
  {
    const nx = opt.lite ? 170 : 260, nt = opt.lite ? 44 : 70, pos: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nt; j++)
      for (let i = 0; i <= nx; i++) {
        const x = -3000 + (5600 * i) / nx, y = footOf(x / U) * U - 6 + Math.pow(j / nt, 1.35) * 1500;
        pos.push(x, hillH(x, y) - 0.3, -y);
      }
    for (let j = 0; j < nt; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const m = sm({
      side: THREE.DoubleSide,
      vertex: `varying vec3 vP, vN; void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragment: `varying vec3 vP, vN; void main(){ float d = distance(cameraPosition, vP); float k = 1.0 - smoothstep(500.0, 2200.0, d);
        float a = vn(vP.xz * 0.16 + vP.y * 0.1), b = vn(vP.xz * 0.45), c0 = vn(vP.xz * 0.02);
        vec3 n = normalize(vN + vec3(a - 0.5, 0.0, b - 0.5) * 0.9 * k);
        vec3 alb = mix(vec3(0.045, 0.085, 0.038), vec3(0.12, 0.15, 0.07), a * 0.6 + b * 0.4 * k); alb = mix(alb, vec3(0.24, 0.21, 0.16), smoothstep(0.66, 0.82, c0 * 0.6 + a * 0.4) * 0.6);
        vec3 c = lit(alb, n, 6.0, 0.8, vP.xz) * mix(1.25, 0.72, uDay); gl_FragColor = outc(haze(c, vP), 1.0); }`,
    });
    scene.add(new THREE.Mesh(g, m));
    disposables.push(g, m);
    // Daman-e-Koh ki bal khati sarak
    const w: number[] = [];
    for (let i = 0; i < 90; i++) {
      const t = i / 89, x = 60 + Math.sin(t * 15) * 46 * (1 - t * 0.3), y = 345 + t * 190;
      w.push(x, hillH(x, y) + 2.4, -y, 0.8);
    }
    for (let i = 0; i < 26; i++) w.push(60 + (rnd() - 0.5) * 26, hillH(60, 415) + 3 + rnd() * 3, -415 + (rnd() - 0.5) * 16, 1.1);
    lamps.push(...w);
  }

  // ---------- pani ----------
  const wm = sm({
    side: THREE.DoubleSide,
    vertex: `varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragment: `varying vec3 vP; void main(){ vec3 v = normalize(vP - cameraPosition); float a = vn(vP.xz * vec2(0.22, 0.5) + uTime * 0.25), b = vn(vP.xz * vec2(0.5, 0.2) - uTime * 0.2);
      vec3 n = normalize(vec3((a - 0.5) * 0.16, 1.0, (b - 0.5) * 0.16)); vec3 r = reflect(v, n); vec3 c = skyCol(vec3(r.x, abs(r.y) * 0.7, r.z)) * 0.8 + vec3(0.004, 0.012, 0.02);
      float s = pow(max(0.0, vn(vec2(vP.x * 0.13, vP.z * 0.013))), 5.0); c = mix(c + vec3(1.0, 0.6, 0.22) * s * smoothstep(0.52, 0.8, a) * 0.8, c * 0.62 + vec3(0.01, 0.05, 0.06), uDay); gl_FragColor = outc(haze(c, vP), 1.0); }`,
  });
  const lake = new THREE.Mesh(new THREE.ShapeGeometry(lakeShape, 40).rotateX(-Math.PI / 2), wm);
  lake.position.y = 0.2;
  scene.add(lake);
  {
    const p: number[] = [];
    for (let i = 0; i < raviC.length - 1; i++) {
      const a = raviC[i], b = raviC[i + 1], w = 17;
      p.push(a.x, 0.16, a.z - w, a.x, 0.16, a.z + w, b.x, 0.16, b.z + w, a.x, 0.16, a.z - w, b.x, 0.16, b.z + w, b.x, 0.16, b.z - w);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    scene.add(new THREE.Mesh(g, wm));
    disposables.push(g);
    lakeShape.getPoints(60).forEach((q, i) => i % 2 && lamps.push(q.x, 2.4, -q.y, 0.8));
  }

  // ---------- paidal chalne ke liye: deewaron ke andar na ghuso ----------
  const near = new Map<number, Inst[]>(), nk = (x: number, z: number) => Math.floor((x + 3000) / 24) * 1000 + Math.floor((z + 1500) / 24);
  for (const l of [houses, blocks, towers, walls]) for (const b of l) (near.get(nk(b.x, b.z)) ?? near.set(nk(b.x, b.z), []).get(nk(b.x, b.z))!).push(b);
  const blocked = (x: number, z: number) => {
    if (Math.abs(x - SX) < 41.8 && Math.abs(z - SZ) < 13.4) return true;
    if (Math.hypot(x - SX, z - SZ - 24.4) < 6.8) return true;
    if (x < X0 + 60 || x > X1 - 60 || z < Z0 + 60 || z > Z1 - 60 || hillH(x, -z) > 60 || inPoly(x / U, -z / U, LAKE)) return true;
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (const b of near.get(nk(x + i * 24, z + j * 24)) ?? []) {
          const dx = x - b.x, dz = z - b.z, c = Math.cos(b.r), s = Math.sin(b.r);
          if (Math.abs(dx * c - dz * s) < b.w / 2 + 0.5 && Math.abs(dx * s + dz * c) < b.d / 2 + 0.5) return true;
        }
    return false;
  };

  await tick();
  // ---------- darakht ----------
  {
    const g0 = new THREE.IcosahedronGeometry(1, 1), P = g0.getAttribute("position");
    const w = rng(3), seen = new Map<string, number>();
    for (let i = 0; i < P.count; i++) {
      const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => v.toFixed(2)).join();
      const f = seen.get(k) ?? 0.78 + w() * 0.44;
      seen.set(k, f);
      P.setXYZ(i, P.getX(i) * f, P.getY(i) * f * 0.95 + 1.75, P.getZ(i) * f);
    }
    g0.computeVertexNormals();
    const m = sm({
      vertex: `varying vec3 vP, vN; varying float vY, vR; void main(){ vec4 w = instanceMatrix * vec4(position, 1.0); vP = w.xyz; vN = normalize(position - vec3(0.0, 1.6, 0.0)); vY = position.y; vR = h21(instanceMatrix[3].xz); gl_Position = projectionMatrix * viewMatrix * w; }`.replace("varying vec3 vP", COMMON.slice(COMMON.indexOf("float h21"), COMMON.indexOf("float h31")) + "varying vec3 vP"),
      fragment: `varying vec3 vP, vN; varying float vY, vR; void main(){ float t = vn(vP.xz * 3.1 + vP.y * 2.7); vec3 e = normalize(cameraPosition - vP); float rim = abs(dot(normalize(vN), e)); float far = distance(cameraPosition, vP);
        if (far < 420.0 && rim < 0.55 && vn(vec2(vP.x + vP.z, vP.y * 1.3 + vP.x) * 2.6) > 0.28 + rim) discard;
        vec3 alb = mix(vec3(0.045, 0.085, 0.03), vec3(0.11, 0.13, 0.05), vR) * (0.55 + 0.9 * t); vec3 c = lit(alb, normalize(vN + (t - 0.5) * 0.8), vY * 1.4, 1.5, vP.xz) * (0.4 + 0.35 * vY); gl_FragColor = outc(haze(c, vP), 1.0); }`,
    });
    const list = opt.lite ? trees.filter((_, i) => i % 2 === 0) : trees;
    const cell = new Map<string, typeof trees>();
    for (const i of list) {
      const k = `${Math.floor(i.x / 420)},${Math.floor(i.z / 420)}`;
      (cell.get(k) ?? cell.set(k, []).get(k)!).push(i);
    }
    const o = new THREE.Object3D();
    for (const l of cell.values()) {
      const im = new THREE.InstancedMesh(g0, m, l.length);
      l.forEach((i, k) => {
        o.position.set(i.x, i.y, i.z);
        o.rotation.y = i.x;
        o.scale.setScalar(i.s * 1.45);
        o.updateMatrix();
        im.setMatrixAt(k, o.matrix);
      });
      im.computeBoundingSphere();
      scene.add(im);
      disposables.push(im);
    }
    disposables.push(g0, m);
  }

  await tick();
  // ---------- landmarks, Season Heights ----------
  const lm = new Build();
  const blue: number[] = [];
  addLandmarks(lm, lamps, blue, hillH);
  scene.add(new THREE.Mesh(lm.geometry(), body));
  const tower = await createTower(scene, body, SX, SZ, lamps);
  {
    const c = document.createElement("canvas"), k = 2048 / LM.w;
    c.width = 2048;
    c.height = 1728;
    const g = c.getContext("2d")!, s = document.createElement("canvas"), kz = c.height / LM.h;
    s.width = s.height = 64;
    const q = s.getContext("2d")!, r = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [t, a] of [[0, 0.62], [0.12, 0.55], [0.3, 0.33], [0.55, 0.13], [0.8, 0.03], [1, 0]]) r.addColorStop(t, `rgba(255,0,0,${a})`);
    q.fillStyle = r;
    q.fillRect(0, 0, 64, 64);
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = "lighter";
    const put = (x: number, z: number, rad: number, a: number) => {
      g.globalAlpha = a;
      g.drawImage(s, (x - rad - LM.x) * k, (z - rad - LM.z) * kz, rad * 2 * k, rad * 2 * kz);
    };
    for (let i = 0; i < lamps.length; i += 4) if (lamps[i + 1] < 16) put(lamps[i], lamps[i + 2], 15 + 13 * Math.min(1.4, lamps[i + 3]), 1);
    for (const l of [houses, blocks, towers]) for (const b of l) put(b.x, b.z, b.w * 1.5, 0.22);
    // din ke saaye (hara channel): imarat ka naqsha suraj ki ulti taraf khincha hua
    g.globalAlpha = 1;
    g.fillStyle = "#00ff00";
    const shadow = (b: Inst) => {
      const n = Math.max(2, Math.ceil(b.h / 4));
      for (let i = 0; i <= n; i++) {
        const f = (b.h * i) / n;
        g.setTransform(k * Math.cos(b.r), -kz * Math.sin(b.r), k * Math.sin(b.r), kz * Math.cos(b.r), (b.x + f * 0.76 - LM.x) * k, (b.z - f * 0.85 - LM.z) * kz);
        g.fillRect(-b.w / 2, -b.d / 2, b.w, b.d);
      }
    };
    for (const l of [houses, blocks, towers]) l.forEach(shadow);
    shadow({ x: SX, z: SZ, w: 82, h: 6, d: 25, r: 0 });
    shadow({ x: SX - 21, z: SZ - 1, w: 28, h: 48, d: 15, r: 0 });
    shadow({ x: SX + 21, z: SZ - 1, w: 28, h: 40, d: 15, r: 0 });
    for (const t of trees) if (t.y < 1) shadow({ x: t.x, z: t.z, w: t.s * 2, h: t.s * 2.4, d: t.s * 2, r: 0.6 });
    g.setTransform(1, 0, 0, 1, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.flipY = false;
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = 4;
    lightMap.value = t;
    disposables.push(t);
  }
  // khambe: sirf qareeb se bante hain
  {
    const src = new Build().box(0, 0, 0, 0.13, 1, 0.13, "#3b3d40", 0).box(0, 0.97, 0, 0.5, 0.03, 0.5, "#55575a", 0).geometry(), g = new THREE.InstancedBufferGeometry();
    for (const n of ["position", "normal", "aCol"]) g.setAttribute(n, src.getAttribute(n));
    const p: number[] = [];
    for (let i = 0; i < lamps.length; i += 4) if (lamps[i + 1] > 2.5 && lamps[i + 1] < 3.6) p.push(lamps[i], lamps[i + 1], lamps[i + 2]);
    g.setAttribute("aO", new THREE.InstancedBufferAttribute(new Float32Array(p), 3));
    g.instanceCount = p.length / 3;
    const m = sm({
      vertex: `attribute vec3 aO, aCol; varying vec3 vP, vN, vC; void main(){ float k = step(distance(cameraPosition, aO), 260.0); vP = vec3(aO.x, 0.0, aO.z) + position * vec3(1.0, aO.y, 1.0) * k; vN = normal; vC = aCol; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
      fragment: `varying vec3 vP, vN, vC; void main(){ gl_FragColor = outc(haze(lit(vC, normalize(vN), vP.y, 1.0, vP.xz), vP), 1.0); }`,
    });
    const o = new THREE.Mesh(g, m);
    o.frustumCulled = false;
    scene.add(o);
    disposables.push(g, m, src);
  }
  dot(lamps, "vec3(1.0, 0.63, 0.24)", 7.5);
  dot(blue, "vec3(0.45, 0.65, 1.0)", 5);

  // ---------- asmaan ----------
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(8000, 32, 20),
    sm({
      side: THREE.BackSide,
      depthWrite: false,
      vertex: `varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`,
      fragment: `varying vec3 vD; void main(){ vec3 d = normalize(vD); vec3 c = skyCol(d);
        vec2 q = d.xz / (d.y + 0.22); float cl = vn(q * 1.6 + 3.0) * 0.55 + vn(q * 3.7) * 0.3 + vn(q * 8.0) * 0.15; c += vec3(0.20, 0.10, 0.06) * smoothstep(0.52, 0.85, cl) * smoothstep(0.02, 0.2, d.y) * (1.0 - smoothstep(0.2, 0.7, d.y)) * 0.7 * (1.0 - uDay); c = mix(c, vec3(0.86, 0.88, 0.90), uDay * 0.75 * smoothstep(0.50, 0.80, cl) * smoothstep(0.03, 0.25, d.y));
        vec2 g = vec2(atan(d.z, d.x) * 90.0, d.y * 120.0), id = floor(g); float s = h21(id); vec2 o = fract(g) - vec2(h21(id + 1.3), h21(id + 7.7)) * 0.7 - 0.15; c += step(0.965, s) * exp(-dot(o, o) * 160.0) * (s - 0.955) * 22.0 * smoothstep(0.12, 0.5, d.y) * (1.0 - uDay);
        gl_FragColor = outc(c, 1.0); }`,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  scene.add(sky);

  // ---------- chuni hui jagah par roshni ka khamba ----------
  const bm = sm({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertex: `varying vec2 vQ; varying vec3 vN, vP; void main(){ vQ = uv; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragment: `varying vec2 vQ; varying vec3 vN, vP; void main(){ float f = abs(dot(normalize(vN), normalize(cameraPosition - vP))); gl_FragColor = vec4(vec3(1.0, 0.36, 0.03) * pow(1.0 - vQ.y, 1.6) * f * f * mix(0.5, 0.9, uDay), 1.0); }`,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 150, 28, 1, true).translate(0, 75, 0), bm);
  beam.visible = false;
  scene.add(beam);

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    px.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y;
  };
  resize();

  return {
    renderer,
    scene,
    camera,
    tower,
    ground: (x, z) => hillH(x, -z),
    blocked,
    setDay: (v) => {
      day.value = v;
    },
    beam: (p) => {
      beam.visible = !!p;
      if (p) beam.position.set(p[0] * U, 0, -p[1] * U);
    },
    frame: (dt) => {
      time.value = (time.value + dt) % 3600;
      renderer.render(scene, camera);
    },
    resize,
    setRatio: (r) => {
      renderer.setPixelRatio(r);
      resize();
    },
    dispose: () => {
      tower.dispose();
      disposables.forEach((d) => d.dispose());
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose());
      });
      renderer.dispose();
    },
  };
}