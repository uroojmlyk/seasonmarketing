// FILE PATH: features/home/three/homeScene.ts   (REPLACE)
//
// Home page hero ka 3D ghar (Three.js, WebGL), architectural render jaisa look.
// - Golden hour asmaan (Sky shader) aur usi se reflections (environment map).
// - Soft shadows (sirf ek dafa bante hain kyunke ghar hilta nahi, is liye tez).
// - Rounded edges, white plaster, black cladding, lakri ki patti wali deewar, orange accent.
// - Andar furniture aur garam roshni, bahar lawn, pool, darakht, garden lights.
// - Page khulte hi camera tour: Aerial > Exterior > Entrance > Living room > Kitchen > wapas bahar.
// - Phir halki movement + mouse se parallax.
//
// Ye file sirf HeroSection ke andar dynamic import hoti hai, is liye Three.js
// main bundle me nahi aata aur pehla paint tez rehta hai. Koi model ya texture download nahi hota.

import * as THREE from "three";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export interface TourStop {
  label: string;
}

export const TOUR_STOPS: TourStop[] = [
  { label: "Aerial view" },
  { label: "Exterior" },
  { label: "Entrance" },
  { label: "Inside" },
  { label: "Living room" },
  { label: "Kitchen and dining" },
  { label: "Back outside" },
];

export interface HomeSceneOptions {
  /** Poora tour (pehli visit) ya chhota sa swoop (dobara aane par) */
  fullTour: boolean;
  /** Mobile / tablet: kam detail, camera ki final jagah alag */
  compact: boolean;
  onStop?: (index: number) => void;
  onProgress?: (p: number) => void;
  onDone?: () => void;
}

export interface HomeScene {
  skip: () => void;
  replay: () => void;
  setPointer: (x: number, y: number) => void;
  setActive: (on: boolean) => void;
  resize: () => void;
  dispose: () => void;
}

/* ---------------- colours (brand: black, orange, white) ---------------- */
const C = {
  plaster: 0xf3efe8,
  stone: 0xc9c1b4,
  paving: 0xb9b2a6,
  black: 0x1a1a1a,
  charcoal: 0x2a2a2a,
  orange: 0xff6a00,
  wood: 0x9a6a45,
  woodDark: 0x6e4a31,
  fabric: 0xe4dccf,
  rug: 0xcfc3b1,
  warm: 0xffb066,
  lawn: 0x55703f,
  lawn2: 0x4a6337,
  ground: 0x5c6b45,
  road: 0x4a4845,
  leaf: 0x3e5e32,
  leaf2: 0x55783f,
  leaf3: 0x2f4a2a,
  trunk: 0x4a3627,
  water: 0x2aa7c4,
  fog: 0xe9b48a,
};

const TOUR_MS = 12000;
const SHORT_MS = 1800;

export function createHomeScene(canvas: HTMLCanvasElement, opts: HomeSceneOptions): HomeScene {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.compact ? 1.5 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.62;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // Ghar aur suraj dono static hain: shadow sirf ek dafa banegi
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(C.fog, 45, 150);

  const camera = new THREE.PerspectiveCamera(opts.compact ? 46 : 40, 1, 0.1, 2000);

  /* ---------------- sky + environment ---------------- */
  const sky = new Sky();
  sky.scale.setScalar(1500);
  const su = sky.material.uniforms;
  su.turbidity.value = 7;
  su.rayleigh.value = 2.2;
  su.mieCoefficient.value = 0.006;
  su.mieDirectionalG.value = 0.82;
  // Suraj neecha, saamne right se (golden hour)
  const sunDir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(77), THREE.MathUtils.degToRad(58));
  su.sunPosition.value.copy(sunDir);
  scene.add(sky);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const envSky = new Sky();
  envSky.scale.setScalar(100);
  Object.assign(envSky.material.uniforms.turbidity, { value: 7 });
  envSky.material.uniforms.rayleigh.value = 2.2;
  envSky.material.uniforms.mieCoefficient.value = 0.006;
  envSky.material.uniforms.mieDirectionalG.value = 0.82;
  envSky.material.uniforms.sunPosition.value.copy(sunDir);
  envScene.add(envSky);
  const envRT = pmrem.fromScene(envScene);
  scene.environment = envRT.texture;
  envSky.geometry.dispose();
  envSky.material.dispose();
  pmrem.dispose();

  /* ---------------- helpers ---------------- */
  const geos: THREE.BufferGeometry[] = [];
  const mats = new Map<string, THREE.Material>();

  const mat = (color: number, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
    const key = `${color}-${JSON.stringify(extra)}`;
    let m = mats.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, envMapIntensity: 0.9, ...extra });
      mats.set(key, m);
    }
    return m;
  };
  const glow = (color: number, intensity = 1.6) =>
    mat(color, { emissive: color, emissiveIntensity: intensity, roughness: 1, envMapIntensity: 0 });

  const add = (mesh: THREE.Mesh, parent: THREE.Object3D, shadows = true) => {
    if (shadows) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
    parent.add(mesh);
    return mesh;
  };

  const box = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    m: THREE.Material,
    shadows = true,
    parent: THREE.Object3D = scene
  ) => {
    const r = Math.min(0.05, Math.min(w, h, d) * 0.45);
    const g = r > 0.012 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
    geos.push(g);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    return add(mesh, parent, shadows);
  };
  const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, m: THREE.Material, seg = 16, shadows = true) => {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg);
    geos.push(g);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    return add(mesh, scene, shadows);
  };
  const plane = (w: number, d: number, x: number, y: number, z: number, m: THREE.Material) => {
    const g = new THREE.PlaneGeometry(w, d);
    geos.push(g);
    const mesh = new THREE.Mesh(g, m);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };

  /* ---------------- lights ---------------- */
  scene.add(new THREE.HemisphereLight(0xffe2c4, 0x3a3a2c, 0.55));
  const sun = new THREE.DirectionalLight(0xffb27a, 3.2);
  sun.position.copy(sunDir).multiplyScalar(60);
  sun.castShadow = true;
  const sm = opts.compact ? 1024 : 2048;
  sun.shadow.mapSize.set(sm, sm);
  const sc = sun.shadow.camera;
  sc.left = -24;
  sc.right = 24;
  sc.top = 20;
  sc.bottom = -20;
  sc.near = 1;
  sc.far = 140;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 4;
  scene.add(sun);

  const lamp1 = new THREE.PointLight(C.warm, 7, 9, 2);
  lamp1.position.set(-2.4, 2.6, -1.0);
  scene.add(lamp1);
  const lamp2 = new THREE.PointLight(C.warm, 6, 9, 2);
  lamp2.position.set(2.9, 2.5, -1.0);
  scene.add(lamp2);
  const porch = new THREE.PointLight(C.warm, 3, 6, 2);
  porch.position.set(0.8, 2.8, 4.6);
  scene.add(porch);

  /* ---------------- ground ---------------- */
  plane(600, 600, 0, -0.02, 0, mat(C.ground, { roughness: 1 }));
  plane(34, 18, 0, 0.0, 10, mat(C.lawn, { roughness: 1 }));
  plane(4.2, 20, 7.2, 0.015, 9, mat(C.road, { roughness: 0.9 }));
  // Pool deck + paani
  box(8.4, 0.18, 4.4, -5, 0.09, 8, mat(C.paving, { roughness: 0.7 }));
  plane(7, 3, -5, 0.185, 8, mat(C.water, { roughness: 0.04, metalness: 0.1, envMapIntensity: 1.4 }));
  // Sun loungers
  for (const x of [-7.4, -5.6]) {
    box(0.7, 0.12, 1.7, x, 0.42, 10.9, mat(C.plaster, { roughness: 0.6 }));
    box(0.7, 0.5, 0.12, x, 0.62, 10.05, mat(C.plaster, { roughness: 0.6 }));
    box(0.6, 0.3, 1.5, x, 0.27, 10.9, mat(C.charcoal));
  }
  // Darwaze tak pathar ka rasta
  for (let i = 0; i < 6; i++) box(1.4, 0.06, 0.7, 0.8, 0.04, 4.6 + i * 1.25, mat(C.paving, { roughness: 0.8 }));

  /* ---------------- house: ground floor (andar se khula) ---------------- */
  const plaster = mat(C.plaster);
  const black = mat(C.black, { roughness: 0.55 });
  const orange = mat(C.orange, { roughness: 0.45 });
  const wood = mat(C.wood, { roughness: 0.6 });

  box(10.8, 0.3, 7.8, 0, 0.0, 0, mat(C.stone, { roughness: 0.75 })); // plinth
  box(10, 3.2, 0.25, 0, 1.75, -3.5, plaster); // back wall
  box(0.25, 3.2, 7, -5, 1.75, 0, plaster); // left wall
  box(0.25, 3.2, 7, 5, 1.75, 0, plaster); // right wall
  plane(9.7, 6.8, 0, 0.16, 0, mat(0xd8cdbd, { roughness: 0.5 })); // andar ka farsh

  // Saamne shisha, beech me darwaza (x -0.3 se 1.9)
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xa9c2cf,
    roughness: 0.04,
    metalness: 0.2,
    transparent: true,
    opacity: 0.22,
    envMapIntensity: 1.6,
    depthWrite: false,
  });
  mats.set("glass", glassMat);
  box(4.6, 3.1, 0.05, -2.65, 1.75, 3.5, glassMat, false);
  box(3.0, 3.1, 0.05, 3.45, 1.75, 3.5, glassMat, false);
  box(2.2, 0.55, 0.2, 0.8, 3.05, 3.5, plaster); // darwaze ke upar
  for (const x of [-4.9, -3.5, -2.1, -0.35, 1.95, 3.45, 4.9]) box(0.07, 3.2, 0.09, x, 1.75, 3.52, black);
  // Orange darwaza frame
  box(0.12, 2.7, 0.16, -0.3, 1.5, 3.56, orange);
  box(0.12, 2.7, 0.16, 1.9, 1.5, 3.56, orange);
  box(2.32, 0.12, 0.16, 0.8, 2.82, 3.56, orange);

  // Cantilever slab
  box(11.8, 0.36, 8.4, 0.5, 3.52, 0.25, plaster);

  /* ---------------- first floor ---------------- */
  box(10.6, 3, 7.2, 0.9, 5.2, -0.2, black);
  // Lambi khidki (garam roshni) + frame
  box(7.2, 1.6, 0.05, 1.8, 5.25, 3.42, glow(C.warm, 0.9), false);
  box(7.4, 0.08, 0.14, 1.8, 6.08, 3.46, mat(C.charcoal));
  box(7.4, 0.08, 0.14, 1.8, 4.42, 3.46, mat(C.charcoal));
  for (const x of [-1.8, 0, 1.8, 3.6, 5.4]) box(0.07, 1.6, 0.08, x, 5.25, 3.48, mat(C.charcoal));
  // Lakri ki patti wali deewar (left part ka front)
  for (let i = 0; i < 14; i++) box(0.1, 2.9, 0.12, -4.0 + i * 0.2, 5.2, 3.46, i % 2 ? wood : mat(C.woodDark, { roughness: 0.6 }));
  box(0.36, 3.7, 0.42, -4.55, 5.2, 3.55, orange); // orange fin
  box(0.05, 1.6, 7, 6.22, 5.25, -0.2, glow(C.warm, 0.6), false); // side window
  // Chhat + parapet
  box(11.8, 0.3, 8.4, 0.9, 6.85, -0.2, plaster);
  box(11.8, 0.6, 0.12, 0.9, 7.25, 4.0, mat(C.plaster, { transparent: true, opacity: 0.35, roughness: 0.1 }), false);

  /* ---------------- garage wing + carport ---------------- */
  box(3.6, 2.9, 5.2, 7.2, 1.6, -1, plaster);
  box(3, 2.1, 0.06, 7.2, 1.25, 1.62, mat(C.charcoal, { roughness: 0.5 }));
  for (let i = 0; i < 6; i++) box(3, 0.02, 0.07, 7.2, 0.4 + i * 0.34, 1.66, mat(C.black, { roughness: 0.5 }));
  box(3.9, 0.22, 5.6, 7.2, 3.1, -1, black);
  box(1.4, 0.04, 0.2, 7.2, 2.6, 1.75, glow(C.warm, 2.2), false); // garage light

  /* ---------------- interior: living room (left) ---------------- */
  plane(3.4, 2.6, -2.6, 0.17, -0.8, mat(C.rug, { roughness: 1 }));
  const fabric = mat(C.fabric, { roughness: 0.95 });
  box(2.8, 0.45, 0.95, -2.6, 0.4, -2.0, fabric);
  box(2.8, 0.7, 0.28, -2.6, 0.9, -2.45, fabric);
  box(0.28, 0.6, 0.95, -4.05, 0.55, -2.0, fabric);
  box(0.28, 0.6, 0.95, -1.15, 0.55, -2.0, fabric);
  box(0.55, 0.4, 0.15, -3.4, 0.82, -2.2, orange);
  box(0.55, 0.4, 0.15, -1.9, 0.82, -2.2, mat(C.charcoal));
  box(1.3, 0.08, 0.7, -2.6, 0.52, -0.7, wood); // coffee table
  box(1.1, 0.34, 0.5, -2.6, 0.32, -0.7, mat(C.charcoal));
  box(0.9, 0.8, 0.9, -4.3, 0.55, 0.6, mat(C.charcoal)); // lounge chair
  // TV / art wall
  box(2.6, 1.4, 0.05, -2.6, 1.9, -3.34, mat(C.black, { roughness: 0.25 }));
  box(2.6, 0.06, 0.06, -2.6, 1.15, -3.33, orange);
  // Floor lamp
  cyl(0.025, 0.025, 1.7, -4.4, 1.0, -2.6, mat(C.charcoal), 8);
  cyl(0.2, 0.26, 0.32, -4.4, 1.9, -2.6, glow(C.warm, 2), 16, false);
  // Plant
  cyl(0.22, 0.18, 0.45, -0.7, 0.38, 2.9, mat(C.charcoal));
  const plantGeo = new THREE.IcosahedronGeometry(0.45, 1);
  geos.push(plantGeo);
  const plant = new THREE.Mesh(plantGeo, mat(C.leaf2, { flatShading: true }));
  plant.position.set(-0.7, 1.0, 2.9);
  add(plant, scene);

  /* ---------------- interior: kitchen + dining (right) ---------------- */
  box(2.6, 0.95, 0.85, 3.2, 0.62, -2.7, plaster); // island
  box(2.7, 0.06, 0.95, 3.2, 1.12, -2.7, black);
  box(4.6, 2.2, 0.08, 2.8, 1.75, -3.33, mat(C.charcoal, { roughness: 0.35 })); // kitchen back
  box(4.4, 0.04, 0.1, 2.8, 2.15, -3.26, glow(C.warm, 1.4), false);
  box(1.9, 0.07, 0.95, 2.9, 0.93, -0.6, wood); // dining table
  box(0.1, 0.74, 0.7, 2.2, 0.53, -0.6, mat(C.charcoal));
  box(0.1, 0.74, 0.7, 3.6, 0.53, -0.6, mat(C.charcoal));
  for (const [x, z] of [
    [2.4, 0.15],
    [3.4, 0.15],
    [2.4, -1.35],
    [3.4, -1.35],
  ]) {
    box(0.45, 0.06, 0.45, x, 0.63, z, black);
    box(0.45, 0.5, 0.06, x, 0.9, z + (z > 0 ? 0.2 : -0.2), black);
  }
  for (const x of [2.4, 3.4]) {
    cyl(0.008, 0.008, 0.8, x, 2.95, -0.6, black, 4, false);
    cyl(0.12, 0.2, 0.22, x, 2.45, -0.6, glow(C.warm, 2.2), 16, false);
  }
  // Seedhiyan
  for (let i = 0; i < 9; i++) box(1.1, 0.1, 0.34, 4.3, 0.35 + i * 0.34, 2.4 - i * 0.34, wood);

  /* ---------------- trees + garden ---------------- */
  const blobGeo = new THREE.IcosahedronGeometry(1, 1);
  geos.push(blobGeo);
  const coneGeo = new THREE.ConeGeometry(0.7, 1, 7);
  geos.push(coneGeo);
  const leafMats = [mat(C.leaf, { flatShading: true }), mat(C.leaf2, { flatShading: true }), mat(C.leaf3, { flatShading: true })];

  const tree = (x: number, z: number, s = 1, k = 0) => {
    cyl(0.1 * s, 0.16 * s, 1.8 * s, x, 0.9 * s, z, mat(C.trunk), 7);
    const blobs: [number, number, number, number][] = [
      [0, 2.6, 0, 1.25],
      [0.55, 3.2, 0.2, 0.9],
      [-0.5, 3.05, -0.25, 0.85],
      [0.1, 3.7, -0.1, 0.7],
    ];
    blobs.forEach(([bx, by, bz, r], i) => {
      const m = new THREE.Mesh(blobGeo, leafMats[(i + k) % 3]);
      m.scale.setScalar(r * s);
      m.position.set(x + bx * s, by * s, z + bz * s);
      add(m, scene);
    });
  };
  const cypress = (x: number, z: number, s = 1) => {
    const m = new THREE.Mesh(coneGeo, leafMats[2]);
    m.scale.set(s, 3.6 * s, s);
    m.position.set(x, 1.8 * s, z);
    add(m, scene);
  };

  const trees: [number, number, number][] = opts.compact
    ? [
        [-10, -1, 1.2],
        [-11, 7, 1],
        [12.5, -4, 1.3],
        [13, 7, 1],
        [-15, -9, 1.5],
        [16, -10, 1.5],
      ]
    : [
        [-10, -1, 1.2],
        [-11, 7, 1],
        [-9.5, 13, 0.9],
        [12.5, -4, 1.3],
        [18, -5, 1.2],
        [-18, 11, 1.1],
        [-15, -9, 1.6],
        [16, -10, 1.5],
        [-3, -11, 1.6],
        [5, -12, 1.5],
        [-22, 3, 1.4],
        [23, 1, 1.4],
        [-28, -16, 1.8],
        [30, -18, 1.8],
      ];
  trees.forEach(([x, z, s], i) => tree(x, z, s, i));
  for (const [x, z] of [
    [-6.2, -4.6],
    [-7.2, -3.8],
    [9.8, -4.4],
  ])
    cypress(x, z, 0.9);

  // Hedges + planters
  box(9, 0.8, 0.9, -10, 0.4, 3, mat(C.leaf3, { flatShading: true }));
  box(0.9, 0.8, 8, -14.5, 0.4, 7, mat(C.leaf3, { flatShading: true }));
  box(3.6, 0.5, 0.8, 3.2, 0.25, 4.6, mat(C.stone));
  box(3.4, 0.3, 0.6, 3.2, 0.6, 4.6, mat(C.leaf2, { flatShading: true }));
  // Garden lights
  for (let i = 0; i < 5; i++) {
    for (const x of [-0.2, 1.8]) {
      cyl(0.04, 0.04, 0.5, x, 0.25, 5 + i * 1.6, black, 6);
      cyl(0.08, 0.08, 0.08, x, 0.52, 5 + i * 1.6, glow(C.warm, 3), 8, false);
    }
  }

  /* ---------------- camera path ---------------- */
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  // Ghar hamesha apni jagah: desktop par screen ke right hisse me, mobile par headline aur search ke beech.
  // Ye kaam camera ki "view offset" karti hai (resize() me), is liye camera seedha ghar ko dekhti hai.
  const finalPos = opts.compact ? v(19, 8.5, 27) : v(16.5, 5.6, 19.5);
  const finalTarget = opts.compact ? v(1.4, 2.4, 0) : v(1.6, 2.6, 0);

  const fullPos = [
    v(26, 17, 32), // aerial
    v(10, 3.4, 19), // exterior
    v(0.85, 1.8, 8.5), // entrance
    v(0.8, 1.75, 2.9), // inside
    v(0.6, 1.7, 1.9), // living room
    v(1.2, 1.75, 1.6), // kitchen + dining
    v(1.0, 2.0, 8), // back outside
    finalPos,
  ];
  const fullTarget = [
    v(0, 2, 0),
    v(0, 2.4, 0),
    v(0.8, 1.7, 0),
    v(0.6, 1.5, -3),
    v(-3, 1.1, -2),
    v(3.4, 1.2, -2.4),
    v(1, 2.4, 0),
    finalTarget,
  ];
  const shortPos = [v(22, 12, 28), v(18, 7, 22), finalPos];
  const shortTarget = [v(0, 2, 0), v(-1, 2.6, 0), finalTarget];

  let posCurve = new THREE.CatmullRomCurve3(opts.fullTour ? fullPos : shortPos, false, "centripetal");
  let tgtCurve = new THREE.CatmullRomCurve3(opts.fullTour ? fullTarget : shortTarget, false, "centripetal");
  let duration = opts.fullTour ? TOUR_MS : SHORT_MS;
  let stops = opts.fullTour ? fullPos.length - 1 : 0;
  // Replay me pehla point camera ki maujooda jagah hota hai, is liye label ek aage
  let labelShift = 0;

  // Smooth aur foran chalne wali raftaar: shuru me ruki hui nahi (65% speed se start),
  // poore tour me lagbhag barabar, koi jhatka nahi.
  const ease = (t: number) => t - (0.35 * Math.sin(2 * Math.PI * t)) / (2 * Math.PI);

  /* ---------------- loop ---------------- */
  let startTime = -1;
  let touring = true;
  let lastStop = -1;
  let active = true;
  let raf = 0;
  let pausedAt = 0;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const tmpTarget = new THREE.Vector3();
  const clock = new THREE.Clock();

  const finish = () => {
    if (!touring) return;
    touring = false;
    camera.position.copy(finalPos);
    opts.onProgress?.(1);
    opts.onDone?.();
  };

  const frame = (now: number) => {
    raf = 0;
    if (!active) return;
    if (startTime < 0) startTime = now;
    const elapsed = clock.getElapsedTime();

    if (touring) {
      const raw = Math.min(1, (now - startTime) / duration);
      const t = ease(raw);
      camera.position.copy(posCurve.getPoint(t));
      tgtCurve.getPoint(t, tmpTarget);
      camera.lookAt(tmpTarget);
      opts.onProgress?.(raw);
      if (stops) {
        const idx = Math.max(0, Math.min(TOUR_STOPS.length - 1, Math.round(t * stops) - labelShift));
        if (idx !== lastStop) {
          lastStop = idx;
          opts.onStop?.(idx);
        }
      }
      if (raw >= 1) finish();
    } else {
      // Idle: halki movement + mouse parallax
      pointer.sx += (pointer.x - pointer.sx) * 0.05;
      pointer.sy += (pointer.y - pointer.sy) * 0.05;
      camera.position.set(
        finalPos.x + Math.sin(elapsed * 0.16) * 0.7 + pointer.sx * 1.4,
        finalPos.y + pointer.sy * -0.6,
        finalPos.z + Math.cos(elapsed * 0.16) * 0.4
      );
      camera.lookAt(finalTarget);
    }

    lamp1.intensity = 7 + Math.sin(elapsed * 2.1) * 0.2;

    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };

  const resize = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Lamba (portrait) screen: zyada chaura view taake poora ghar aaye
    camera.fov = w / h < 0.8 ? 58 : w / h < 1.3 ? 48 : 40;
    if (w >= 1024) {
      // Desktop: ghar ka center screen ke 66% par (left me text + search)
      camera.setViewOffset(w, h, -w * 0.16, 0, w, h);
    } else {
      // Mobile / tablet: ghar headline aur search box ke beech
      camera.setViewOffset(w, h, 0, -h * 0.02, w, h);
    }
    camera.updateProjectionMatrix();
  };

  resize();
  camera.position.copy(posCurve.getPoint(0));
  camera.lookAt(tgtCurve.getPoint(0));
  renderer.render(scene, camera);
  raf = requestAnimationFrame(frame);

  return {
    skip: () => {
      startTime = -1;
      finish();
    },
    replay: () => {
      // Jahan camera abhi hai wahin se smooth shuru (jhatka nahi)
      const cur = camera.position.clone();
      posCurve = new THREE.CatmullRomCurve3([cur, ...fullPos], false, "centripetal");
      tgtCurve = new THREE.CatmullRomCurve3([finalTarget.clone(), ...fullTarget], false, "centripetal");
      duration = TOUR_MS + 1200;
      stops = fullPos.length;
      labelShift = 1;
      lastStop = -1;
      startTime = -1;
      touring = true;
      if (!raf && active) raf = requestAnimationFrame(frame);
    },
    setPointer: (x, y) => {
      pointer.x = x;
      pointer.y = y;
    },
    setActive: (on) => {
      if (on === active) return;
      active = on;
      if (!on) {
        pausedAt = performance.now();
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      if (touring && startTime >= 0 && pausedAt) startTime += performance.now() - pausedAt;
      pausedAt = 0;
      if (!raf) raf = requestAnimationFrame(frame);
    },
    resize,
    dispose: () => {
      active = false;
      if (raf) cancelAnimationFrame(raf);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      sky.geometry.dispose();
      sky.material.dispose();
      envRT.dispose();
      renderer.dispose();
    },
  };
}