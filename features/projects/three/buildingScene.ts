// FILE PATH: features/projects/three/buildingScene.ts   (NEW)
//
// Project explorer: towers ka 3D scene (golden hour, Islamabad jaisi pahariyan peeche).
// - Shuru me upar se (aerial) neeche tower tak camera aata hai, phir aahista ghoomta hai.
// - Floor par hover: safed sheeshe jaisi patti + callback (tooltip ke liye screen position).
// - Floor par click: onPick(tower, floor).
// Sirf three.js (koi texture file nahi): sheeshe, khirkiyan, zameen sab canvas se banti hain.

import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { ExplorerProject, Tower } from "@/lib/constants/projects";

export const FLOOR_H = 3.3;

export interface FloorHit {
  tower: string;
  floor: number;
  /** Tooltip ke liye canvas ke andar px (w = canvas ki chaurai) */
  x: number;
  y: number;
  w: number;
}

export interface BuildingSceneApi {
  /** Bahar se (list par hover) floor highlight */
  highlight: (tower: string | null, floor: number | null) => void;
  /** Kisi tower par camera le jao */
  focusTower: (tower: string | null) => void;
  /** Animation chalao / roko (dikh nahi raha to roko) */
  setActive: (on: boolean) => void;
  dispose: () => void;
}

interface Opts {
  canvas: HTMLCanvasElement;
  project: ExplorerProject;
  onHover: (hit: FloorHit | null) => void;
  onPick: (tower: string, floor: number) => void;
  /** Mobile / kamzor device: halki settings */
  lite: boolean;
  /** Shuru ki aerial flight (reduced motion par nahi) */
  intro: boolean;
}

/* ---------------- textures ---------------- */

function rand(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

/**
 * Residential facade: plaster ki deewar me khirkiyan (har manzil, har bay).
 * Do canvas: rang (map) aur "orm" (G = roughness, B = metalness): sheesha chamakdar, plaster khurdura.
 */
function facadeTextures(cols: number, rows: number, seed: number) {
  const pw = 40;
  const ph = 58;
  const W = cols * pw;
  const H = rows * ph;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const o = document.createElement("canvas");
  o.width = W;
  o.height = H;
  const m = o.getContext("2d")!;
  const r = rand(seed);
  // Plaster (garam off-white, halka noise)
  g.fillStyle = "#e9dfd1";
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < (W * H) / 90; i++) {
    g.fillStyle = `rgba(${150 + r() * 60},${130 + r() * 50},${110 + r() * 40},${r() * 0.06})`;
    g.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 3);
  }
  // orm: plaster = rough (G 220), metal 0
  m.fillStyle = "rgb(0,220,0)";
  m.fillRect(0, 0, W, H);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      // Har 4th bay me deewar (pier), baqi me khirki
      if (col % 4 === 3) continue;
      const x = col * pw + 4;
      const y = row * ph + 7;
      const w = pw - 8;
      const h = ph - 13;
      const v = r();
      // Sheesha: upar asmaan ka rang, neeche garam
      const gl = g.createLinearGradient(x, y, x, y + h);
      gl.addColorStop(0, "#b4c0d8");
      gl.addColorStop(0.6, "#8a93ad");
      gl.addColorStop(1, "#6b6f86");
      g.fillStyle = gl;
      g.fillRect(x, y, w, h);
      if (v < 0.18) {
        const lg = g.createLinearGradient(x, y, x, y + h);
        lg.addColorStop(0, "rgba(255,216,165,0.95)");
        lg.addColorStop(1, "rgba(222,160,98,0.95)");
        g.fillStyle = lg;
        g.fillRect(x + 2, y + 2, w - 4, h - 4);
      } else if (v < 0.5) {
        g.fillStyle = `rgba(${215 + r() * 30},${205 + r() * 25},${185 + r() * 25},${0.55 + r() * 0.3})`;
        const left = r() < 0.5;
        g.fillRect(left ? x + 2 : x + w * 0.45, y + 2, w * 0.55 - 2, h - 4);
      }
      // Frame aur beech ka mullion
      g.fillStyle = "#4a4a4e";
      g.fillRect(x, y, w, 2);
      g.fillRect(x, y + h - 2, w, 2);
      g.fillRect(x, y, 2, h);
      g.fillRect(x + w - 2, y, 2, h);
      g.fillRect(x + w / 2 - 1, y, 2, h);
      // Khirki ke neeche saya (sill)
      g.fillStyle = "rgba(90,70,50,0.18)";
      g.fillRect(x - 2, y + h, w + 4, 3);
      // orm: sheesha chamakdar aur metallic
      m.fillStyle = v < 0.18 ? "rgb(0,120,0)" : "rgb(0,40,190)";
      m.fillRect(x, y, w, h);
    }
    // Slab ki line (manzil)
    g.fillStyle = "rgba(120,100,80,0.18)";
    g.fillRect(0, row * ph, W, 2);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const orm = new THREE.CanvasTexture(o);
  orm.anisotropy = 8;
  return { map, orm };
}

/** Zameen: sarkein, ghaas, paving (site ke ird gird) */
function groundTexture() {
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const r = rand(77);
  g.fillStyle = "#6f7d48";
  g.fillRect(0, 0, S, S);
  // Ghaas me halka noise
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(${70 + r() * 50},${90 + r() * 40},${40 + r() * 25},0.35)`;
    g.fillRect(r() * S, r() * S, 2 + r() * 4, 2 + r() * 4);
  }
  // Site ka paving (sirf podium ke ird gird) aur lawn ke raste
  g.fillStyle = "#c4b49c";
  g.fillRect(S * 0.36, S * 0.445, S * 0.28, S * 0.11);
  g.fillStyle = "rgba(150,135,112,0.25)";
  for (let x = S * 0.36; x < S * 0.64; x += 6) for (let y = S * 0.445; y < S * 0.555; y += 6) if (r() < 0.25) g.fillRect(x, y, 6, 6);
  g.fillStyle = "#bfae95";
  g.fillRect(S * 0.495, S * 0.555, S * 0.01, S * 0.105);
  // Sarkein (patli, halki lines)
  g.fillStyle = "#4a4a4c";
  g.fillRect(0, S * 0.66, S, S * 0.04);
  g.fillRect(S * 0.18, 0, S * 0.035, S);
  g.fillRect(S * 0.82, 0, S * 0.035, S);
  g.fillStyle = "rgba(230,225,210,0.55)";
  for (let x = 0; x < S; x += 30) g.fillRect(x, S * 0.679, 10, 1.5);
  for (let y = 0; y < S; y += 30) {
    g.fillRect(S * 0.197, y, 1.5, 10);
    g.fillRect(S * 0.837, y, 1.5, 10);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/* ---------------- sky ---------------- */

const SUN_DIR = new THREE.Vector3(-0.5, 0.2, 0.84).normalize();

function makeSky() {
  const geo = new THREE.SphereGeometry(4000, 48, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { sunDir: { value: SUN_DIR.clone() } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      varying vec3 vDir; uniform vec3 sunDir;
      void main(){
        float h = clamp(vDir.y, -0.2, 1.0);
        vec3 top = vec3(0.18,0.22,0.46);
        vec3 mid = vec3(0.86,0.47,0.58);
        vec3 hor = vec3(1.0,0.6,0.36);
        vec3 col = mix(hor, mid, smoothstep(0.0, 0.1, h));
        col = mix(col, top, smoothstep(0.08, 0.42, h));
        if (h < 0.0) col = mix(hor, vec3(0.42,0.36,0.34), smoothstep(0.0,-0.15,h));
        float s = max(dot(normalize(vDir), normalize(sunDir)), 0.0);
        col += vec3(1.0,0.55,0.3) * pow(s, 10.0) * 0.45;
        col += vec3(1.0,0.86,0.62) * pow(s, 900.0) * 2.2;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  return new THREE.Mesh(geo, mat);
}

/** Peeche pahariyan (Margalla jaisi), dhundh me */
function makeHills(r: () => number) {
  const group = new THREE.Group();
  const layers = [
    { z: -1500, h: 240, color: "#4a5560", seed: 1 },
    { z: -1150, h: 175, color: "#465544", seed: 2 },
  ];
  for (const L of layers) {
    const W = 5200;
    const seg = 160;
    const geo = new THREE.PlaneGeometry(W, L.h * 2, seg, 1);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i <= seg; i++) {
      const x = (i / seg) * W - W / 2;
      const n = Math.sin(x * 0.0021 + L.seed) * 0.45 + Math.sin(x * 0.0057 + L.seed * 3) * 0.3 + Math.sin(x * 0.013) * 0.12 + r() * 0.05;
      const top = L.h * (0.55 + n * 0.5);
      pos.setY(i, top);
      pos.setY(i + seg + 1, -40);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: L.color, fog: true }));
    m.position.set(0, 0, L.z);
    group.add(m);
  }
  return group;
}

/* ---------------- tower ---------------- */

interface TowerBuild {
  tower: Tower;
  group: THREE.Group;
  pick: THREE.Mesh[];
  height: number;
}

function buildTower(project: ExplorerProject, tower: Tower, env: { glassMat: (seed: number, cols: number, rows: number) => THREE.Material; lite: boolean }): TowerBuild {
  const g = new THREE.Group();
  g.position.x = tower.offsetX;
  const W = tower.plateW;
  const D = tower.plateD;
  const levels = tower.floors + 1; // 0 = ground
  const H = levels * FLOOR_H;

  const concrete = new THREE.MeshStandardMaterial({ color: "#e9e1d4", roughness: 0.78, metalness: 0.02 });
  const dark = new THREE.MeshStandardMaterial({ color: "#2a2c30", roughness: 0.5, metalness: 0.4 });
  const fin = new THREE.MeshStandardMaterial({ color: "#efe7db", roughness: 0.8 });

  // Facade (char taraf): plaster + khirkiyan, har taraf alag texture
  const paneW = 1.5;
  const colsL = Math.round(W / paneW);
  const colsS = Math.round(D / paneW);
  const glassBox = new THREE.Group();
  const mk = (w: number, cols: number, seed: number, rotY: number, x: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H - FLOOR_H), env.glassMat(seed, cols, levels - 1));
    m.position.set(x, FLOOR_H + (H - FLOOR_H) / 2, z);
    m.rotation.y = rotY;
    m.receiveShadow = true;
    glassBox.add(m);
  };
  mk(W - 0.2, colsL, 11 + tower.id.charCodeAt(0), Math.PI, 0, -D / 2 + 0.1);
  mk(W - 0.2, colsL, 23 + tower.id.charCodeAt(0), 0, 0, D / 2 - 0.1);
  mk(D - 0.2, colsS, 37 + tower.id.charCodeAt(0), -Math.PI / 2, -W / 2 + 0.1, 0);
  mk(D - 0.2, colsS, 51 + tower.id.charCodeAt(0), Math.PI / 2, W / 2 - 0.1, 0);
  g.add(glassBox);
  // Andar ka core (sheeshe ke peeche andhera, shadows ke liye)
  const inner = new THREE.Mesh(new THREE.BoxGeometry(W - 1, H - FLOOR_H, D - 1), new THREE.MeshStandardMaterial({ color: "#1d1f24", roughness: 1 }));
  inner.position.y = FLOOR_H + (H - FLOOR_H) / 2;
  inner.castShadow = true;
  g.add(inner);

  // Lobby (ground floor): gehra sheesha aur upar canopy
  const lobby = new THREE.Mesh(new THREE.BoxGeometry(W - 1.5, FLOOR_H, D - 1.5), new THREE.MeshStandardMaterial({ color: "#2b2620", roughness: 0.25, metalness: 0.5, emissive: "#6b4a26", emissiveIntensity: 0.35 }));
  lobby.position.y = FLOOR_H / 2;
  g.add(lobby);
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 4), concrete);
  canopy.position.set(0, FLOOR_H - 0.2, D / 2 + 1.8);
  canopy.castShadow = true;
  g.add(canopy);

  // Floor slabs (har manzil par patti)
  const slabGeo = new THREE.BoxGeometry(W + 0.8, 0.38, D + 0.8);
  const slabs = new THREE.InstancedMesh(slabGeo, concrete, levels);
  const m4 = new THREE.Matrix4();
  for (let l = 1; l <= levels; l++) {
    m4.makeTranslation(0, l * FLOOR_H, 0);
    slabs.setMatrixAt(l - 1, m4);
  }
  slabs.castShadow = true;
  slabs.receiveShadow = true;
  g.add(slabs);

  // Pilasters: konon par aur har apartment ki hadd par (lambi taraf), slab se chhat tak
  const pilGeo = new THREE.BoxGeometry(0.9, H - FLOOR_H + 0.6, 0.55);
  const northX = [0, ...tower.slots.filter((x) => x.side === "north").map((x) => x.x), W];
  const southX = [0, ...tower.slots.filter((x) => x.side === "south").map((x) => x.x), tower.core.x, tower.core.x + tower.core.w, W];
  const pil: { x: number; z: number; rot: number }[] = [];
  for (const x of new Set(northX)) pil.push({ x: -W / 2 + x, z: -D / 2 - 0.22, rot: 0 });
  for (const x of new Set(southX)) pil.push({ x: -W / 2 + x, z: D / 2 + 0.22, rot: 0 });
  for (const z of [-D / 2, D / 2]) for (const x of [-W / 2 - 0.22, W / 2 + 0.22]) pil.push({ x, z: z * 0.999, rot: Math.PI / 2 });
  const fins = new THREE.InstancedMesh(pilGeo, fin, pil.length);
  pil.forEach((p0, i) => {
    m4.makeRotationY(p0.rot).setPosition(p0.x, FLOOR_H + (H - FLOOR_H) / 2 + 0.3, p0.z);
    fins.setMatrixAt(i, m4);
  });
  fins.castShadow = true;
  fins.receiveShadow = true;
  g.add(fins);

  // Balconies: har residential manzil par, har unit ki balcony (bahar ki taraf)
  const balconies: { x: number; z: number; w: number; dir: 1 | -1; y: number }[] = [];
  for (let f = tower.firstResidentialFloor; f <= tower.floors; f++) {
    for (const s of tower.slots) {
      const t = project.unitTypes.find((u) => u.id === s.type);
      if (!t?.balcony) continue;
      const dir = s.side === "north" ? -1 : 1;
      // North units ki balcony x ulta nahi; seedha slot ke x se
      const bx = -W / 2 + s.x + t.balcony.x + t.balcony.w / 2;
      balconies.push({ x: bx, z: dir * (D / 2 + 0.9), w: t.balcony.w, dir: dir as 1 | -1, y: f * FLOOR_H });
    }
  }
  const balGeo = new THREE.BoxGeometry(1, 0.22, 1.8);
  const balMesh = new THREE.InstancedMesh(balGeo, concrete, balconies.length);
  const railGeo = new THREE.PlaneGeometry(1, 1.05);
  const railMat = new THREE.MeshStandardMaterial({ color: "#a9c0cc", transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false });
  const railMesh = new THREE.InstancedMesh(railGeo, railMat, balconies.length);
  const capGeo = new THREE.BoxGeometry(1, 0.06, 0.08);
  const capMesh = new THREE.InstancedMesh(capGeo, dark, balconies.length);
  const sc = new THREE.Vector3();
  const q = new THREE.Quaternion();
  balconies.forEach((b, i) => {
    sc.set(b.w, 1, 1);
    m4.compose(new THREE.Vector3(b.x, b.y + 0.11, b.z), q, sc);
    balMesh.setMatrixAt(i, m4);
    m4.compose(new THREE.Vector3(b.x, b.y + 0.22 + 0.52, b.z + b.dir * 0.88), q, new THREE.Vector3(b.w, 1, 1));
    railMesh.setMatrixAt(i, m4);
    m4.compose(new THREE.Vector3(b.x, b.y + 1.27, b.z + b.dir * 0.88), q, new THREE.Vector3(b.w, 1, 1));
    capMesh.setMatrixAt(i, m4);
  });
  balMesh.castShadow = true;
  balMesh.receiveShadow = true;
  g.add(balMesh, railMesh, capMesh);

  // Chhat: parapet, crown frame, machine room, chhat par baagh
  const top = H;
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(W + 0.8, 1.2, D + 0.8), concrete);
  parapet.position.y = top + 0.6;
  parapet.castShadow = true;
  g.add(parapet);
  const crownMat = new THREE.MeshStandardMaterial({ color: "#efe6d8", roughness: 0.6 });
  const crownH = 4.5;
  const postGeo = new THREE.BoxGeometry(0.6, crownH, 0.6);
  for (const [x, z] of [
    [-W / 2, -D / 2],
    [W / 2, -D / 2],
    [-W / 2, D / 2],
    [W / 2, D / 2],
  ]) {
    const p = new THREE.Mesh(postGeo, crownMat);
    p.position.set(x, top + crownH / 2, z);
    p.castShadow = true;
    g.add(p);
  }
  for (const z of [-D / 2, D / 2]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.6, 0.6), crownMat);
    beam.position.set(0, top + crownH, z);
    beam.castShadow = true;
    g.add(beam);
  }
  for (const x of [-W / 2, W / 2]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, D + 0.6), crownMat);
    beam.position.set(x, top + crownH, 0);
    g.add(beam);
  }
  const mech = new THREE.Mesh(new THREE.BoxGeometry(10, 3.4, 8), concrete);
  mech.position.set(tower.core.x + tower.core.w / 2 - W / 2, top + 1.7, 3);
  mech.castShadow = true;
  g.add(mech);
  const garden = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 6), new THREE.MeshStandardMaterial({ color: "#5a7040", roughness: 1 }));
  garden.position.set(-W / 4, top + 0.25, -D / 4);
  g.add(garden);

  // Pick boxes (nazar nahi aate): har residential manzil
  const pick: THREE.Mesh[] = [];
  const pickMat = new THREE.MeshBasicMaterial({ visible: false });
  const pickGeo = new THREE.BoxGeometry(W + 2.6, FLOOR_H, D + 4.6);
  for (let f = tower.firstResidentialFloor; f <= tower.floors; f++) {
    const m = new THREE.Mesh(pickGeo, pickMat);
    m.position.y = f * FLOOR_H + FLOOR_H / 2;
    m.userData = { tower: tower.id, floor: f };
    g.add(m);
    pick.push(m);
  }
  return { tower, group: g, pick, height: H + crownH };
}

/* ---------------- scene ---------------- */

export function createBuildingScene(o: Opts): BuildingSceneApi {
  const { canvas, project, lite } = o;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const fogColor = new THREE.Color("#e29a7f");
  scene.fog = new THREE.Fog(fogColor, 320, 1700);

  const sky = makeSky();
  scene.add(sky);

  // Reflections ke liye environment (sirf asmaan se)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.add(makeSky());
  const envRT = pmrem.fromScene(envScene, 0.02);
  scene.environment = envRT.texture;
  (envScene.children[0] as THREE.Mesh).geometry.dispose();

  const camera = new THREE.PerspectiveCamera(36, 1, 1, 6000);

  // Roshni: neechi dhoop (golden hour) + asmaan
  const sun = new THREE.DirectionalLight("#ffc08a", 3.1);
  sun.position.copy(SUN_DIR).multiplyScalar(300);
  sun.castShadow = true;
  sun.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
  const sh = sun.shadow.camera as THREE.OrthographicCamera;
  sh.left = -140;
  sh.right = 140;
  sh.top = 140;
  sh.bottom = -60;
  sh.near = 50;
  sh.far = 700;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.6;
  scene.add(sun);
  scene.add(new THREE.HemisphereLight("#b7c4ee", "#7a6250", 1.45));

  // Zameen
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), new THREE.MeshStandardMaterial({ map: groundTexture(), roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), new THREE.MeshStandardMaterial({ color: "#6b7448", roughness: 1 }));
  far.rotation.x = -Math.PI / 2;
  far.position.y = -0.3;
  scene.add(far);

  const r = rand(99);
  scene.add(makeHills(r));

  // Ird gird ki imaratein (dhundh me)
  const cityMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9 });
  const cc = new THREE.Color();
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const N = lite ? 140 : 260;
  const city = new THREE.InstancedMesh(boxGeo, cityMat, N);
  let ci = 0;
  for (let i = 0; i < N * 3 && ci < N; i++) {
    const a = r() * Math.PI * 2;
    const dist = 170 + r() * 650;
    const x = Math.cos(a) * dist;
    const z = Math.sin(a) * dist;
    if (z < -500 && Math.abs(x) < 300) continue;
    const w = 14 + r() * 26;
    const d = 12 + r() * 22;
    const h = 6 + Math.pow(r(), 2.4) * (dist < 320 ? 26 : 48);
    cc.setHSL(0.08 + r() * 0.04, 0.18 + r() * 0.12, 0.62 + r() * 0.16);
    city.setColorAt(ci, cc);
    m4set(city, ci++, x, h / 2, z, w, h, d, r() * Math.PI);
  }
  city.count = ci;
  city.castShadow = !lite;
  city.receiveShadow = true;
  scene.add(city);

  // Darakht
  const treeN = lite ? 160 : 320;
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.26, 2.6, 6);
  const crownGeo = new THREE.IcosahedronGeometry(1.9, 2);
  const trunks = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: "#4a3a2a", roughness: 1 }), treeN);
  const crowns = new THREE.InstancedMesh(crownGeo, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95 }), treeN);
  const tc = new THREE.Color();
  let ti = 0;
  for (let i = 0; i < treeN * 4 && ti < treeN; i++) {
    const x = (r() - 0.5) * 500;
    const z = (r() - 0.5) * 500;
    // Towers, paving aur sarkon se door (zameen ki texture ke hisaab se)
    if (Math.abs(x) < 76 && Math.abs(z) < 32) continue;
    if (z > 77 && z < 115) continue;
    if ((x > -170 && x < -142) || (x > 162 && x < 191)) continue;
    const s = 0.8 + r() * 0.9;
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, 1.3 * s, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
    trunks.setMatrixAt(ti, m);
    const m2 = new THREE.Matrix4().compose(new THREE.Vector3(x, 3.6 * s, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 6, 0)), new THREE.Vector3(s * (0.9 + r() * 0.4), s * (1 + r() * 0.5), s));
    crowns.setMatrixAt(ti, m2);
    tc.setHSL(0.24 + r() * 0.07, 0.38 + r() * 0.15, 0.24 + r() * 0.12);
    crowns.setColorAt(ti, tc);
    ti++;
  }
  trunks.count = crowns.count = ti;
  crowns.castShadow = trunks.castShadow = !lite;
  scene.add(trunks, crowns);

  // Towers
  const glassCache: THREE.Material[] = [];
  const glassMat = (seed: number, cols: number, rows: number) => {
    const { map, orm } = facadeTextures(cols, rows, seed);
    const m = new THREE.MeshStandardMaterial({ map, roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1, envMapIntensity: 1.15 });
    glassCache.push(m);
    return m;
  };
  const towers = project.towers.map((t) => buildTower(project, t, { glassMat, lite }));
  towers.forEach((t) => scene.add(t.group));
  const allPick = towers.flatMap((t) => t.pick);
  const maxH = Math.max(...towers.map((t) => t.height));

  // Podium (dono towers ke neeche) aur plaza
  const podium = new THREE.Mesh(new THREE.BoxGeometry(130, 1.2, 36), new THREE.MeshStandardMaterial({ color: "#cfc4b2", roughness: 0.9 }));
  podium.position.y = 0.6;
  podium.receiveShadow = true;
  scene.add(podium);
  const pool = new THREE.Mesh(new THREE.BoxGeometry(18, 0.3, 6), new THREE.MeshStandardMaterial({ color: "#3aa6c9", roughness: 0.05, metalness: 0.1, emissive: "#0e3c4c", emissiveIntensity: 0.4 }));
  pool.position.set(0, 1.25, 12);
  scene.add(pool);

  // Highlight patti (video jaisi safed sheeshe ki patti)
  const hlMat = new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, roughness: 0.2, emissive: "#ffffff", emissiveIntensity: 0.6, depthWrite: false });
  const hlEdgeMat = new THREE.LineBasicMaterial({ color: "#ff6a00" });
  const hl = new THREE.Group();
  const hlBox = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), hlMat);
  const hlEdges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), hlEdgeMat);
  hl.add(hlBox, hlEdges);
  hl.visible = false;
  scene.add(hl);
  const showHL = (towerId: string | null, floor: number | null) => {
    const t = towers.find((x) => x.tower.id === towerId);
    if (!t || floor == null) {
      hl.visible = false;
      return;
    }
    hl.visible = true;
    hl.position.set(t.tower.offsetX, floor * FLOOR_H + FLOOR_H / 2 + 0.2, 0);
    hl.scale.set(t.tower.plateW + 1.6, FLOOR_H - 0.25, t.tower.plateD + 4.2);
  };

  // Camera + controls
  const target = new THREE.Vector3(0, maxH * 0.46, 0);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.minDistance = 90;
  controls.maxDistance = 360;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = 1.5;
  controls.rotateSpeed = 0.6;
  controls.zoomSpeed = 0.7;
  controls.target.copy(target);
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.35;

  const endPos = new THREE.Vector3(128, maxH * 0.3, 170);
  const startPos = new THREE.Vector3(40, 900, 260);
  let flight = o.intro ? 0 : 1;
  camera.position.copy(o.intro ? startPos : endPos);
  camera.lookAt(target);
  controls.enabled = !o.intro;

  // Focus: kisi tower par
  let focusFrom: { pos: THREE.Vector3; tgt: THREE.Vector3 } | null = null;
  let focusTo: { pos: THREE.Vector3; tgt: THREE.Vector3 } | null = null;
  let focusT = 1;
  const focusTower = (id: string | null) => {
    const t = towers.find((x) => x.tower.id === id);
    const tgt = t ? new THREE.Vector3(t.tower.offsetX, t.height * 0.45, 0) : target.clone();
    const dir = camera.position.clone().sub(controls.target).normalize();
    const dist = t ? 150 : endPos.distanceTo(target);
    focusFrom = { pos: camera.position.clone(), tgt: controls.target.clone() };
    focusTo = { pos: tgt.clone().add(dir.multiplyScalar(dist)), tgt };
    focusT = 0;
  };

  // Resize
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Patli screen par thoda door
    camera.fov = w / h < 0.8 ? 48 : 36;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // Hover / click
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hovered: { tower: string; floor: number } | null = null;
  let external: { tower: string | null; floor: number | null } = { tower: null, floor: null };
  let downAt: { x: number; y: number; t: number } | null = null;
  const hitAt = (ev: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    ndc.set(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(allPick, false)[0];
    if (!hit) return null;
    const { tower, floor } = hit.object.userData as { tower: string; floor: number };
    return { tower, floor, x: ev.clientX - rect.left, y: ev.clientY - rect.top, w: rect.width };
  };
  const onMove = (ev: PointerEvent) => {
    if (flight < 1) return;
    if (ev.pointerType === "touch") return;
    const h = hitAt(ev);
    hovered = h ? { tower: h.tower, floor: h.floor } : null;
    canvas.style.cursor = h ? "pointer" : "grab";
    o.onHover(h);
  };
  const onLeave = () => {
    hovered = null;
    o.onHover(null);
  };
  const onDown = (ev: PointerEvent) => {
    downAt = { x: ev.clientX, y: ev.clientY, t: performance.now() };
    controls.autoRotate = false;
  };
  const onUp = (ev: PointerEvent) => {
    if (!downAt || flight < 1) return;
    const moved = Math.hypot(ev.clientX - downAt.x, ev.clientY - downAt.y);
    const quick = performance.now() - downAt.t < 450;
    downAt = null;
    if (moved > 6 || !quick) return;
    const h = hitAt(ev);
    if (h) o.onPick(h.tower, h.floor);
  };
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointerup", onUp);

  // Loop
  let raf = 0;
  let active = true;
  let last = performance.now();
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (flight < 1) {
      flight = Math.min(1, flight + dt / 3.4);
      const e = ease(flight);
      // Upar se ghoom kar neeche aao
      const p = startPos.clone().lerp(endPos, e);
      const a = (1 - e) * 0.9;
      p.applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
      camera.position.copy(p);
      camera.lookAt(target);
      if (flight >= 1) controls.enabled = true;
    } else if (focusT < 1 && focusFrom && focusTo) {
      focusT = Math.min(1, focusT + dt / 1.1);
      const e = ease(focusT);
      camera.position.lerpVectors(focusFrom.pos, focusTo.pos, e);
      controls.target.lerpVectors(focusFrom.tgt, focusTo.tgt, e);
      controls.update();
    } else {
      controls.update();
    }
    const show = hovered ?? (external.tower ? external : null);
    showHL(show?.tower ?? null, show?.floor ?? null);
    renderer.render(scene, camera);
  };
  const start = () => {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  start();

  return {
    highlight: (tower, floor) => {
      external = { tower, floor };
    },
    focusTower,
    setActive: (on) => {
      if (on === active) return;
      active = on;
      if (on) start();
      else stop();
    },
    dispose: () => {
      stop();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      controls.dispose();
      envRT.dispose();
      pmrem.dispose();
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        const mats = Array.isArray(mat) ? mat : mat ? [mat] : [];
        mats.forEach((x) => {
          const mm = x as THREE.MeshStandardMaterial;
          mm.map?.dispose();
          x.dispose();
        });
      });
      glassCache.forEach((m) => m.dispose());
      renderer.dispose();
    },
  };
}

function m4set(mesh: THREE.InstancedMesh, i: number, x: number, y: number, z: number, w: number, h: number, d: number, rot: number) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rot, 0)), new THREE.Vector3(w, h, d));
  mesh.setMatrixAt(i, m);
}