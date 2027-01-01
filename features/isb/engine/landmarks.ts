// FILE PATH: features/isb/engine/landmarks.ts   (NEW)
// Islamabad ki pehchan wali imaratein, saada geometry se: Faisal Mosque, Centaurus, Parliament, Monument, Daman-e-Koh,
// airport, aur Lahore ka Minar-e-Pakistan. Rang ke baad ka number: 1 khirkiyan, 2 khud roshan, 3 flood light.
import * as THREE from "three";
import type { Build } from "./geo";
import { PLACES, U } from "./map";

const pos = (id: string) => {
  const p = PLACES.find((x) => x.id === id)!;
  return [p.at[0] * U, -p.at[1] * U] as const;
};

export function addLandmarks(b: Build, lamps: number[], blue: number[], hillH: (x: number, y: number) => number) {
  // ---- Faisal Mosque: 8 rukh ka khema + 4 minar + sehan ----
  {
    const [x, z] = pos("faisal-mosque");
    b.box(x, 0, z + 8, 92, 1.6, 78, "#b9ac98", 3).box(x, 1.6, z + 27, 60, 0.5, 34, "#e9e2d4", 3);
    const H = 34, R = 23, I = 12, W = "#f3ecdf";
    const a = [x, H, z];
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * R, 2.2, z + j * R]);
    for (let i = 0; i < 4; i++) {
      const p = c[i], q = c[(i + 1) % 4];
      const m = [(p[0] + q[0]) / 2, 2.2, (p[2] + q[2]) / 2], mid = [x + ((m[0] - x) / R) * I, 2.2, z + ((m[2] - z) / R) * I], ridge = [x + ((m[0] - x) / R) * 7, H * 0.62, z + ((m[2] - z) / R) * 7];
      // khema ke do palle, beech me roshan tikon sheesha
      b.tri(a, p, ridge, W, 3).tri(a, ridge, q, W, 3).tri(ridge, p, mid, "#e6dccb", 3).tri(ridge, mid, q, "#e6dccb", 3);
      b.tri([mid[0], 3, mid[2]], [mid[0] * 0.55 + p[0] * 0.45, 2.4, mid[2] * 0.55 + p[2] * 0.45], [ridge[0], ridge[1] * 0.8, ridge[2]], "#ffbe62", 2);
      b.tri([mid[0], 3, mid[2]], [ridge[0], ridge[1] * 0.8, ridge[2]], [mid[0] * 0.55 + q[0] * 0.45, 2.4, mid[2] * 0.55 + q[2] * 0.45], "#ffb050", 2);
      const [mx, mz] = [x + Math.sign(p[0] - x) * 31, z + Math.sign(p[2] - z) * 31];
      b.box(mx, 0, mz, 3.4, 46, 3.4, W, 3).cyl(mx, 40, mz, 2.6, 2.6, 2, "#e9dfcd", 3, 4).cyl(mx, 46, mz, 2.4, 0.05, 13, W, 3, 4);
      lamps.push(mx, 59, mz, 1.2, mx, 1.5, mz + 3, 2.2);
    }
    b.cyl(x, H, z, 0.3, 0.05, 5, "#ffc860", 2, 6);
    for (let i = 0; i < 14; i++) for (const s of [-1, 1]) lamps.push(x + s * 34, 3, z - 24 + i * 6.4, 1.1);
    b.box(x, 1.8, z + 30, 34, 0.4, 13, "#0e3b48", 0);
  }
  // ---- Centaurus: 3 mudi hui towers, neeche mall, hotel ----
  {
    const [x, z] = pos("centaurus");
    b.box(x, 0, z, 62, 9, 24, "#cbbfae", 1).box(x, 9, z, 64, 0.8, 26, "#ffa648", 2).box(x + 24, 0, z - 5, 12, 26, 14, "#8d99a6", 1);
    [-18, -4, 10].forEach((dx, i) => {
      for (let f = 0; f < 23; f++) {
        const t = f / 22, w = 10.6 * (1 - 0.22 * t * t), s = Math.sin(t * 1.9) * 1.6;
        b.box(x + dx, 9.6 + f * 2, z - 3 + s, w, 1.72, 11.4 * (1 - 0.12 * t), i === 1 ? "#5e6e7e" : "#66788a", 1).box(x + dx, 9.6 + f * 2 + 1.72, z - 3 + s, w + 0.5, 0.28, 11.8 * (1 - 0.12 * t), "#d8d2c6", 0);
      }
      b.box(x + dx, 55.6, z - 1.4, 8.6, 1.1, 10.4, "#ffb765", 2).cyl(x + dx, 56.7, z - 1.4, 0.25, 0.1, 8, "#ff3a20", 2, 5);
      lamps.push(x + dx, 65, z - 1.4, 1.1);
    });
  }
  // ---- Parliament, President House, Supreme Court ----
  {
    const [x, z] = pos("parliament");
    const F = "#f1eadc";
    b.box(x, 0, z, 26, 1, 46, "#c9bfae", 3).box(x, 1, z, 18, 9, 38, F, 3).box(x, 10, z, 21, 1.4, 41, F, 3).box(x, 11.4, z, 13, 4, 26, F, 3);
    for (let i = 0; i < 12; i++) b.box(x - 9.8, 1, z - 17.6 + i * 3.2, 0.9, 9, 0.9, "#fff6e6", 3).box(x - 9.05, 1.6, z - 16 + i * 3.2, 0.2, 7.6, 1.9, "#ffb75c", 2);
    const z2 = z - 66;
    for (let i = 0; i < 5; i++) b.box(x + 6, i * 3, z2, 34 - i * 6, 3, 34 - i * 6, i % 2 ? "#e9dfcc" : F, i % 2 ? 1 : 3);
    const z3 = z + 64;
    b.box(x, 0, z3, 18, 10, 30, F, 3).box(x, 10, z3, 8, 6, 12, F, 3);
    for (let i = 0; i < 9; i++) b.box(x - 9.4, 0, z3 - 12 + i * 3, 0.9, 10, 0.9, "#fff2dc", 3);
    for (let i = 0; i < 16; i++) lamps.push(x - 15, 2.4, z - 24 + i * 3.2, 1);
  }
  // ---- Pakistan Monument: 4 bari pattiyan (soobe) aur 3 chhoti ----
  {
    const [x, z] = pos("monument");
    b.cyl(x, 0, z, 36, 27, 6, "#23391a", 0, 28).cyl(x, 6, z, 21, 21, 0.8, "#d8ccb8", 3, 28);
    const petal = (a: number, h: number, w: number, r0: number, col: string) => {
      const n = 9;
      const at = (t: number, s: number) => {
        const r = r0 + Math.sin(t * 1.5) * 9.5 * (h / 22), y = 6.8 + Math.sin(t * 1.35) * h, ww = w * Math.sin(Math.min(1, t * 0.86 + 0.16) * Math.PI) ** 0.7;
        const c = Math.cos(a + (s * ww) / (r + 5)), q = Math.sin(a + (s * ww) / (r + 5));
        return [x + c * r, y, z + q * r];
      };
      for (let i = 0; i < n; i++) for (const [s0, s1] of [[-1, 0], [0, 1]]) b.quad(at(i / n, s0), at(i / n, s1), at((i + 1) / n, s1), at((i + 1) / n, s0), col, 3);
    };
    for (let i = 0; i < 4; i++) petal(0.6 + i * 1.5708, 22, 7.6, 7, "#d99a6c");
    for (let i = 0; i < 4; i++) petal(0.6 + 0.785 + i * 1.5708, 13, 4.6, 8, "#c98458");
    b.cyl(x, 6.8, z, 3, 3, 0.4, "#ffc56e", 2, 5);
    for (let i = 0; i < 20; i++) lamps.push(x + Math.cos(i * 0.314) * 20, 7.6, z + Math.sin(i * 0.314) * 20, 1.3);
  }
  // ---- Daman-e-Koh ka chabutra ----
  {
    const [x, z] = pos("daman-e-koh"), h = hillH(x, -z);
    b.cyl(x, h - 6, z, 13, 12, 7.5, "#8f8371", 3, 18).box(x - 4, h + 1.5, z - 3, 9, 3.4, 6, "#d8c7a8", 1).box(x - 4, h + 4.9, z - 3, 10.4, 0.5, 7.4, "#ffab4e", 2);
    for (let i = 0; i < 18; i++) lamps.push(x + Math.cos(i * 0.35) * 12, h + 2.6, z + Math.sin(i * 0.35) * 12, 0.9);
  }
  // ---- Airport ----
  {
    const [x, z] = pos("airport");
    b.box(x, 0, z, 104, 7, 22, "#b9c0c8", 1).box(x, 0, z + 16, 116, 0.4, 14, "#4a4844", 0);
    for (let i = 0; i < 13; i++) {
      const a = -52 + i * 8, h = (t: number) => 8 + 3.4 * Math.sin(((t + 60) / 120) * Math.PI);
      b.quad([x + a, h(a), z - 14], [x + a + 8, h(a + 8), z - 14], [x + a + 8, h(a + 8) - 1, z + 15], [x + a, h(a) - 1, z + 15], "#e9e4da", 3);
    }
    b.cyl(x - 66, 0, z - 8, 2.6, 2, 22, "#d8d2c4", 3, 10).cyl(x - 66, 22, z - 8, 3, 4.6, 3.6, "#ffc777", 2, 10).cyl(x - 66, 25.6, z - 8, 4.8, 3, 1, "#e6dfd2", 3, 10);
    lamps.push(x - 66, 29, z - 8, 1.6);
    for (const r of [0, 1]) {
      const zz = z - 38 - r * 30;
      b.box(x, 0.1, zz, 240, 0.1, 9, "#2b2c30", 0);
      for (let i = 0; i <= 40; i++) for (const s of [-1, 1]) (i < 2 || i > 38 ? lamps : blue).push(x - 118 + i * 5.9, 0.8, zz + s * 5, 0.8);
      for (let i = 0; i < 12; i++) b.box(x - 100 + i * 18, 0.22, zz, 7, 0.06, 0.5, "#e8e4da", 2);
    }
    for (let i = 0; i < 6; i++) {
      const px = x - 44 + i * 17, pz = z - 21;
      b.box(px, 1.4, pz, 1.7, 1.7, 12, "#f4f2ee", 3).box(px, 1.7, pz, 12, 0.3, 2.4, "#dcdad6", 3).box(px, 3, pz - 5.4 + 10.8, 0.3, 3, 1.8, i % 2 ? "#1c7a3e" : "#d6541a", 3);
    }
  }
  // ---- Lahore: Minar-e-Pakistan + Badshahi jaisa sehan ----
  {
    const [x, z] = pos("lahore");
    b.cyl(x, 0, z, 17, 17, 1.4, "#b8aa94", 3, 5).cyl(x, 1.4, z, 9, 5.5, 4, "#e6dac4", 3, 10).cyl(x, 5.4, z, 3.6, 2, 38, "#f3e9d6", 3, 10).cyl(x, 43, z, 3.4, 3.4, 1, "#e6dac4", 3, 10).cyl(x, 44, z, 2, 1.7, 3.4, "#ffc26a", 2, 10);
    b.add(new THREE.SphereGeometry(2.1, 12, 8), new THREE.Matrix4().makeTranslation(x, 48, z), "#efe6d2", 3);
    lamps.push(x, 51, z, 1.4);
    const bx = x - 62, bz = z - 6;
    b.box(bx, 0, bz, 50, 1.2, 44, "#8c4b32", 3).box(bx, 1.2, bz - 14, 34, 9, 10, "#a5563a", 3);
    [-11, 0, 11].forEach((d, i) => b.add(new THREE.SphereGeometry(i === 1 ? 5.4 : 4.2, 16, 10), new THREE.Matrix4().makeTranslation(bx + d, 11, bz - 14), "#f3ead9", 3));
    for (const i of [-1, 1]) for (const j of [-1, 1]) b.cyl(bx + i * 25, 0, bz + j * 22, 1.7, 1.2, 24, "#a5563a", 3, 8).cyl(bx + i * 25, 24, bz + j * 22, 1.8, 0.1, 4, "#f0e6d4", 3, 8);
    for (let i = 0; i < 24; i++) lamps.push(bx + Math.cos(i * 0.262) * 30, 2, bz + Math.sin(i * 0.262) * 26, 1);
  }
}