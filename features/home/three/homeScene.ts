// FILE PATH: features/home/three/homeScene.ts   (REPLACE)
//
// Home page hero ka 3D ghar (Three.js, WebGL), asli ghar jaisa look (cartoon nahi):
// - Modern Pakistani villa (Islamabad / DHA style): sandstone cladding, white plaster frame,
//   lakri ke louvers, bari glass, cantilever, roof terrace + pergola, carport, pool.
// - Asli jaise textures (browser me bante hain, sceneTextures.ts): pathar, lakri, marble, ghaas, paving.
// - Darakht patton ke hazaron "cards" se (gol gende nahi), lawn par ghaas ke tinke.
// - Peeche Margalla jaise pahar, aas paas ke ghar, sadak, street lights.
// - Golden hour suraj, narm saaye, andar garam roshni.
// - Tour: ek hi smooth drone jaisi camera flight (koi cut / kaala flash nahi), ~22 second:
//   Aerial > Garden and pool > Exterior > Entrance > Living room > Kitchen > wapas bahar > Final view.
// - Halka rakha hai taake laptop par bhi smooth chale: post-processing nahi, seedha render + MSAA,
//   2048 shadow (sirf ek dafa banta hai), 3 lights, slow ho to resolution khud kam.
// - Phir halki movement + mouse se parallax.
//
// Ye file sirf HeroSection ke andar dynamic import hoti hai (main bundle halka rehta hai).
// Koi model / image download nahi hoti.

import * as THREE from "three";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  asphaltTex,
  barkTex,
  fabricTex,
  grassBladeTex,
  grassTex,
  interlockTex,
  leafCardTex,
  marbleTex,
  pavingTex,
  plasterTex,
  poolTileTex,
  rugTex,
  setAnisotropy,
  stoneTex,
  waterNormal,
  woodTex,
  type TexSet,
} from "./sceneTextures";

export interface TourStop {
  label: string;
}

export const TOUR_STOPS: TourStop[] = [
  { label: "Aerial view" },
  { label: "Garden and pool" },
  { label: "Exterior" },
  { label: "Entrance" },
  { label: "Living room" },
  { label: "Kitchen and dining" },
  { label: "Welcome home" },
];

export interface HomeSceneOptions {
  /** Poora tour (pehli visit) ya chhota sa swoop (dobara aane par) */
  fullTour: boolean;
  /** Mobile / tablet: kam detail, camera ki final jagah alag */
  compact: boolean;
  onStop?: (index: number) => void;
  onProgress?: (p: number) => void;
  onDone?: () => void;
  /** Shaders tayyar, pehla asli frame ban gaya (ab canvas dikhao) */
  onReady?: () => void;
}

export interface HomeScene {
  skip: () => void;
  replay: () => void;
  setPointer: (x: number, y: number) => void;
  setActive: (on: boolean) => void;
  resize: () => void;
  dispose: () => void;
  /** Sirf testing: tour ko kisi waqt (ms) par rok kar ek frame banao */
  seek?: (ms: number) => void;
  /** Sirf testing: screen ke point (-1..1) par kaunsa object hai */
  debugPick?: (nx: number, ny: number) => string;
}

type V3 = [number, number, number];

export function createHomeScene(canvas: HTMLCanvasElement, opts: HomeSceneOptions): HomeScene {
  const compact = opts.compact;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const basePR = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 1.25);
  renderer.setPixelRatio(basePR);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.78;
  renderer.shadowMap.enabled = true;
  // PCFSoftShadowMap naye three me khatam: PCF + radius se narm saaye
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // Sab kuch static hai: shadows sirf ek dafa banti hain (tez)
  renderer.shadowMap.autoUpdate = false;
  setAnisotropy(renderer.capabilities.getMaxAnisotropy());

  const TS = compact ? 256 : 512;
  const scene = new THREE.Scene();
  const HAZE = 0xd9c2a8;
  scene.fog = new THREE.Fog(HAZE, 180, 1300);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.08, 2500);
  scene.add(camera);

  /* ---------------- sky + environment ---------------- */
  const sunDir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(74), THREE.MathUtils.degToRad(38));
  const skyUniforms = (s: Sky) => {
    const u = s.material.uniforms;
    u.turbidity.value = 5.5;
    u.rayleigh.value = 1.5;
    u.mieCoefficient.value = 0.005;
    u.mieDirectionalG.value = 0.8;
    u.sunPosition.value.copy(sunDir);
  };
  const sky = new Sky();
  sky.scale.setScalar(2000);
  skyUniforms(sky);
  sky.userData.noAO = true;
  scene.add(sky);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const envSky = new Sky();
  envSky.scale.setScalar(100);
  skyUniforms(envSky);
  envScene.add(envSky);
  // Neeche zameen ka rang (reflections me kaala na aaye)
  const envGround = new THREE.Mesh(new THREE.SphereGeometry(90, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x5a5a44, side: THREE.BackSide }));
  envScene.add(envGround);
  const envRT = pmrem.fromScene(envScene, 0.02);
  scene.environment = envRT.texture;
  envSky.geometry.dispose();
  envSky.material.dispose();
  envGround.geometry.dispose();
  (envGround.material as THREE.Material).dispose();
  pmrem.dispose();

  /* ---------------- textures + materials ---------------- */
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const keep = <T extends THREE.Material>(m: T) => (mats.push(m), m);
  const keepSet = (t: TexSet) => {
    texs.push(t.map);
    if (t.normalMap) texs.push(t.normalMap);
    if (t.roughnessMap) texs.push(t.roughnessMap);
    return t;
  };
  const std = (t: TexSet | null, p: THREE.MeshStandardMaterialParameters = {}, normal = 1) => {
    const q: THREE.MeshStandardMaterialParameters = { roughness: 0.85, metalness: 0 };
    if (t?.map) q.map = t.map;
    if (t?.normalMap) {
      q.normalMap = t.normalMap;
      q.normalScale = new THREE.Vector2(normal, normal);
    }
    if (t?.roughnessMap) q.roughnessMap = t.roughnessMap;
    return keep(new THREE.MeshStandardMaterial({ ...q, ...p }));
  };

  const T = {
    grass: keepSet(grassTex(TS)),
    plaster: keepSet(plasterTex(compact ? 128 : 256)),
    stone: keepSet(stoneTex(TS)),
    wood: keepSet(woodTex(TS)),
    woodDark: keepSet(woodTex(compact ? 256 : 512, true)),
    marble: keepSet(marbleTex(TS)),
    paving: keepSet(pavingTex(TS)),
    interlock: keepSet(interlockTex(compact ? 256 : 512)),
    asphalt: keepSet(asphaltTex(256)),
    pool: keepSet(poolTileTex(256)),
    bark: keepSet(barkTex(128)),
    beige: keepSet(fabricTex(128, [214, 202, 184])),
    charcoal: keepSet(fabricTex(128, [70, 68, 66])),
    rug: keepSet(rugTex(256)),
  };

  const M = {
    plaster: std(T.plaster, { roughness: 0.95 }, 0.5),
    plasterIn: std(T.plaster, { color: 0xf6efe4, roughness: 0.95 }, 0.3),
    stone: std(T.stone, { roughness: 0.92 }, 0.7),
    wood: std(T.wood, { roughness: 1 }, 0.6),
    woodDark: std(T.woodDark, { roughness: 1 }, 0.6),
    marble: std(T.marble, { roughness: 0.18 }),
    marbleFloor: std(T.marble, { roughness: 0.22 }),
    paving: std(T.paving, { roughness: 1 }, 0.8),
    interlock: std(T.interlock, { roughness: 1 }, 1),
    asphalt: std(T.asphalt, { roughness: 1 }, 0.8),
    grass: std(T.grass, { roughness: 1 }, 0.9),
    pool: std(T.pool, { roughness: 0.25 }, 0.6),
    bark: std(T.bark, { roughness: 1 }, 1.4),
    beige: std(T.beige, { roughness: 1 }, 0.5),
    charcoal: std(T.charcoal, { roughness: 1 }, 0.5),
    rug: std(T.rug, { roughness: 1 }, 0.4),
    metal: std(null, { color: 0x151515, roughness: 0.4, metalness: 0.7 }),
    steel: std(null, { color: 0x9a9a9a, roughness: 0.3, metalness: 0.9 }),
    tv: std(null, { color: 0x050505, roughness: 0.15, metalness: 0.2 }),
    white: std(null, { color: 0xf2f0ec, roughness: 0.35 }),
    cushionOrange: std(T.beige, { color: 0xff8a3d, roughness: 1 }, 0.5),
    hedge: std(T.grass, { color: 0x6e8f4e, roughness: 1 }, 1),
    curtain: std(T.beige, { color: 0xfff3e0, roughness: 1, emissive: 0xffc98a, emissiveIntensity: 0.18 }, 0.3),
    warm: keep(new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffc06e, emissiveIntensity: 2.4, roughness: 1 })),
    warmSoft: keep(new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffb45e, emissiveIntensity: 0.9, roughness: 1 })),
    mountain: keep(new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1 })),
  };

  // Shisha: desktop par asli (transmission), mobile par halka transparent
  // Shisha: transparent + reflections (asli "transmission" bohat bhaari hai, laptop par atakta tha)
  const glass = keep(new THREE.MeshStandardMaterial({ color: 0x9fb8c4, roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.24, envMapIntensity: 2.2, depthWrite: false }));
  const darkGlass = keep(new THREE.MeshPhysicalMaterial({ color: 0x1d2a30, roughness: 0.04, metalness: 0.25, envMapIntensity: 1.8, clearcoat: 1, clearcoatRoughness: 0.05 }));
  const railGlass = keep(new THREE.MeshStandardMaterial({ color: 0xbfd6de, roughness: 0.05, transparent: true, opacity: 0.22, envMapIntensity: 2, depthWrite: false }));

  /* ---------------- geometry helpers ---------------- */
  /** Box ke UV meter ke hisaab se (texture khinchta nahi) */
  const boxUV = (g: THREE.BufferGeometry, metres: number, o: THREE.Vector3) => {
    const pos = g.attributes.position;
    const nor = g.attributes.normal;
    const uv = g.attributes.uv;
    const s = 1 / metres;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + o.x;
      const y = pos.getY(i) + o.y;
      const z = pos.getZ(i) + o.z;
      const ax = Math.abs(nor.getX(i));
      const ay = Math.abs(nor.getY(i));
      const az = Math.abs(nor.getZ(i));
      if (ax >= ay && ax >= az) uv.setXY(i, z * s, y * s);
      else if (ay >= az) uv.setXY(i, x * s, z * s);
      else uv.setXY(i, x * s, y * s);
    }
    uv.needsUpdate = true;
  };

  const shadow = (m: THREE.Object3D, cast = true, receive = true) => {
    m.castShadow = cast;
    m.receiveShadow = receive;
    return m;
  };

  /** Box (x1..x2, y1..y2, z1..z2) */
  const B = (x1: number, x2: number, y1: number, y2: number, z1: number, z2: number, m: THREE.Material, metres = 2, bevel = 0, parent: THREE.Object3D = scene) => {
    const w = Math.abs(x2 - x1);
    const h = Math.abs(y2 - y1);
    const d = Math.abs(z2 - z1);
    const g = bevel > 0 ? new RoundedBoxGeometry(w, h, d, 2, Math.min(bevel, Math.min(w, h, d) * 0.45)) : new THREE.BoxGeometry(w, h, d);
    const c = new THREE.Vector3((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
    boxUV(g, metres, c);
    geos.push(g);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.copy(c);
    shadow(mesh);
    parent.add(mesh);
    return mesh;
  };
  const cyl = (rt: number, rb: number, h: number, x: number, y: number, z: number, m: THREE.Material, seg = 20) => {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg);
    geos.push(g);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    shadow(mesh);
    scene.add(mesh);
    return mesh;
  };
  /** Zameen par plane (x1..x2, z1..z2), texture meter ke hisaab se */
  const ground = (x1: number, x2: number, z1: number, z2: number, y: number, m: THREE.Material, metres: number) => {
    const w = x2 - x1;
    const d = z2 - z1;
    const g = new THREE.PlaneGeometry(w, d);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w + x1) / metres, (uv.getY(i) * d - z2) / metres);
    geos.push(g);
    const mesh = new THREE.Mesh(g, m);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };

  /* ---------------- lights ---------------- */
  scene.add(new THREE.HemisphereLight(0xcfe0ff, 0x4d4a36, 0.5));
  const sun = new THREE.DirectionalLight(0xffc48c, 3.6);
  sun.position.copy(sunDir).multiplyScalar(80);
  sun.target.position.set(0, 0, 0);
  scene.add(sun.target);
  sun.castShadow = true;
  const sm = 2048;
  sun.shadow.mapSize.set(sm, sm);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 26, bottom: -26, near: 10, far: 200 });
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.025;
  sun.shadow.radius = 3;
  scene.add(sun);

  const point = (color: number, intensity: number, dist: number, x: number, y: number, z: number) => {
    const l = new THREE.PointLight(color, intensity, dist, 2);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  };
  // Sirf 3 lights (har light har pixel par kharch barhati hai)
  point(0xffc27a, 18, 11, -4.2, 3.0, -0.5);
  point(0xffc27a, 16, 10, 4.4, 3.0, -0.8);
  point(0xffc27a, 10, 7, 0.3, 3.2, 3.6);

  /* =================== ZAMEEN, SADAK, PLOT =================== */
  ground(-700, 700, -700, 700, -0.02, std(T.grass, { color: 0xb8bfa0, roughness: 1 }), 6);
  ground(-13, 13, -12, 14, 0.0, M.grass, 3);
  // Sadak + footpath + curb
  ground(-200, 200, 15.6, 23.4, 0.01, M.asphalt, 4);
  ground(-200, 200, 14, 15.6, 0.12, M.paving, 2.4);
  ground(-200, 200, 23.4, 25, 0.12, M.paving, 2.4);
  B(-200, 200, 0, 0.15, 15.5, 15.7, M.plaster, 3);
  B(-200, 200, 0, 0.15, 23.3, 23.5, M.plaster, 3);
  // Sadak ki safed lakeer
  for (let x = -190; x < 190; x += 6) B(x, x + 3, 0.012, 0.02, 19.45, 19.55, M.white, 3);

  // Plot ki deewarein (saamne neechi cladding wali, side / peeche plaster)
  B(-13, -1.2, 0, 1.15, 13.8, 14.1, M.stone, 2.4);
  B(1.8, 7.6, 0, 1.15, 13.8, 14.1, M.stone, 2.4);
  B(-13.05, -1.15, 1.15, 1.23, 13.75, 14.15, M.white, 3);
  B(1.75, 7.65, 1.15, 1.23, 13.75, 14.15, M.white, 3);
  // Pedestrian gate (kaale metal ki pattiyan)
  for (let x = -1.15; x < 1.75; x += 0.14) B(x, x + 0.06, 0, 1.6, 13.9, 13.98, M.metal, 2);
  B(-1.2, 1.8, 1.55, 1.65, 13.86, 14.02, M.metal, 2);
  B(-13.2, -12.9, 0, 2.4, -12, 14.1, M.plaster, 3);
  B(12.9, 13.2, 0, 2.4, -12, 14.1, M.plaster, 3);
  B(-13, 13, 0, 2.4, -12.2, -11.9, M.plaster, 3);
  // Deewar par lights
  for (const x of [-10, -6, 4.5]) B(x - 0.08, x + 0.08, 0.7, 0.86, 14.1, 14.16, M.warm, 1);

  // Raste: darwaze tak paving, carport tak interlock
  ground(-1.2, 1.8, 5.6, 13.8, 0.03, M.paving, 2.4);
  ground(7.6, 12.6, -1.5, 15.6, 0.03, M.interlock, 2);
  ground(-1.2, 7.6, 5.2, 6.4, 0.03, M.paving, 2.4);

  /* =================== POOL + DECK =================== */
  const deckY = 0.5;
  const px1 = -10.6;
  const px2 = -4.2;
  const pz1 = 7.6;
  const pz2 = 11.2;
  B(-12.2, -2.8, 0, deckY, 6.6, pz1, M.paving, 2.4);
  B(-12.2, -2.8, 0, deckY, pz2, 12.6, M.paving, 2.4);
  B(-12.2, px1, 0, deckY, pz1, pz2, M.paving, 2.4);
  B(px2, -2.8, 0, deckY, pz1, pz2, M.paving, 2.4);
  ground(px1, px2, pz1, pz2, 0.02, M.pool, 1);
  // Pool ki andar ki deewarein (tiles)
  B(px1, px2, 0.02, deckY - 0.02, pz1, pz1 + 0.02, M.pool, 1);
  B(px1, px2, 0.02, deckY - 0.02, pz2 - 0.02, pz2, M.pool, 1);
  // Paani
  const waterN = waterNormal(compact ? 128 : 256);
  texs.push(waterN);
  waterN.repeat.set(2, 1.2);
  const water = keep(
    new THREE.MeshPhysicalMaterial({
      color: 0x2a9cbc,
      roughness: 0.03,
      metalness: 0,
      transparent: true,
      opacity: 0.78,
      normalMap: waterN,
      normalScale: new THREE.Vector2(0.35, 0.35),
      envMapIntensity: 1.6,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      depthWrite: false,
    })
  );
  const waterMesh = ground(px1, px2, pz1, pz2, deckY - 0.08, water, 6.4);
  waterMesh.receiveShadow = false;
  waterMesh.userData.noAO = true;
  // Loungers + chhatri
  for (const x of [-9.6, -8.2, -6.8]) {
    B(x - 0.35, x + 0.35, deckY + 0.28, deckY + 0.38, 11.45, 12.45, M.white, 2, 0.04);
    B(x - 0.33, x + 0.33, deckY + 0.38, deckY + 0.48, 11.5, 12.4, M.beige, 1, 0.04);
    const back = B(x - 0.33, x + 0.33, deckY + 0.4, deckY + 0.95, 11.35, 11.45, M.beige, 1, 0.04);
    back.rotation.x = -0.45;
    B(x - 0.3, x - 0.25, deckY, deckY + 0.28, 11.5, 11.6, M.metal, 1);
    B(x + 0.25, x + 0.3, deckY, deckY + 0.28, 12.3, 12.4, M.metal, 1);
  }
  cyl(0.035, 0.035, 2.4, -11.2, deckY + 1.2, 12, M.metal, 8);
  const umb = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.45, 8, 1, true), keep(new THREE.MeshStandardMaterial({ color: 0xf1ebe0, roughness: 1, side: THREE.DoubleSide })));
  geos.push(umb.geometry);
  umb.position.set(-11.2, deckY + 2.3, 12);
  shadow(umb);
  scene.add(umb);

  /* =================== GHAR =================== */
  const FY = 0.45; // ground floor ka farsh
  const S1 = 3.65; // pehli chhat ke neeche
  const S1T = 3.95; // first floor ka farsh
  const S2 = 6.95; // doosri chhat ke neeche
  const S2T = 7.25;

  // Plinth + seedhiyan
  B(-8, 8, 0, FY, -7, 5.4, M.paving, 2.4);
  for (let i = 0; i < 3; i++) B(-1.0, 1.6, 0, FY - i * 0.15, 5.4 + i * 0.35, 5.75 + i * 0.35, M.paving, 2.4);
  // Andar ka marble farsh
  ground(-7.4, 7.4, -6.4, 5.0, FY + 0.005, M.marbleFloor, 1.6);

  /* ----- Ground floor ----- */
  B(-7.6, 7.6, FY, S1, -6.6, -6.35, M.plasterIn, 3); // peeche ki deewar
  B(-7.6, -7.35, FY, S1, -6.6, 5.0, M.plaster, 3); // left
  B(7.35, 7.6, FY, S1, -6.6, 5.0, M.plaster, 3); // right

  // Saamne ki glass (living: left, kitchen: right) + kaale frame
  const glassWall = (x1: number, x2: number, y1: number, y2: number, z: number, step: number) => {
    const gm = B(x1, x2, y1, y2, z - 0.015, z + 0.015, glass, 2);
    gm.castShadow = false;
    gm.userData.noAO = true;
    B(x1, x2, y1, y1 + 0.08, z - 0.06, z + 0.06, M.metal, 2);
    B(x1, x2, y2 - 0.08, y2, z - 0.06, z + 0.06, M.metal, 2);
    for (let x = x1; x <= x2 + 0.01; x += step) B(x - 0.03, x + 0.03, y1, y2, z - 0.06, z + 0.06, M.metal, 2);
  };
  glassWall(-7.35, -1.6, FY, S1, 5.0, (5.75) / 4);
  glassWall(1.8, 7.35, FY, S1, 5.0, (5.55) / 4);

  // Entrance: do manzila sandstone "portal", beech me lakri ka pivot darwaza (khula)
  B(-1.6, -0.45, FY, S2T + 0.6, 4.6, 5.7, M.stone, 2.4);
  B(1.05, 1.8, FY, S2T + 0.6, 4.6, 5.7, M.stone, 2.4);
  B(-0.45, 1.05, 3.45, S2T + 0.6, 4.6, 5.7, M.stone, 2.4);
  // Portal ke kinaro par roshni ki patti
  B(-0.47, -0.43, FY + 0.05, 3.43, 5.66, 5.7, M.warm, 1);
  B(1.03, 1.07, FY + 0.05, 3.43, 5.66, 5.7, M.warm, 1);
  const door = new THREE.Group();
  door.position.set(-0.4, FY, 5.15);
  B(0, 1.4, 0, 2.98, -0.03, 0.03, M.woodDark, 1.4, 0, door);
  B(1.15, 1.2, 1.0, 2.0, 0.03, 0.06, M.steel, 1, 0, door);
  door.rotation.y = -1.25;
  scene.add(door);

  // Pehli chhat (cantilever, saamne nikli hui)
  B(-8.2, 8.0, S1, S1T, -6.9, 5.4, M.plaster, 3);
  // Ceiling ki lights (andar)
  for (const [x, z] of [
    [-5.5, -3.5],
    [-3.5, -3.5],
    [-5.5, -0.5],
    [-3.5, -0.5],
    [-5.5, 2.5],
    [-3.5, 2.5],
    [3, -4],
    [5.5, -4],
    [3, -1],
    [5.5, -1],
    [0.3, 1],
    [0.3, 3.5],
  ])
    cyl(0.09, 0.09, 0.02, x, S1 - 0.012, z, M.warm, 16).castShadow = false;

  /* ----- First floor ----- */
  // Right: safed "picture frame" box, saamne 1m cantilever, andar lakri ke louvers + dark glass
  B(1.8, 7.6, S1T, S2, -6.6, 6.0, M.plaster, 3);
  // frame ka andar ka hissa (recess)
  const rx1 = 2.2;
  const rx2 = 7.2;
  B(rx1, rx2, S1T + 0.35, S2 - 0.35, 5.6, 6.02, darkGlass, 2);
  B(rx1, rx2, S1T + 0.3, S1T + 0.36, 5.3, 6.05, M.plaster, 3);
  for (let x = rx1 + 0.12; x < rx2 - 0.05; x += 0.26) B(x, x + 0.08, S1T + 0.36, S2 - 0.36, 5.86, 6.0, M.wood, 1.4);
  // Left: peeche hata hua kamra + balcony
  B(-7.6, -1.6, S1T, S2, -6.6, 2.4, M.plaster, 3);
  glassWall(-7.2, -2.0, S1T, S2 - 0.25, 2.45, 5.2 / 3);
  B(-7.15, -2.05, S1T + 0.05, S2 - 0.3, 2.3, 2.35, M.curtain, 2);
  // Balcony: glass railing
  const rail = B(-7.9, -1.6, S1T, S1T + 1.1, 5.25, 5.3, railGlass, 2);
  rail.castShadow = false;
  rail.userData.noAO = true;
  B(-7.9, -1.6, S1T + 1.08, S1T + 1.13, 5.22, 5.33, M.steel, 2);
  // Balcony par chhote gamle
  // Right side ki lambi patli khidki (stone wali deewar me)
  B(7.6, 7.62, S1T + 0.4, S2 - 0.4, -5, -1, darkGlass, 2);

  // Chhat + parapet
  B(-8.0, 8.0, S2, S2T, -6.9, 6.2, M.plaster, 3);
  B(-8.0, 8.0, S2T, S2T + 0.9, 6.0, 6.2, M.plaster, 3);
  B(-8.0, -7.8, S2T, S2T + 0.9, -6.9, 6.2, M.plaster, 3);
  B(7.8, 8.0, S2T, S2T + 0.9, -6.9, 6.2, M.plaster, 3);
  B(-8.0, 8.0, S2T, S2T + 0.9, -6.9, -6.7, M.plaster, 3);
  // Mumty (seedhiyon ka kamra) + pergola
  B(-0.5, 3.2, S2T, S2T + 2.7, -6.6, -2.4, M.stone, 2.4);
  for (let x = -7.2; x < -1.4; x += 0.4) B(x, x + 0.12, S2T + 2.55, S2T + 2.75, -5.5, 2.5, M.wood, 1.4);
  for (const [x, z] of [
    [-7.2, -5.3],
    [-7.2, 2.3],
    [-1.6, 2.3],
  ])
    B(x - 0.08, x + 0.08, S2T, S2T + 2.55, z - 0.08, z + 0.08, M.metal, 2);
  B(-7.3, -1.4, S2T + 2.55, S2T + 2.62, -5.5, -5.35, M.metal, 2);
  B(-7.3, -1.4, S2T + 2.55, S2T + 2.62, 2.25, 2.4, M.metal, 2);
  // Chhat par outdoor sofa
  B(-6.4, -3.4, S2T, S2T + 0.42, -3.4, -2.6, M.beige, 1, 0.05);
  B(-6.4, -3.4, S2T + 0.42, S2T + 0.85, -3.4, -3.2, M.beige, 1, 0.05);
  B(-5.4, -4.4, S2T, S2T + 0.38, -1.8, -1.0, M.woodDark, 1, 0.03);

  /* ----- Carport (right) ----- */
  // Carport: kaale steel ka frame + upar lakri ki pattiyan (halki, saaye ki dhaariyan)
  for (const [x, z] of [
    [12.2, 5.9],
    [12.2, -1.2],
  ])
    B(x - 0.08, x + 0.08, 0, 3.2, z - 0.08, z + 0.08, M.metal, 2);
  B(7.6, 12.3, 3.12, 3.28, 5.82, 5.98, M.metal, 2);
  B(7.6, 12.3, 3.12, 3.28, -1.28, -1.12, M.metal, 2);
  B(12.12, 12.28, 3.12, 3.28, -1.28, 5.98, M.metal, 2);
  for (let x = 7.8; x < 12.2; x += 0.36) B(x, x + 0.1, 3.28, 3.4, -1.3, 6.0, M.wood, 1.4);

  /* =================== ANDAR: LIVING ROOM (left) =================== */
  ground(-6.4, -2.6, -2.4, 1.6, FY + 0.012, M.rug, 4);
  // L-shaped sofa
  B(-6.6, -3.2, FY, FY + 0.42, -3.1, -2.1, M.beige, 1, 0.06);
  B(-6.6, -3.2, FY + 0.42, FY + 0.85, -3.3, -2.95, M.beige, 1, 0.06);
  B(-6.6, -5.6, FY, FY + 0.42, -2.1, 0.4, M.beige, 1, 0.06);
  B(-6.85, -6.5, FY + 0.42, FY + 0.85, -3.3, 0.4, M.beige, 1, 0.06);
  for (const [x, z, m] of [
    [-5.6, -2.95, M.cushionOrange],
    [-4.6, -2.95, M.charcoal],
    [-6.35, -1.2, M.charcoal],
  ] as const)
    B(x - 0.25, x + 0.25, FY + 0.45, FY + 0.95, z - 0.09, z + 0.09, m, 1, 0.08);
  // Coffee table (marble gol)
  cyl(0.62, 0.62, 0.05, -4.3, FY + 0.38, -0.9, M.marble, 40);
  cyl(0.3, 0.38, 0.36, -4.3, FY + 0.18, -0.9, M.metal, 24);
  // TV wall: lakri panel + TV
  B(-7.34, -7.3, FY, S1, -3.4, 1.4, M.woodDark, 1.4);
  B(-7.29, -7.23, FY + 1.0, FY + 2.05, -2.3, 0.3, M.tv, 2);
  B(-7.3, -6.9, FY + 0.3, FY + 0.65, -3.0, 1.0, M.woodDark, 1.4);
  // Floor lamp
  cyl(0.015, 0.015, 1.55, -6.9, FY + 0.78, 0.9, M.metal, 8);
  cyl(0.18, 0.24, 0.3, -6.9, FY + 1.6, 0.9, M.warm, 24).castShadow = false;
  // Deewar par painting
  B(-5.6, -3.4, 1.4, 2.7, -6.34, -6.3, M.woodDark, 1);
  B(-5.5, -3.5, 1.5, 2.6, -6.3, -6.28, keep(new THREE.MeshStandardMaterial({ color: 0xc8743c, roughness: 0.9 })), 1);

  /* =================== ANDAR: KITCHEN + DINING (right) =================== */
  // Peeche cabinets (lakri) + upar marble backsplash
  B(2.2, 7.3, FY, FY + 0.9, -6.35, -5.7, M.wood, 1.4);
  B(2.2, 7.3, FY + 0.9, FY + 0.95, -6.35, -5.65, M.marble, 1.2);
  B(2.2, 7.3, FY + 0.95, FY + 1.6, -6.35, -6.3, M.marble, 1.2);
  B(2.2, 7.3, FY + 1.6, S1 - 0.1, -6.35, -5.95, M.wood, 1.4);
  B(2.2, 7.3, FY + 1.56, FY + 1.6, -6.3, -6.0, M.warm, 1);
  // Island
  B(3.0, 6.2, FY, FY + 0.88, -3.9, -2.9, M.woodDark, 1.4);
  B(2.9, 6.3, FY + 0.88, FY + 0.94, -4.0, -2.8, M.marble, 1.2);
  for (const x of [3.5, 4.5, 5.5]) {
    cyl(0.006, 0.006, 1.0, x, S1 - 0.5, -3.4, M.metal, 4).castShadow = false;
    cyl(0.12, 0.12, 0.28, x, S1 - 1.1, -3.4, M.metal, 24).castShadow = false;
    cyl(0.1, 0.1, 0.02, x, S1 - 1.25, -3.4, M.warm, 24).castShadow = false;
  }
  // Bar stools
  for (const x of [3.6, 4.6, 5.6]) {
    cyl(0.2, 0.2, 0.06, x, FY + 0.68, -2.45, M.charcoal, 20);
    cyl(0.025, 0.025, 0.65, x, FY + 0.33, -2.45, M.metal, 8);
  }
  // Dining
  B(3.2, 5.6, FY + 0.74, FY + 0.79, -0.5, 0.5, M.wood, 1.4, 0.01);
  B(3.4, 3.5, FY, FY + 0.74, -0.35, 0.35, M.metal, 1);
  B(5.3, 5.4, FY, FY + 0.74, -0.35, 0.35, M.metal, 1);
  for (const x of [3.7, 4.4, 5.1])
    for (const z of [-0.85, 0.85]) {
      B(x - 0.22, x + 0.22, FY + 0.44, FY + 0.5, z - 0.22, z + 0.22, M.charcoal, 1, 0.03);
      const bz = z > 0 ? z + 0.2 : z - 0.2;
      B(x - 0.22, x + 0.22, FY + 0.5, FY + 0.95, bz - 0.03, bz + 0.03, M.charcoal, 1, 0.02);
      B(x - 0.2, x - 0.17, FY, FY + 0.44, z - 0.02, z + 0.02, M.metal, 1);
      B(x + 0.17, x + 0.2, FY, FY + 0.44, z - 0.02, z + 0.02, M.metal, 1);
    }
  cyl(0.004, 0.004, 1.1, 4.4, S1 - 0.55, 0, M.metal, 4).castShadow = false;
  B(3.6, 5.2, S1 - 1.16, S1 - 1.1, -0.06, 0.06, M.warm, 1).castShadow = false;
  // Seedhiyan (floating, lakri) + glass railing
  for (let i = 0; i < 10; i++) B(-1.2, 0.0, FY + 0.2 + i * 0.33, FY + 0.27 + i * 0.33, -1.0 - i * 0.3, -0.7 - i * 0.3, M.wood, 1.4);
  const sr = B(0.02, 0.05, FY + 0.2, S1T, -4.2, -0.6, railGlass, 2);
  sr.castShadow = false;
  sr.userData.noAO = true;

  /* =================== DARAKHT, GHAAS, PAUDE =================== */
  const leafTexA = leafCardTex(3, ["#3f6b2a", "#4f7d33", "#5c8a3a", "#36592a", "#6b9444"]);
  const leafTexB = leafCardTex(9, ["#2f4d24", "#3a5c2c", "#29421f", "#45683a"]);
  const bladeTex = grassBladeTex();
  texs.push(leafTexA, leafTexB, bladeTex);
  const leafMat = (t: THREE.Texture) =>
    keep(new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.78, metalness: 0, envMapIntensity: 0.6 }));
  const leafA = leafMat(leafTexA);
  const leafB = leafMat(leafTexB);
  const bladeMat = keep(new THREE.MeshStandardMaterial({ map: bladeTex, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 }));

  const rnd = (() => {
    let a = 1234567;
    return () => {
      a = (a * 16807) % 2147483647;
      return a / 2147483647;
    };
  })();

  // Har tree ke cards ek list me, aakhir me ek InstancedMesh (tez)
  type Card = { p: THREE.Vector3; s: number; c: number };
  const cardsA: Card[] = [];
  const cardsB: Card[] = [];
  const crowns = (list: Card[], cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, n: number, size: number) => {
    for (let i = 0; i < n; i++) {
      // ellipsoid ke andar, bahar ki taraf zyada (bhara hua lagta hai)
      const u = rnd() * Math.PI * 2;
      const v = Math.acos(2 * rnd() - 1);
      const r = Math.pow(rnd(), 0.35);
      list.push({
        p: new THREE.Vector3(cx + Math.sin(v) * Math.cos(u) * rx * r, cy + Math.cos(v) * ry * r, cz + Math.sin(v) * Math.sin(u) * rz * r),
        s: size * (0.75 + rnd() * 0.55),
        c: 0.78 + rnd() * 0.32,
      });
    }
  };
  const trunkMat = M.bark;
  const broadTree = (x: number, z: number, s: number) => {
    const h = 3.4 * s;
    cyl(0.1 * s, 0.2 * s, h, x, h / 2, z, trunkMat, 10);
    // shaakhen
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + rnd();
      const br = cyl(0.04 * s, 0.08 * s, 1.8 * s, x + Math.cos(a) * 0.5 * s, h + 0.4 * s, z + Math.sin(a) * 0.5 * s, trunkMat, 6);
      br.rotation.z = Math.cos(a) * 0.7;
      br.rotation.x = -Math.sin(a) * 0.7;
    }
    const n = Math.round((compact ? 60 : 110) * s);
    crowns(cardsA, x, h + 1.4 * s, z, 2.3 * s, 1.7 * s, 2.3 * s, n, 1.25 * s);
    crowns(cardsA, x + 0.9 * s, h + 2.3 * s, z - 0.4 * s, 1.4 * s, 1.1 * s, 1.4 * s, Math.round(n * 0.35), 1.1 * s);
  };
  const cypress = (x: number, z: number, s: number) => {
    const h = 7 * s;
    cyl(0.05 * s, 0.1 * s, 1.2 * s, x, 0.6 * s, z, trunkMat, 6);
    crowns(cardsB, x, h * 0.55, z, 0.75 * s, h * 0.48, 0.75 * s, Math.round((compact ? 34 : 60) * s), 0.95 * s);
  };
  const shrub = (x: number, y: number, z: number, r: number, list = cardsA) => crowns(list, x, y + r * 0.6, z, r, r * 0.75, r, Math.round((compact ? 10 : 22) * r * 2), 0.6 * Math.max(0.6, r));

  // Plot ke andar
  broadTree(-11, -9, 1.25);
  broadTree(10.6, -9.5, 1.1);
  broadTree(-11.4, 2.5, 1.0);
  for (let z = -10; z <= 12; z += 2.2) cypress(12.2, z, 0.85);
  for (let z = -10; z <= 4; z += 2.2) cypress(-12.3, z, 0.8);
  // Ghar ke saamne paude
  for (let x = -7; x <= -2; x += 0.8) shrub(x, 0, 5.75, 0.45);
  for (let x = 2.2; x <= 7.2; x += 0.8) shrub(x, 0, 5.75, 0.45);
  for (let x = -12.5; x <= -1.6; x += 0.9) shrub(x, 0, 13.4, 0.5, cardsB);
  for (let x = 2.2; x <= 7.2; x += 0.9) shrub(x, 0, 13.4, 0.5, cardsB);
  shrub(-2.2, deckY, 12.2, 0.6);
  // Andar ka gamla (living)
  cyl(0.24, 0.18, 0.5, -2.2, FY + 0.25, 4.2, M.metal, 20);
  shrub(-2.2, FY + 0.45, 4.2, 0.45);
  // Balcony / chhat par gamle
  shrub(-7.4, S1T, 4.8, 0.4);
  shrub(-1.9, S2T, 4.6, 0.5);
  // Sadak ke kinare darakht
  // Saamne wali footpath ke darakht (camera ke raste x 2..34 me nahi)
  for (let x = -40; x <= 48; x += 9) if (x + 2 < -16 || x + 2 > 36) broadTree(x + 2, 24.6, 0.95 + rnd() * 0.2);
  for (let x = -38; x <= 38; x += 12) if (Math.abs(x) > 14) broadTree(x, 14.8, 1.0);
  // Aas paas aur peeche (ghane)
  if (!compact) {
    for (let i = 0; i < 16; i++) {
      const x = -80 + rnd() * 160;
      const z = -18 - rnd() * 60;
      broadTree(x, z, 1 + rnd() * 0.6);
    }
    for (let i = 0; i < 6; i++) cypress(-60 + rnd() * 120, -14 - rnd() * 20, 0.9 + rnd() * 0.3);
  } else {
    for (let i = 0; i < 10; i++) broadTree(-60 + rnd() * 120, -20 - rnd() * 40, 1.1 + rnd() * 0.4);
  }

  const instanced = (list: Card[], m: THREE.Material) => {
    const g = new THREE.PlaneGeometry(1, 1);
    geos.push(g);
    const im = new THREE.InstancedMesh(g, m, list.length);
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    list.forEach((c, i) => {
      o.position.copy(c.p);
      o.rotation.set(rnd() * Math.PI, rnd() * Math.PI * 2, rnd() * Math.PI);
      o.scale.setScalar(c.s);
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      col.setRGB(c.c, c.c * (0.95 + rnd() * 0.1), c.c * 0.9);
      im.setColorAt(i, col);
    });
    im.castShadow = true;
    im.receiveShadow = true;
    im.userData.noAO = true;
    scene.add(im);
    return im;
  };
  instanced(cardsA, leafA);
  instanced(cardsB, leafB);

  // Lawn par ghaas ke tinke (pool, raste, carport chhor kar)
  {
    const n = compact ? 2200 : 5200;
    const g = new THREE.PlaneGeometry(0.42, 0.32);
    g.translate(0, 0.16, 0);
    geos.push(g);
    const im = new THREE.InstancedMesh(g, bladeMat, n);
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    let k = 0;
    let guard = 0;
    while (k < n && guard++ < n * 6) {
      const x = -12.8 + rnd() * 20.2;
      const z = 6.2 + rnd() * 7.4;
      if (x > -12.3 && x < -2.7 && z > 6.5 && z < 12.7) continue; // pool deck
      if (x > -1.3 && x < 1.9) continue; // rasta
      o.position.set(x, 0, z);
      o.rotation.set(0, rnd() * Math.PI, 0);
      const s = 0.7 + rnd() * 0.7;
      o.scale.set(s, s * (0.8 + rnd() * 0.5), s);
      o.updateMatrix();
      im.setMatrixAt(k, o.matrix);
      const c = 0.8 + rnd() * 0.3;
      im.setColorAt(k, col.setRGB(c, c, c * 0.9));
      k++;
    }
    im.count = k;
    im.receiveShadow = true;
    im.userData.noAO = true;
    scene.add(im);
  }

  /* =================== AAS PAAS KE GHAR =================== */
  const neighbour = (x: number, z: number, w: number, d: number, h2: boolean, face: 1 | -1) => {
    const fz = face > 0 ? z + d / 2 : z - d / 2;
    B(x - w / 2, x + w / 2, 0, 3.6, z - d / 2, z + d / 2, M.plaster, 3);
    if (h2) B(x - w / 2 + 0.6, x + w / 2 - 0.4, 3.6, 7, z - d / 2, z + d / 2 - 1, M.plaster, 3);
    B(x - w / 2, x - w / 2 + w * 0.3, 0, h2 ? 7 : 3.6, fz - 0.15 * face, fz + 0.05 * face, M.stone, 2.4);
    B(x - w / 2 + w * 0.36, x + w / 2 - 0.6, 0.8, 3.0, fz, fz + 0.03 * face, darkGlass, 2);
    if (h2) B(x - w / 2 + w * 0.36, x + w / 2 - 0.8, 4.4, 6.3, fz - 1 * face, fz - 0.97 * face, darkGlass, 2);
    B(x - w / 2 - 0.3, x + w / 2 + 0.3, h2 ? 7 : 3.6, (h2 ? 7 : 3.6) + 0.25, z - d / 2 - 0.2, z + d / 2 + 0.2, M.plaster, 3);
  };
  neighbour(-27, 0, 15, 13, true, 1);
  neighbour(27, 0, 14, 13, true, 1);
  neighbour(-46, 2, 13, 12, false, 1);
  neighbour(46, 0, 15, 12, true, 1);
  neighbour(-8, 36, 15, 12, true, -1);
  neighbour(14, 37, 14, 12, true, -1);
  neighbour(-30, 36, 14, 12, false, -1);
  neighbour(34, 36, 15, 12, true, -1);
  if (!compact) {
    neighbour(-12, -30, 15, 12, true, 1);
    neighbour(14, -32, 15, 12, true, 1);
  }
  // Street lights
  // Camera ke raston (x 0..20) se door
  for (const x of [-45, -27, 30, 48]) {
    cyl(0.06, 0.09, 6, x, 3, 23.9, M.metal, 8);
    B(x - 0.08, x + 0.08, 5.95, 6.05, 22.6, 23.9, M.metal, 1);
    B(x - 0.18, x + 0.18, 5.88, 5.95, 22.4, 22.9, M.warm, 1);
  }

  /* =================== PAHAR (Margalla jaise) =================== */
  {
    const g = new THREE.PlaneGeometry(1600, 260, compact ? 120 : 240, compact ? 24 : 48);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i); // -130..130 (gehrai)
      const ridge =
        Math.sin(x * 0.006 + 1.3) * 0.5 + Math.sin(x * 0.017 + 0.4) * 0.28 + Math.sin(x * 0.041) * 0.12 + Math.sin(x * 0.09 + y * 0.05) * 0.06;
      const depth = (y + 130) / 260; // 0 saamne, 1 peeche
      const h = Math.max(0, (0.55 + ridge * 0.45) * 95 * Math.sin(Math.PI * Math.min(1, depth * 1.15)));
      pos.setZ(i, h);
    }
    g.computeVertexNormals();
    // Rang: neeche vadiyan gehri hari, upar chotiyan halki / bhoori
    const cols = new Float32Array(pos.count * 3);
    const lo = new THREE.Color(0x3e4d33);
    const hi = new THREE.Color(0x8a8a6a);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const t = Math.min(1, pos.getZ(i) / 120) + Math.sin(pos.getX(i) * 0.05) * 0.06;
      c.copy(lo).lerp(hi, Math.max(0, Math.min(1, t)));
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(cols, 3));
    geos.push(g);
    const mtn = new THREE.Mesh(g, M.mountain);
    mtn.rotation.x = -Math.PI / 2;
    mtn.position.set(0, -1, -330);
    mtn.userData.noAO = true;
    scene.add(mtn);
  }

  /* =================== SEASON MARKETING: scene ke andar (name plate + signboard) =================== */
  const family = `${getComputedStyle(document.body).fontFamily || ""}, "Segoe UI", Arial, sans-serif`;
  const brandTex = (w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d")!;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const run = () => {
      g.clearRect(0, 0, w, h);
      paint(g);
      t.needsUpdate = true;
    };
    run();
    // Website ka font load hone par dobara likho
    document.fonts?.ready.then(run).catch(() => undefined);
    texs.push(t);
    return t;
  };
  /** Ghar ki chhat wala nishan (orange) */
  const roof = (g: CanvasRenderingContext2D, x: number, y: number, s: number, color = "#ff6a00") => {
    g.strokeStyle = color;
    g.lineWidth = s * 0.16;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.beginPath();
    g.moveTo(x, y + s * 0.55);
    g.lineTo(x + s * 0.5, y);
    g.lineTo(x + s, y + s * 0.55);
    g.stroke();
  };

  // 1) Gate ki deewar par name plate: kaala brushed steel, roshan harf
  {
    const tex = brandTex(1600, 220, (g) => {
      roof(g, 40, 40, 120);
      g.fillStyle = "#fff6e8";
      g.textBaseline = "middle";
      g.font = `800 104px ${family}`;
      g.letterSpacing = "18px";
      g.fillText("SEASON MARKETING", 200, 98);
      g.font = `600 34px ${family}`;
      g.letterSpacing = "10px";
      g.fillStyle = "#ffb36b";
      g.fillText("REAL ESTATE MARKETING COMPANY", 204, 180);
    });
    B(-9.4, -4.6, 0.34, 0.98, 14.1, 14.15, M.metal, 2);
    const geo = new THREE.PlaneGeometry(4.6, 0.63);
    geos.push(geo);
    const mat = keep(new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffd9a8, emissiveIntensity: 1.3, transparent: true, roughness: 0.5, metalness: 0.2 }));
    const plate = new THREE.Mesh(geo, mat);
    plate.position.set(-7, 0.66, 14.156);
    plate.userData.noAO = true;
    scene.add(plate);
    // Neeche se roshni (wall washer)
    B(-9.2, -4.8, 0.24, 0.28, 14.12, 14.22, M.warm, 1);
  }

  // 2) Lawn me real estate signboard (street ki taraf, camera ke raste ki taraf thoda ghooma hua)
  {
    const tex = brandTex(1024, 640, (g) => {
      g.fillStyle = "#0b0b0b";
      g.fillRect(0, 0, 1024, 640);
      g.fillStyle = "#ff6a00";
      g.fillRect(0, 0, 1024, 116);
      g.fillStyle = "#ffffff";
      g.textBaseline = "middle";
      g.font = `800 54px ${family}`;
      g.letterSpacing = "8px";
      g.fillText("VERIFIED LISTING", 56, 60);
      // logo dabba
      g.fillStyle = "#151515";
      g.fillRect(56, 172, 190, 190);
      g.strokeStyle = "rgba(255,255,255,0.25)";
      g.lineWidth = 3;
      g.strokeRect(57.5, 173.5, 187, 187);
      roof(g, 96, 200, 110);
      g.fillStyle = "#ffffff";
      g.font = `800 64px ${family}`;
      g.letterSpacing = "2px";
      g.fillText("SM", 106, 312);
      g.font = `800 78px ${family}`;
      g.letterSpacing = "3px";
      g.fillText("SEASON", 280, 218);
      g.fillStyle = "#ff6a00";
      g.fillText("MARKETING", 280, 304);
      g.fillStyle = "#cfcfcf";
      g.font = `600 34px ${family}`;
      g.letterSpacing = "4px";
      g.fillText("REAL ESTATE MARKETING COMPANY", 58, 438);
      g.fillStyle = "#ffffff";
      g.font = `700 46px ${family}`;
      g.letterSpacing = "1px";
      g.fillText("seasonmarketing.com.pk", 58, 548);
      g.fillStyle = "#ff6a00";
      g.fillRect(0, 618, 1024, 22);
    });
    const sign = new THREE.Group();
    sign.position.set(6.4, 0, 11.4);
    sign.rotation.y = 0.55;
    B(-0.88, -0.8, 0, 2.15, -0.04, 0.04, M.metal, 2, 0, sign);
    B(0.8, 0.88, 0, 2.15, -0.04, 0.04, M.metal, 2, 0, sign);
    B(-0.86, 0.86, 1.02, 2.1, -0.035, 0.0, M.metal, 2, 0, sign);
    const geo = new THREE.PlaneGeometry(1.7, 1.06);
    geos.push(geo);
    const face = new THREE.Mesh(geo, keep(new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.32, roughness: 0.45 })));
    face.position.set(0, 1.56, 0.004);
    shadow(face, false, true);
    sign.add(face);
    scene.add(sign);
  }

  /* =================== CAMERA: ek smooth flight =================== */
  const finalPos: V3 = compact ? [20, 8.5, 30] : [19, 6.2, 24];
  const finalLook: V3 = compact ? [0.6, 3.2, 0] : [0.8, 3.4, 0];
  interface Key {
    t: number;
    p: V3;
    l: V3;
    stop?: number;
  }
  // Waqt (ms) ke saath camera ki jagah (p) aur kahan dekh raha hai (l). Beech me smooth curve.
  const FULL: Key[] = [
    { t: 0, p: [36, 27, 44], l: [0, 2, 0], stop: 0 },
    { t: 2600, p: [22, 15, 31], l: [-1.5, 2, 2] },
    { t: 5200, p: [-5, 5.5, 25.5], l: [-7.5, 0, 10], stop: 1 },
    { t: 7600, p: [-11, 2.6, 16.8], l: [-6.5, 0.2, 9] },
    { t: 9800, p: [-2.2, 1.85, 12.4], l: [0.4, 2.4, 0], stop: 2 },
    { t: 11600, p: [0.45, 1.7, 7.6], l: [0.45, 1.7, 0], stop: 3 },
    { t: 13200, p: [0.35, 1.62, 3.7], l: [-3, 1.3, -1.6] },
    { t: 15000, p: [-1.3, 1.55, 2.5], l: [-6.2, 1.2, -2.4], stop: 4 },
    { t: 17000, p: [1.7, 1.6, 2.3], l: [5.6, 1.2, -3.4], stop: 5 },
    { t: 18800, p: [0.5, 1.7, 4.4], l: [0.7, 2.2, 14] },
    { t: 20400, p: [0.8, 2.6, 10], l: [2, 3, 20] },
    { t: 23000, p: finalPos, l: finalLook, stop: 6 },
  ];
  const SHORT: Key[] = [
    { t: 0, p: [30, 14, 40], l: [0, 2.5, 0], stop: 6 },
    { t: 1800, p: finalPos, l: finalLook, stop: 6 },
  ];
  type Path = { keys: Key[]; pos: THREE.CatmullRomCurve3; look: THREE.CatmullRomCurve3; total: number };
  const makePath = (keys: Key[]): Path => ({
    keys,
    pos: new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.p)), false, "centripetal"),
    look: new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.l)), false, "centripetal"),
    total: keys[keys.length - 1].t,
  });
  const FULL_PATH = makePath(FULL);
  let path = opts.fullTour ? FULL_PATH : makePath(SHORT);
  const look = new THREE.Vector3();

  /** Waqt t (ms) par camera rakho; current stop ka number wapas */
  const place = (t: number) => {
    const k = path.keys;
    // shuru me aahista tez, aakhir me aahista ruke (beech me ek si raftaar)
    const T = path.total;
    const r = Math.min(1400, T * 0.25); // ramp
    const D = T - r; // ramps ke saath kul "doori"
    const c = Math.max(0, Math.min(T, t));
    const d = c < r ? (c * c) / (2 * r) : c > T - r ? D - ((T - c) * (T - c)) / (2 * r) : c - r / 2;
    const tt = (d / D) * T;
    let i = 0;
    while (i < k.length - 2 && tt > k[i + 1].t) i++;
    const f = (tt - k[i].t) / (k[i + 1].t - k[i].t);
    const u = Math.min(1, (i + Math.max(0, Math.min(1, f))) / (k.length - 1));
    path.pos.getPoint(u, camera.position);
    path.look.getPoint(u, look);
    camera.lookAt(look);
    let stop = 0;
    for (let j = 0; j <= i + (f > 0.5 ? 1 : 0) && j < k.length; j++) if (k[j].stop !== undefined) stop = k[j].stop!;
    return stop;
  };

  const draw = () => renderer.render(scene, camera);

  /* =================== LOOP =================== */
  let touring = true;
  let lastStop = -1;
  let lastProgress = -1;
  let active = true;
  let raf = 0;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const t0 = performance.now();
  const fp = new THREE.Vector3(...finalPos);
  const fl = new THREE.Vector3(...finalLook);

  const finish = () => {
    if (!touring) return;
    touring = false;
    camera.position.copy(fp);
    camera.lookAt(fl);
    opts.onProgress?.(1);
    opts.onStop?.(TOUR_STOPS.length - 1);
    opts.onDone?.();
  };

  const stepTour = (ms: number) => {
    const t = Math.min(path.total, ms);
    const stop = place(t);
    // React ko kam updates (har ~0.6%), har frame nahi
    const pr = t / path.total;
    if (Math.abs(pr - lastProgress) > 0.006 || pr === 1) {
      lastProgress = pr;
      opts.onProgress?.(pr);
    }
    if (stop !== lastStop) {
      lastStop = stop;
      opts.onStop?.(stop);
    }
    if (ms >= path.total) finish();
  };

  // Kamzor GPU: lagataar slow ho to sirf resolution thodi kam (ek dafa me ek qadam, beech me waqfa)
  let slow = 0;
  let lastLower = 0;
  const adapt = (dt: number, now: number) => {
    if (dt > 250) return; // tab chhupa tha / pehla frame
    slow = dt > 24 ? slow + 1 : Math.max(0, slow - 2);
    if (slow < 40 || now - lastLower < 2500) return;
    slow = 0;
    lastLower = now;
    const pr = renderer.getPixelRatio();
    const next = pr > 1 ? 1 : pr > 0.8 ? 0.8 : pr;
    if (next < pr) {
      renderer.setPixelRatio(next);
      resize();
    }
  };

  // Tour ka waqt frames se barhta hai (har frame max 50ms): slow GPU par bhi koi hissa nahi chhoot'ta
  let tourMs = 0;
  let prevFrame = 0;
  const frame = (now: number) => {
    raf = 0;
    if (!active) return;
    const dt = prevFrame ? now - prevFrame : 16;
    prevFrame = now;
    adapt(dt, now);
    const elapsed = (now - t0) / 1000;
    if (touring) {
      tourMs += Math.min(50, Math.max(0, dt));
      stepTour(tourMs);
    } else {
      pointer.sx += (pointer.x - pointer.sx) * 0.05;
      pointer.sy += (pointer.y - pointer.sy) * 0.05;
      camera.position.set(fp.x + Math.sin(elapsed * 0.15) * 0.8 + pointer.sx * 1.5, fp.y + pointer.sy * -0.6, fp.z + Math.cos(elapsed * 0.15) * 0.5);
      camera.lookAt(fl);
    }
    waterN.offset.set(elapsed * 0.02, elapsed * 0.013);
    draw();
    raf = requestAnimationFrame(frame);
  };

  const resize = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 60 : w / h < 1.3 ? 50 : 42;
    if (w >= 1024) camera.setViewOffset(w, h, -w * 0.16, 0, w, h);
    else camera.setViewOffset(w, h, 0, -h * 0.02, w, h);
    camera.updateProjectionMatrix();
  };

  resize();
  place(0);
  renderer.shadowMap.needsUpdate = true;
  // Shaders background me compile (Windows par page atakta nahi), phir tour shuru
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    try {
      draw();
    } catch (err) {
      console.warn("[hero-3d] First frame failed.", err);
    }
    opts.onReady?.();
    prevFrame = 0;
    if (active && !raf) raf = requestAnimationFrame(frame);
  };
  const r = renderer as unknown as { compileAsync?: (s: THREE.Object3D, c: THREE.Camera) => Promise<unknown> };
  if (typeof r.compileAsync === "function") {
    r.compileAsync(scene, camera).then(start, start);
    window.setTimeout(start, 8000); // kisi wajah se lamba ho to bhi shuru
  } else start();

  return {
    skip: () => finish(),
    replay: () => {
      path = FULL_PATH;
      lastStop = -1;
      lastProgress = -1;
      tourMs = 0;
      prevFrame = 0;
      touring = true;
      if (!raf && active && started) raf = requestAnimationFrame(frame);
    },
    setPointer: (x, y) => {
      pointer.x = x;
      pointer.y = y;
    },
    setActive: (on) => {
      if (on === active) return;
      active = on;
      if (!on) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      prevFrame = 0;
      if (!raf && started) raf = requestAnimationFrame(frame);
    },
    resize,
    seek: (ms: number) => {
      active = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (ms >= path.total) finish();
      else {
        touring = true;
        stepTour(ms);
      }
      draw();
    },
    debugPick: (nx: number, ny: number) => {
      const rc = new THREE.Raycaster();
      rc.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const hit = rc.intersectObjects(scene.children, true).find((h) => h.object.visible);
      if (!hit) return "none";
      const o = hit.object as THREE.Mesh;
      const bb = new THREE.Box3().setFromObject(o);
      return JSON.stringify({ type: o.type, min: bb.min.toArray().map((v) => +v.toFixed(2)), max: bb.max.toArray().map((v) => +v.toFixed(2)), point: hit.point.toArray().map((v) => +v.toFixed(2)) });
    },
    dispose: () => {
      active = false;
      if (raf) cancelAnimationFrame(raf);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      texs.forEach((t) => t.dispose());
      sky.geometry.dispose();
      sky.material.dispose();
      envRT.dispose();
      renderer.dispose();
    },
  };
}