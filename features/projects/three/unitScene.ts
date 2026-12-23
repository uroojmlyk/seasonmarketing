// FILE PATH: features/projects/three/unitScene.ts   (REPLACE)
//
// Ek apartment ka 3D plan (dollhouse: deewarein aadhi kati hui, upar se andar nazar aaye).
// Deewarein, darwaze, khirkiyan aur furniture features/projects/plan.ts se (2D plan jaisa hi).

import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { UnitType } from "@/lib/constants/projects";
import { floorFinish, planFurniture, planWalls, type FurnitureItem } from "../plan";

export interface UnitSceneApi {
  setUnit: (t: UnitType) => void;
  setActive: (on: boolean) => void;
  dispose: () => void;
}

const WALL_H = 1.35;
const WALL_T = 0.14;
const OUTER_T = 0.26;

function woodTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d")!;
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const plankW = 64;
  for (let x = 0; x < 512; x += plankW) {
    let y = -r() * 300;
    while (y < 512) {
      const len = 180 + r() * 220;
      const base = 168 + r() * 26;
      g.fillStyle = `rgb(${base},${base * 0.74},${base * 0.5})`;
      g.fillRect(x, y, plankW, len);
      for (let k = 0; k < 18; k++) {
        g.strokeStyle = `rgba(110,72,40,${0.05 + r() * 0.08})`;
        g.lineWidth = 1 + r() * 2;
        const gx = x + r() * plankW;
        g.beginPath();
        g.moveTo(gx, y);
        g.bezierCurveTo(gx + (r() - 0.5) * 10, y + len * 0.3, gx + (r() - 0.5) * 10, y + len * 0.7, gx + (r() - 0.5) * 6, y + len);
        g.stroke();
      }
      g.fillStyle = "rgba(70,45,25,0.35)";
      g.fillRect(x, y + len - 2, plankW, 2);
      y += len;
    }
    g.fillStyle = "rgba(70,45,25,0.4)";
    g.fillRect(x, 0, 2, 512);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

function tileTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#e9e6e1";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const v = 225 + Math.round(Math.random() * 14);
      g.fillStyle = `rgb(${v},${v - 2},${v - 6})`;
      g.fillRect(i * 64 + 1, j * 64 + 1, 62, 62);
    }
  g.strokeStyle = "#bdb8b0";
  g.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i, 256);
    g.moveTo(0, i);
    g.lineTo(256, i);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function rugTexture(seed: number) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const tones = [
    ["#cdbfae", "#b7a690"],
    ["#a7aeb3", "#8f979e"],
    ["#d6c3a8", "#bfa889"],
  ][seed % 3];
  g.fillStyle = tones[0];
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = tones[1];
  g.lineWidth = 3;
  g.strokeRect(10, 10, 108, 108);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `rgba(0,0,0,${Math.random() * 0.05})`;
    g.fillRect(Math.random() * 128, Math.random() * 128, 1, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createUnitScene(canvas: HTMLCanvasElement, initial: UnitType, lite: boolean): UnitSceneApi {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  const sun = new THREE.DirectionalLight("#fff1dc", 2.4);
  sun.position.set(-8, 18, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera as THREE.OrthographicCamera;
  sc.left = sc.bottom = -12;
  sc.right = sc.top = 12;
  sc.near = 1;
  sc.far = 60;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  scene.add(new THREE.HemisphereLight("#eef3ff", "#6b5a48", 0.9));

  const wood = woodTexture();
  const tile = tileTexture();
  const mats = {
    wall: new THREE.MeshStandardMaterial({ color: "#f4f1ec", roughness: 0.9 }),
    wallTop: new THREE.MeshStandardMaterial({ color: "#2b2b2e", roughness: 0.7 }),
    slab: new THREE.MeshStandardMaterial({ color: "#d8d2c8", roughness: 0.95 }),
    glass: new THREE.MeshPhysicalMaterial({ color: "#bcd6e4", roughness: 0.05, metalness: 0, transmission: 0, transparent: true, opacity: 0.35, depthWrite: false }),
    frame: new THREE.MeshStandardMaterial({ color: "#3a3a3d", roughness: 0.4, metalness: 0.5 }),
    fabric: new THREE.MeshStandardMaterial({ color: "#8d8a86", roughness: 0.95 }),
    fabricLight: new THREE.MeshStandardMaterial({ color: "#efe9e0", roughness: 0.95 }),
    duvet: new THREE.MeshStandardMaterial({ color: "#d9d3c8", roughness: 0.95 }),
    throwBlanket: new THREE.MeshStandardMaterial({ color: "#a07a58", roughness: 0.95 }),
    oak: new THREE.MeshStandardMaterial({ color: "#b48a5f", roughness: 0.6 }),
    walnut: new THREE.MeshStandardMaterial({ color: "#6e4b33", roughness: 0.55 }),
    white: new THREE.MeshStandardMaterial({ color: "#f6f4f0", roughness: 0.35 }),
    stone: new THREE.MeshStandardMaterial({ color: "#e4e0da", roughness: 0.25, metalness: 0.05 }),
    steel: new THREE.MeshStandardMaterial({ color: "#c9cbcf", roughness: 0.25, metalness: 0.8 }),
    black: new THREE.MeshStandardMaterial({ color: "#222225", roughness: 0.4 }),
    leaf: new THREE.MeshStandardMaterial({ color: "#4f7a3c", roughness: 0.8, flatShading: true }),
    pot: new THREE.MeshStandardMaterial({ color: "#c7b8a3", roughness: 0.8 }),
    ceramic: new THREE.MeshStandardMaterial({ color: "#fbfbfb", roughness: 0.15 }),
  };

  let root = new THREE.Group();
  scene.add(root);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minPolarAngle = 0.2;
  controls.maxPolarAngle = 1.2;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.5;

  const disposeGroup = (g: THREE.Object3D) =>
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
    });

  const box = (w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, round = 0) => {
    const geo = round ? new RoundedBoxGeometry(w, h, d, 2, Math.min(round, w / 2, h / 2, d / 2)) : new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    root.add(m);
    return m;
  };

  /** Plan (x, y) -> 3D (x, z). Unit ko beech me rakho. */
  let cx = 0;
  let cz = 0;
  const P = (x: number, y: number) => [x - cx, y - cz] as const;

  const furniture = (f: FurnitureItem, i: number) => {
    const [x, z] = P(f.x + f.w / 2, f.y + f.d / 2);
    const long = f.d > f.w; // lambai y (z) taraf
    switch (f.kind) {
      case "bed": {
        // Bistar ek group me: sirhana dayen deewar par ho to poora ghuma do
        const L = f.headRight ? f.w : f.d;
        const W = f.headRight ? f.d : f.w;
        const g = new THREE.Group();
        const add = (w: number, h: number, d: number, mat: THREE.Material, px: number, py: number, pz: number, r: number) => {
          const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, h / 2, w / 2, d / 2)), mat);
          m.position.set(px, py, pz);
          m.castShadow = m.receiveShadow = true;
          g.add(m);
        };
        add(W, 0.28, L, mats.oak, 0, 0.14, 0, 0.03);
        add(W - 0.06, 0.22, L - 0.12, mats.fabricLight, 0, 0.38, 0.04, 0.06);
        add(W - 0.02, 0.08, L * 0.62, mats.duvet, 0, 0.52, L * 0.19, 0.04);
        add(W + 0.02, 0.06, 0.45, mats.throwBlanket, 0, 0.57, L * 0.32, 0.02);
        add(W + 0.1, 0.9, 0.08, mats.walnut, 0, 0.55, -L / 2 - 0.02, 0.02);
        g.position.set(x, 0, z);
        if (f.headRight) g.rotation.y = -Math.PI / 2;
        root.add(g);
        break;
      }
      case "pillow":
        box(f.w, 0.14, f.d, mats.fabricLight, x, 0.56, z, 0.06);
        break;
      case "nightstand":
        box(f.w, f.h, f.d, mats.walnut, x, f.h / 2, z, 0.02);
        box(0.16, 0.22, 0.16, mats.ceramic, x, f.h + 0.11, z, 0.04);
        break;
      case "wardrobe":
        box(f.w, f.h, f.d, mats.white, x, f.h / 2, z, 0.01);
        break;
      case "sofa": {
        const L = long ? f.d : f.w;
        const Dd = long ? f.w : f.d;
        const g = new THREE.Group();
        const add = (w: number, h: number, d: number, mat: THREE.Material, px: number, py: number, pz: number) => {
          const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.06), mat);
          m.position.set(px, py, pz);
          m.castShadow = m.receiveShadow = true;
          g.add(m);
        };
        add(L, 0.42, Dd, mats.fabric, 0, 0.21, 0);
        add(L, 0.4, 0.22, mats.fabric, 0, 0.6, -Dd / 2 + 0.11);
        add(0.2, 0.25, Dd, mats.fabric, -L / 2 + 0.1, 0.52, 0);
        add(0.2, 0.25, Dd, mats.fabric, L / 2 - 0.1, 0.52, 0);
        for (let k = 0; k < 2; k++) add(L / 2 - 0.25, 0.12, Dd - 0.3, mats.fabricLight, -L / 4 + k * (L / 2) + (k ? -0.02 : 0.02), 0.48, 0.08);
        g.position.set(x, 0, z);
        // Peeth deewar ki taraf (x = 0 wali deewar)
        if (long) g.rotation.y = Math.PI / 2;
        root.add(g);
        break;
      }
      case "coffeeTable":
        box(f.w, 0.06, f.d, mats.walnut, x, f.h, z, 0.02);
        box(f.w - 0.1, f.h - 0.06, f.d - 0.1, mats.black, x, (f.h - 0.06) / 2, z);
        break;
      case "rug": {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(f.w, f.d), new THREE.MeshStandardMaterial({ map: rugTexture(i), roughness: 1 }));
        m.rotation.x = -Math.PI / 2;
        m.position.set(x, 0.012, z);
        m.receiveShadow = true;
        root.add(m);
        break;
      }
      case "tvUnit":
        box(f.w, f.h, f.d, mats.walnut, x, f.h / 2, z, 0.02);
        box(0.06, 0.62, long ? 1.3 : 0.06, mats.black, x + 0.05, f.h + 0.36, z);
        break;
      case "diningTable":
        box(f.w, 0.05, f.d, mats.oak, x, f.h, z, 0.02);
        for (const [dx, dz] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ])
          box(0.05, f.h, 0.05, mats.black, x + dx * (f.w / 2 - 0.08), f.h / 2, z + dz * (f.d / 2 - 0.08));
        break;
      case "chair":
        box(f.w, 0.06, f.d, mats.fabricLight, x, 0.46, z, 0.03);
        box(f.w, 0.42, 0.05, mats.fabricLight, x, 0.7, z + ((f.back ?? -1) * f.d) / 2, 0.02);
        box(f.w - 0.1, 0.43, f.d - 0.1, mats.black, x, 0.22, z);
        break;
      case "counter":
        box(f.w, f.h - 0.04, f.d, mats.walnut, x, (f.h - 0.04) / 2, z);
        box(f.w + 0.02, 0.04, f.d + 0.02, mats.stone, x, f.h - 0.02, z);
        box(0.42, 0.02, 0.36, mats.steel, x, f.h + 0.002, z - f.d * 0.15);
        break;
      case "island":
        box(f.w, f.h - 0.04, f.d, mats.white, x, (f.h - 0.04) / 2, z);
        box(f.w + 0.1, 0.04, f.d + 0.1, mats.stone, x, f.h - 0.02, z);
        break;
      case "fridge":
        box(f.w, f.h, f.d, mats.steel, x, f.h / 2, z, 0.02);
        break;
      case "vanity":
        box(f.w, f.h, f.d, mats.walnut, x, f.h / 2, z);
        box(f.w + 0.02, 0.04, f.d + 0.02, mats.ceramic, x, f.h, z);
        break;
      case "toilet": {
        // Peeth dayen deewar par
        box(0.2, 0.5, 0.38, mats.ceramic, x + f.w / 2 - 0.1, 0.25, z, 0.05);
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.4, 20), mats.ceramic);
        bowl.position.set(x - 0.06, 0.2, z);
        bowl.castShadow = true;
        root.add(bowl);
        break;
      }
      case "shower": {
        box(f.w, 0.05, f.d, mats.ceramic, x, 0.025, z);
        const gl = new THREE.Mesh(new THREE.BoxGeometry(f.w * 0.56, 1.2, 0.02), mats.glass);
        gl.position.set(x - f.w * 0.22, 0.6, z + (f.glassLow ? 1 : -1) * (f.d / 2));
        root.add(gl);
        break;
      }
      case "plant": {
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.36, 16), mats.pot);
        pot.position.set(x, 0.18, z);
        pot.castShadow = true;
        root.add(pot);
        for (let k = 0; k < 4; k++) {
          const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2 + k * 0.03, 0), mats.leaf);
          leaf.position.set(x + Math.sin(k * 2.1) * 0.1, 0.55 + k * 0.17, z + Math.cos(k * 2.1) * 0.1);
          leaf.castShadow = true;
          root.add(leaf);
        }
        break;
      }
    }
  };

  const build = (t: UnitType) => {
    disposeGroup(root);
    scene.remove(root);
    root = new THREE.Group();
    scene.add(root);
    cx = t.w / 2;
    cz = (t.d + (t.balcony ? 1.6 : 0)) / 2;

    // Neeche slab
    const bd = t.d + (t.balcony ? 1.6 : 0);
    box(t.w + 0.6, 0.3, bd + 0.6, mats.slab, 0, -0.16, 0);
    // Poore unit ka farsh (hall) wood
    const woodBase = wood.clone();
    woodBase.repeat.set(t.w / 1.6, t.d / 1.6);
    woodBase.needsUpdate = true;
    const base = new THREE.Mesh(new THREE.PlaneGeometry(t.w, t.d), new THREE.MeshStandardMaterial({ map: woodBase, roughness: 0.55 }));
    base.rotation.x = -Math.PI / 2;
    const [bx, bz] = P(t.w / 2, t.d / 2);
    base.position.set(bx, 0.001, bz);
    base.receiveShadow = true;
    root.add(base);
    // Kamron ka farsh
    for (const r of t.rooms) {
      const fin = floorFinish(r.kind);
      const tex = (fin === "wood" ? wood : tile).clone();
      tex.repeat.set(r.w / (fin === "wood" ? 1.6 : 1.2), r.d / (fin === "wood" ? 1.6 : 1.2));
      tex.needsUpdate = true;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(r.w, r.d), new THREE.MeshStandardMaterial({ map: tex, roughness: fin === "wood" ? 0.5 : 0.3 }));
      m.rotation.x = -Math.PI / 2;
      const [x, z] = P(r.x + r.w / 2, r.y + r.d / 2);
      m.position.set(x, 0.004, z);
      m.receiveShadow = true;
      root.add(m);
    }
    // Balcony
    if (t.balcony) {
      const tex = tile.clone();
      tex.repeat.set(t.balcony.w / 0.9, 1.6 / 0.9);
      tex.needsUpdate = true;
      const [x, z] = P(t.balcony.x + t.balcony.w / 2, t.d + 0.8);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(t.balcony.w, 1.6), new THREE.MeshStandardMaterial({ map: tex, color: "#d9d2c6", roughness: 0.6 }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.004, z);
      m.receiveShadow = true;
      root.add(m);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(t.balcony.w, 0.9, 0.03), mats.glass);
      rail.position.set(x, 0.45, z + 0.78);
      root.add(rail);
      box(t.balcony.w, 0.04, 0.06, mats.frame, x, 0.92, z + 0.78);
      box(0.5, 0.42, 0.5, mats.fabric, x - 0.5, 0.21, z - 0.1, 0.06);
      box(0.5, 0.42, 0.5, mats.fabric, x + 0.5, 0.21, z - 0.1, 0.06);
      const pt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 20), mats.walnut);
      pt.position.set(x, 0.25, z - 0.1);
      pt.castShadow = true;
      root.add(pt);
    }
    // Deewarein
    for (const w of planWalls(t)) {
      const horiz = Math.abs(w.y1 - w.y2) < 0.001;
      const len = horiz ? Math.abs(w.x2 - w.x1) : Math.abs(w.y2 - w.y1);
      const th = w.kind === "inner" ? WALL_T : OUTER_T;
      const [x, z] = P((w.x1 + w.x2) / 2, (w.y1 + w.y2) / 2);
      const sx = horiz ? len + (w.kind === "glass" ? 0 : th) : th;
      const sz = horiz ? th : len + th;
      if (w.kind === "glass") {
        box(sx, 0.42, sz * 0.8, mats.wall, x, 0.21, z);
        const gl = new THREE.Mesh(new THREE.BoxGeometry(sx, WALL_H - 0.42, 0.03), mats.glass);
        gl.position.set(x, 0.42 + (WALL_H - 0.42) / 2, z);
        root.add(gl);
        box(sx, 0.05, 0.08, mats.frame, x, WALL_H, z);
      } else {
        box(sx, WALL_H, sz, mats.wall, x, WALL_H / 2, z);
        // Kati hui deewar ka upar wala rang (plan jaisa)
        const top = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), mats.wallTop);
        top.rotation.x = -Math.PI / 2;
        top.position.set(x, WALL_H + 0.002, z);
        root.add(top);
      }
    }
    planFurniture(t).forEach(furniture);

    // Camera: poora unit frame me
    const size = Math.max(t.w, bd);
    controls.target.set(0, 0.4, 0);
    const dist = size * 2.15 + 4;
    camera.position.set(-dist * 0.55, dist * 0.78, dist * 0.62);
    controls.minDistance = size * 0.9;
    controls.maxDistance = size * 3;
    controls.update();
  };

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  build(initial);

  const stopRotate = () => (controls.autoRotate = false);
  canvas.addEventListener("pointerdown", stopRotate);

  let raf = 0;
  const tick = () => {
    raf = requestAnimationFrame(tick);
    controls.update();
    renderer.render(scene, camera);
  };
  const start = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  start();

  return {
    setUnit: (t) => build(t),
    setActive: (on) => (on ? start() : stop()),
    dispose: () => {
      stop();
      ro.disconnect();
      canvas.removeEventListener("pointerdown", stopRotate);
      controls.dispose();
      disposeGroup(root);
      wood.dispose();
      tile.dispose();
      Object.values(mats).forEach((m) => m.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}