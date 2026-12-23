// FILE PATH: features/projects/plan.ts   (REPLACE)
//
// Unit type ke kamron se: deewarein (darwazon ki jagah chhor kar), khirkiyan aur furniture.
// 2D floor plan (SVG) aur 3D unit dono yahi use karte hain, is liye dono hamesha match karte hain.
// Sab meter me. Unit ke andar: x = 0..w, y = 0 (corridor / entrance) .. d (bahar / balcony).

import type { Room, UnitType } from "@/lib/constants/projects";

export interface WallSeg {
  /** Seedhi deewar: horizontal (y fixed) ya vertical (x fixed) */
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** outer = unit ki deewar, inner = kamron ke beech, glass = bahar ki taraf khirki */
  kind: "outer" | "inner" | "glass";
}

export interface FurnitureItem {
  kind:
    | "bed"
    | "pillow"
    | "nightstand"
    | "wardrobe"
    | "sofa"
    | "coffeeTable"
    | "rug"
    | "tvUnit"
    | "diningTable"
    | "chair"
    | "counter"
    | "fridge"
    | "island"
    | "vanity"
    | "toilet"
    | "shower"
    | "plant";
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  /** Kursi: peeth kis taraf (-1 = y kam, 1 = y zyada) */
  back?: 1 | -1;
  /** Bistar ka sirhana dayen deewar par (warna corridor wali taraf, y kam) */
  headRight?: boolean;
  /** Shower ka sheesha y zyada wali taraf */
  glassLow?: boolean;
}

const EPS = 0.001;
const DOOR = 0.85;

function inRoom(r: Room, x: number, y: number) {
  return x > r.x + EPS && x < r.x + r.w - EPS && y > r.y + EPS && y < r.y + r.d - EPS;
}
function roomAt(rooms: Room[], x: number, y: number): Room | null {
  return rooms.find((r) => inRoom(r, x, y)) ?? null;
}
const open = (r: Room | null) => !r || r.kind === "living" || r.kind === "kitchen";

/** Intervals ka jor (union) */
function union(list: [number, number][]): [number, number][] {
  const s = [...list].sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  for (const [a, b] of s) {
    const last = out[out.length - 1];
    if (last && a <= last[1] + EPS) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}
/** Intervals me se gaps nikaalo */
function subtract(list: [number, number][], gaps: [number, number][]): [number, number][] {
  let cur = list;
  for (const [g1, g2] of gaps) {
    const next: [number, number][] = [];
    for (const [a, b] of cur) {
      if (g2 <= a || g1 >= b) next.push([a, b]);
      else {
        if (g1 > a + 0.05) next.push([a, g1]);
        if (g2 < b - 0.05) next.push([g2, b]);
      }
    }
    cur = next;
  }
  return cur;
}

export interface Door {
  /** h = horizontal deewar (y fixed), v = vertical (x fixed) */
  axis: "h" | "v";
  at: number;
  from: number;
  to: number;
}

/** Har band kamre (bedroom, bath, store) ka darwaza: pehle hall / living / kitchen ki taraf, warna bedroom ki taraf */
export function doorsFor(t: UnitType): Door[] {
  const doors: Door[] = [];
  for (const r of t.rooms) {
    if (r.kind === "living" || r.kind === "kitchen") continue;
    const edges: { axis: "h" | "v"; at: number; a: number; b: number; out: number }[] = [
      { axis: "h", at: r.y, a: r.x, b: r.x + r.w, out: -0.2 },
      { axis: "h", at: r.y + r.d, a: r.x, b: r.x + r.w, out: 0.2 },
      { axis: "v", at: r.x, a: r.y, b: r.y + r.d, out: -0.2 },
      { axis: "v", at: r.x + r.w, a: r.y, b: r.y + r.d, out: 0.2 },
    ];
    let best: { score: number; door: Door } | null = null;
    for (const e of edges) {
      // Unit ki bahar wali deewar par darwaza nahi
      if (e.axis === "h" && (e.at < EPS || e.at > t.d - EPS)) continue;
      if (e.axis === "v" && (e.at < EPS || e.at > t.w - EPS)) continue;
      for (const pass of [0, 1]) {
        // pass 0: hall / living / kitchen; pass 1: bedroom (sirf bath ke liye)
        if (pass === 1 && r.kind !== "bath") continue;
        let runStart = -1;
        const runs: [number, number][] = [];
        for (let s = e.a + 0.05; s <= e.b - 0.05 + EPS; s += 0.05) {
          const px = e.axis === "h" ? s : e.at + e.out;
          const py = e.axis === "h" ? e.at + e.out : s;
          const other = roomAt(t.rooms, px, py);
          const ok = pass === 0 ? open(other) : other?.kind === "bed";
          if (ok && runStart < 0) runStart = s;
          if ((!ok || s + 0.05 > e.b - 0.05 + EPS) && runStart >= 0) {
            runs.push([runStart, ok ? s : s - 0.05]);
            runStart = -1;
          }
        }
        for (const [a, b] of runs) {
          if (b - a < DOOR + 0.02) continue;
          const score = (pass === 0 ? 100 : 0) + (b - a);
          if (!best || score > best.score) {
            const from = b - a > 1.6 ? a + 0.15 : a + (b - a - DOOR) / 2;
            best = { score, door: { axis: e.axis, at: e.at, from, to: from + DOOR } };
          }
        }
      }
    }
    if (best) doors.push(best.door);
  }
  // Ghar ka darwaza: corridor wali deewar (y = 0) par, kitchen me
  const k = t.rooms.find((r) => r.kind === "kitchen");
  if (k) doors.push({ axis: "h", at: 0, from: k.x + 0.95, to: k.x + 0.95 + 0.95 });
  return doors;
}

export function planWalls(t: UnitType): WallSeg[] {
  const doors = doorsFor(t);
  const hLines = new Map<number, [number, number][]>();
  const vLines = new Map<number, [number, number][]>();
  const key = (n: number) => Math.round(n * 100) / 100;
  for (const r of t.rooms) {
    const add = (m: Map<number, [number, number][]>, at: number, a: number, b: number) => {
      const k2 = key(at);
      m.set(k2, [...(m.get(k2) ?? []), [a, b]]);
    };
    add(hLines, r.y, r.x, r.x + r.w);
    add(hLines, r.y + r.d, r.x, r.x + r.w);
    add(vLines, r.x, r.y, r.y + r.d);
    add(vLines, r.x + r.w, r.y, r.y + r.d);
  }
  // Unit ki poori bahar wali deewar
  hLines.set(0, [...(hLines.get(0) ?? []), [0, t.w]]);
  hLines.set(key(t.d), [...(hLines.get(key(t.d)) ?? []), [0, t.w]]);
  vLines.set(0, [...(vLines.get(0) ?? []), [0, t.d]]);
  vLines.set(key(t.w), [...(vLines.get(key(t.w)) ?? []), [0, t.d]]);

  const out: WallSeg[] = [];
  const emit = (axis: "h" | "v", at: number, a: number, b: number) => {
    // Kitchen aur living ke beech deewar nahi (open plan); deewar ko chhote tukdon me check karo
    const step = 0.1;
    let segStart = -1;
    for (let s = a; s <= b + EPS; s += step) {
      const mid = Math.min(s + step / 2, b - EPS);
      const p1 = axis === "h" ? roomAt(t.rooms, mid, at - 0.15) : roomAt(t.rooms, at - 0.15, mid);
      const p2 = axis === "h" ? roomAt(t.rooms, mid, at + 0.15) : roomAt(t.rooms, at + 0.15, mid);
      // Hall (khali jagah), living aur kitchen ke beech deewar nahi
      const isOpen = p1 !== p2 && open(p1) && open(p2);
      const inside = at > EPS && at < (axis === "h" ? t.d : t.w) - EPS;
      const wall = !(inside && isOpen) && s < b - EPS;
      if (wall && segStart < 0) segStart = s;
      if ((!wall || s + step > b + EPS) && segStart >= 0) {
        const end = wall ? b : s;
        if (end - segStart > 0.05) {
          const outer = !inside;
          const facade = axis === "h" && at > t.d - EPS;
          if (facade) {
            // Bahar ki taraf: living / bedroom me khirki (glass), baqi deewar
            let gStart = -1;
            for (let u = segStart; u <= end + EPS; u += step) {
              const rr = roomAt(t.rooms, Math.min(u + step / 2, end - EPS), at - 0.15);
              const glass = !!rr && (rr.kind === "living" || rr.kind === "bed") && u < end - EPS;
              if (glass && gStart < 0) {
                if (u > segStart + EPS) out.push({ x1: segStart, y1: at, x2: u, y2: at, kind: "outer" });
                gStart = u;
              }
              if ((!glass || u + step > end + EPS) && gStart >= 0) {
                const ge = glass ? end : u;
                out.push({ x1: gStart, y1: at, x2: ge, y2: at, kind: "glass" });
                segStart = ge;
                gStart = -1;
              }
            }
            if (segStart < end - 0.05) out.push({ x1: segStart, y1: at, x2: end, y2: at, kind: "outer" });
          } else if (axis === "h") out.push({ x1: segStart, y1: at, x2: end, y2: at, kind: outer ? "outer" : "inner" });
          else out.push({ x1: at, y1: segStart, x2: at, y2: end, kind: outer ? "outer" : "inner" });
        }
        segStart = -1;
      }
    }
  };
  for (const [at, list] of hLines) {
    const gaps = doors.filter((d) => d.axis === "h" && Math.abs(d.at - at) < 0.02).map((d) => [d.from, d.to] as [number, number]);
    for (const [a, b] of subtract(union(list), gaps)) emit("h", at, a, b);
  }
  for (const [at, list] of vLines) {
    const gaps = doors.filter((d) => d.axis === "v" && Math.abs(d.at - at) < 0.02).map((d) => [d.from, d.to] as [number, number]);
    for (const [a, b] of subtract(union(list), gaps)) emit("v", at, a, b);
  }
  return out;
}

/** Har kamre ka furniture (simple magar pehchana jaye) */
export function planFurniture(t: UnitType): FurnitureItem[] {
  const out: FurnitureItem[] = [];
  const put = (r: Room, kind: FurnitureItem["kind"], x: number, y: number, w: number, d: number, h: number, back?: 1 | -1) =>
    out.push({ kind, x: r.x + x, y: r.y + y, w, d, h, back });

  const doors = doorsFor(t);
  /** Is deewar ke is tukde par darwaza hai? (taake furniture darwaza band na kare) */
  const doorOn = (axis: "h" | "v", at: number, a: number, b: number) =>
    doors.some((o) => o.axis === axis && Math.abs(o.at - at) < 0.02 && o.from < b && o.to > a);

  for (const r of t.rooms) {
    const { w, d } = r;
    if (r.kind === "bed") {
      const master = /master/i.test(r.label);
      const bw = Math.min(master ? 1.8 : 1.6, w - 1.3);
      const bx = (w - bw) / 2;
      const headRight = doorOn("h", r.y, r.x + bx - 0.5, r.x + bx + bw + 0.5);
      if (headRight) {
        // Sirhana dayen deewar par: upar wali deewar me attached bath ka darwaza hai
        const by = d * 0.5 - bw / 2;
        out.push({ kind: "bed", x: r.x + w - 2.17, y: r.y + by, w: 2.05, d: bw, h: 0.5, headRight });
        out.push({ kind: "pillow", x: r.x + w - 0.62, y: r.y + by + 0.12, w: 0.42, d: bw / 2 - 0.18, h: 0.62, headRight });
        out.push({ kind: "pillow", x: r.x + w - 0.62, y: r.y + by + bw / 2 + 0.06, w: 0.42, d: bw / 2 - 0.18, h: 0.62, headRight });
        put(r, "nightstand", w - 0.52, by - 0.5, 0.4, 0.44, 0.5);
        put(r, "nightstand", w - 0.52, by + bw + 0.06, 0.4, 0.44, 0.5);
        put(r, "rug", w - 2.7, by - 0.3, 1.4, bw + 0.6, 0.01);
      } else {
        put(r, "bed", bx, 0.12, bw, 2.05, 0.5);
        put(r, "pillow", bx + 0.12, 0.2, bw / 2 - 0.18, 0.42, 0.62);
        put(r, "pillow", bx + bw / 2 + 0.06, 0.2, bw / 2 - 0.18, 0.42, 0.62);
        if (bx > 0.5) {
          put(r, "nightstand", bx - 0.5, 0.12, 0.44, 0.4, 0.5);
          put(r, "nightstand", bx + bw + 0.06, 0.12, 0.44, 0.4, 0.5);
        }
        put(r, "rug", bx - 0.3, 1.3, bw + 0.6, 1.4, 0.01);
      }
      if (d > 3.8) {
        const wy = Math.max(2.4, d - 2.1);
        const wl = Math.min(1.9, d - 2.5);
        const leftBlocked = doorOn("v", r.x, r.y + wy - 0.1, r.y + wy + wl + 0.1);
        put(r, "wardrobe", leftBlocked ? w - 0.65 : 0.05, wy, 0.6, wl, 2.1);
      }
      if (d > 5) put(r, "plant", w - 0.55, d - 0.6, 0.45, 0.45, 1.1);
    } else if (r.kind === "living") {
      const small = w < 4;
      const sofaLen = small ? 1.7 : 2.3;
      const ly = d * 0.66;
      put(r, "rug", 0.6, ly - (small ? 1.0 : 1.3), small ? 1.7 : 2.6, small ? 2.0 : 2.6, 0.01);
      put(r, "sofa", 0.08, ly - sofaLen / 2, 0.9, sofaLen, 0.8);
      put(r, "coffeeTable", small ? 1.2 : 1.45, ly - 0.45, small ? 0.6 : 0.8, 0.9, 0.42);
      put(r, "tvUnit", w - 0.45, ly - 0.9, 0.4, 1.8, 0.5);
      const tw = small ? 1.0 : 1.6;
      const tx = (w - tw) / 2;
      const ty = small ? 0.9 : d * 0.18;
      put(r, "diningTable", tx, ty, tw, 0.9, 0.75);
      put(r, "chair", tx + 0.12, ty - 0.5, 0.45, 0.45, 0.9, -1);
      put(r, "chair", tx + tw - 0.57, ty - 0.5, 0.45, 0.45, 0.9, -1);
      put(r, "chair", tx + 0.12, ty + 0.95, 0.45, 0.45, 0.9, 1);
      put(r, "chair", tx + tw - 0.57, ty + 0.95, 0.45, 0.45, 0.9, 1);
      put(r, "plant", w - 0.55, d - 0.6, 0.45, 0.45, 1.3);
    } else if (r.kind === "kitchen") {
      // Fridge kone me, phir counter: dayen deewar par bath ka darwaza khula rahe
      put(r, "fridge", 0.05, 0.08, 0.68, 0.7, 1.9);
      put(r, "counter", 0.05, 0.82, 0.62, d - 1.1, 0.9);
      if (w >= 3.4) put(r, "island", 1.55, d - 1.35, 1.4, 0.65, 0.9);
    } else if (r.kind === "bath") {
      // Shower darwaze se door wali deewar par, vanity aur commode dayen deewar par
      const doorBelow = doorOn("h", r.y + d, r.x, r.x + w);
      out.push({ kind: "shower", x: r.x + 0.05, y: r.y + (doorBelow ? 0.05 : d - 0.95), w: w - 0.1, d: 0.9, h: 2.0, glassLow: doorBelow });
      put(r, "vanity", w - 0.55, doorBelow ? 1.15 : 0.2, 0.5, w > 2.5 ? 1.2 : 0.95, 0.85);
      put(r, "toilet", w - 0.68, doorBelow ? 2.5 : w > 2.5 ? 1.55 : 1.35, 0.62, 0.4, 0.45);
    }
  }
  return out;
}

/** Plan ke liye kamre ka farsh: wood ya tile */
export const floorFinish = (kind: Room["kind"]): "wood" | "tile" => (kind === "bath" || kind === "kitchen" ? "tile" : "wood");

/* ---------- Andar ki sair (walk): kamre hamesha isi tarteeb me ---------- */

export type StopKind = "kitchen" | "living" | "balcony" | "bed" | "bath";

export interface WalkStop {
  /** File ka naam aur URL: "kitchen", "living-dining", "master-bedroom" ... */
  id: string;
  kind: StopKind;
  label: string;
  /** Kahan khare ho (plan ke meter) */
  x: number;
  y: number;
  /** Aate hi kis taraf dekhna hai (plan ka point) */
  lookX: number;
  lookY: number;
  /** Size meter me */
  w: number;
  d: number;
}

export const roomSlug = (label: string) =>
  label
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Tarteeb: darwaze se andar, kitchen, phir living, balcony, master bedroom aur us ka bath,
 * phir baqi bedrooms, aakhir me bath. Har apartment me yehi tarteeb, kabhi random nahi.
 */
export function walkStops(t: UnitType): WalkStop[] {
  const rank = (r: Room) => {
    if (r.kind === "kitchen") return 0;
    if (r.kind === "living") return 1;
    if (r.kind === "bed") return /master/i.test(r.label) || t.bedrooms === 1 ? 3 : 5;
    if (r.kind === "bath") return /master/i.test(r.label) ? 4 : 6;
    return 7;
  };
  const list = t.rooms
    .filter((r) => r.kind !== "store")
    .map((r) => ({ r, k: rank(r) }))
    .sort((a, b) => a.k - b.k || a.r.label.localeCompare(b.r.label));
  const out: WalkStop[] = [];
  for (const { r } of list) {
    const s: WalkStop = { id: roomSlug(r.label), kind: r.kind as StopKind, label: r.label, x: r.x + r.w / 2, y: r.y + r.d / 2, lookX: 0, lookY: 0, w: r.w, d: r.d };
    if (r.kind === "kitchen") {
      s.x = r.x + 1.35;
      s.y = r.y + 1.1;
      s.lookX = r.x + 0.9;
      s.lookY = r.y + r.d;
    } else if (r.kind === "living") {
      s.x = r.x + r.w * 0.55;
      s.y = r.y + r.d * 0.42;
      s.lookX = r.x + r.w * 0.25;
      s.lookY = r.y + r.d;
    } else if (r.kind === "bed") {
      const bed = planFurniture(t).find((f) => f.kind === "bed" && f.x >= r.x && f.x < r.x + r.w && f.y >= r.y && f.y < r.y + r.d);
      if (bed?.headRight) {
        // Darwaze ke paas khare ho kar: saamne bistar, us ke peeche khirki
        s.x = r.x + 0.85;
        s.y = bed.y - 0.6;
        s.lookX = bed.x + bed.w * 0.45;
        s.lookY = bed.y + bed.d;
      } else {
        s.y = r.y + Math.min(r.d - 0.55, 3.35);
        s.x = r.x + r.w * 0.42;
        s.lookX = r.x + r.w * 0.55;
        s.lookY = r.y;
      }
    } else if (r.kind === "bath") {
      const below = doorsFor(t).some((o) => o.axis === "h" && Math.abs(o.at - (r.y + r.d)) < 0.02 && o.from >= r.x && o.to <= r.x + r.w);
      s.x = r.x + Math.min(0.75, r.w * 0.36);
      s.y = below ? r.y + r.d - 0.95 : r.y + 1.05;
      s.lookX = r.x + r.w;
      // Basin aur sheesha saamne; bade bath me shower bhi nazar me
      s.lookY = below ? r.y + 1.1 : r.y + (r.w > 2.5 ? 1.5 : 0.95);
    }
    out.push(s);
    if (r.kind === "living" && t.balcony) {
      out.push({
        id: "balcony",
        kind: "balcony",
        label: "Balcony",
        x: t.balcony.x + t.balcony.w * 0.5,
        y: t.d + 0.75,
        lookX: t.balcony.x + t.balcony.w * 0.35,
        lookY: t.d + 6,
        w: t.balcony.w,
        d: 1.6,
      });
    }
  }
  return out;
}