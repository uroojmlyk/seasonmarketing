// FILE PATH: features/city/engine/world.ts   (REPLACE)
//
// 3D city ka dil: renderer, roshni (suraj + asmaan se reflections), saaye jo camera ke sath chalte hain,
// zameen, ghar (LOD ke sath), aur render loop. Controls aur UI alag files me.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { ATMOS, applyFog, installAtmosphere } from "./atmosphere";
import { CITY_DIR, QUALITY, type Quality, type QualitySettings } from "./config";
import { buildGround } from "./ground";
import { LodSet, toFloat, type Placement } from "./instances";
import { cityMaterial, disposeMaterials, setAnisotropy, setNightMaterials, texturesReady, withAO } from "./materials";
import { CityPost } from "./post";
import type { CityLayout, SkyInfo } from "./types";

export interface CityWorld {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  layout: CityLayout;
  quality: QualitySettings;
  /** Har frame: controls camera badalte hain, phir ye */
  frame: (dt: number) => void;
  resize: () => void;
  setQuality: (q: Quality) => void;
  setExposure: (e: number) => void;
  /** Din ya raat (raat: chaand, roshan khirkiyan, street lights ki roshni zameen par) */
  setTime: (t: "day" | "night") => void;
  debugSun: () => unknown;
  /** Click hone wali jaghen (Season Heights, society gates, Lahore board) */
  landmarks: Landmark[];
  /** Season Heights ki ek manzil par narangi roshni (null = band) */
  highlight: (box: { x: number; y: number; z: number; w: number; h: number; d: number } | null) => void;
  stats: () => { calls: number; tris: number; hi: number; lo: number };
  dispose: () => void;
}

const deg = THREE.MathUtils.degToRad;

export interface Landmark {
  id: string;
  kind: "project" | "society" | "list";
  title: string;
  href: string;
  object: THREE.Object3D;
  /** Marker (nishan) ki jagah, duniya me */
  pos: THREE.Vector3;
  items?: { title: string; href: string }[];
}

/** GLB ki ek akeli building ko hamare materials ke sath (aur AO ho to) tayar karo */
function cityMesh(src: THREE.Object3D, ao: string | null) {
  const root = new THREE.Group();
  src.updateMatrixWorld(true);
  src.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const g = toFloat(m.geometry.clone());
    g.applyMatrix4(m.matrixWorld);
    let mat = cityMaterial(m.material as THREE.Material);
    if (ao && g.getAttribute("uv1")) mat = withAO(mat, ao, 0.7);
    const mesh = new THREE.Mesh(g, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
  });
  return root;
}

export async function createCityWorld(canvas: HTMLCanvasElement, q: Quality, onProgress?: (p: number) => void): Promise<CityWorld> {
  installAtmosphere();
  const quality = { ...QUALITY[q] };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", stencil: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.pixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping; // tone mapping CityPost me
  renderer.shadowMap.enabled = true;
  renderer.info.autoReset = false; // ginti poore frame ki (saaye + scene + post)
  renderer.shadowMap.type = THREE.PCFShadowMap; // r18x me PCFSoft hata diya gaya (warna saaye bante hi nahi)
  setAnisotropy(Math.min(8, renderer.capabilities.getMaxAnisotropy()));

  let loaded = 0;
  const total = 7;
  const tick = () => onProgress?.(++loaded / total);

  const fetchJson = async <T,>(p: string) => {
    const r = await fetch(p);
    if (!r.ok) throw new Error(p);
    const j = (await r.json()) as T;
    tick();
    return j;
  };
  const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [layout, sky, env, skyTex, houses, props, marks] = await Promise.all([
    fetchJson<CityLayout>(`${CITY_DIR}/layout.json`),
    fetchJson<SkyInfo>(`${CITY_DIR}/sky.json`),
    new HDRLoader().loadAsync(`${CITY_DIR}/env.hdr`).then((t) => (tick(), t)),
    new THREE.TextureLoader().loadAsync(`${CITY_DIR}/sky.webp`).then((t) => (tick(), t)),
    gltf.loadAsync(`${CITY_DIR}/houses.glb`).then((g) => (tick(), g)),
    gltf.loadAsync(`${CITY_DIR}/props.glb`).then((g) => (tick(), g)),
    gltf.loadAsync(`${CITY_DIR}/landmarks.glb`).then((g) => (tick(), g)),
  ]);

  const scene = new THREE.Scene();
  // ---- asmaan se roshni / reflections ----
  env.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromEquirectangular(env);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.6;
  env.dispose();
  pmrem.dispose();
  skyTex.colorSpace = THREE.NoColorSpace;
  skyTex.wrapS = THREE.RepeatWrapping;
  skyTex.generateMipmaps = false;
  skyTex.minFilter = THREE.LinearFilter;

  // ---- suraj ----
  const sunDir = new THREE.Vector3(...sky.sun).normalize();
  const sun = new THREE.DirectionalLight(new THREE.Color("#ffc58e"), 3.4);
  sun.castShadow = true;
  scene.add(sun, sun.target);
  const sh = sun.shadow;
  const fitShadow = () => {
    sh.mapSize.set(quality.shadowSize, quality.shadowSize);
    const R = quality.shadowRange;
    const c = sh.camera as THREE.OrthographicCamera;
    c.left = -R;
    c.right = R;
    c.top = R;
    c.bottom = -R;
    c.near = 1;
    c.far = 1600;
    c.updateProjectionMatrix();
    sh.bias = -0.0002;
    sh.normalBias = 0.04;
    sh.radius = 2;
    sh.map?.dispose();
    sh.map = null as unknown as THREE.WebGLRenderTarget;
  };
  fitShadow();

  // ---- dhund (asmaan ke ufaq se mila hua rang) ----
  ATMOS.fogColor.value.setRGB(...sky.fog).multiplyScalar(0.26);
  ATMOS.fogSunColor.value.setRGB(...sky.fog).multiplyScalar(0.26).multiply(new THREE.Color(1.5, 1.15, 0.8));
  ATMOS.fogSunDir.value.copy(sunDir);
  ATMOS.fogDensity.value = 0.0001;
  ATMOS.fogHeight.value = 260;
  const fog = applyFog(scene);
  fog.color.copy(ATMOS.fogColor.value);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.5, 18000);
  camera.position.set(0, 120, 300);

  // ---- zameen, sarkein, pahar ----
  scene.add(buildGround(layout));

  // ---- ghar ----
  const named = (n: string) => {
    const o = houses.scene.getObjectByName(n) ?? props.scene.getObjectByName(n) ?? marks.scene.getObjectByName(n);
    if (!o) throw new Error(`model ${n}`);
    return o;
  };
  const byArch = new Map<string, Placement[]>();
  for (const p of layout.plots) {
    const list = byArch.get(p.arch) ?? [];
    list.push({ x: p.x, z: -p.y, ry: deg(-p.rot), tint: p.v });
    byArch.set(p.arch, list);
  }
  const lods: LodSet[] = [];
  for (const [arch, items] of byArch) {
    // Gharon ka AO bake (bahut chhote hisson ki wajah se) dhabbe deta tha: gharon par saaye + IBL hi kaafi
    const set = new LodSet(arch, named(arch), named(`${arch}-lo`), items, {});
    lods.push(set);
    scene.add(set.group);
  }

  // ---- darakht, street lights, gaariyan ----
  // far: is fasle ke baad bilkul nahi banta (dhund me waise bhi gum), near: is tak poori detail
  const far = new Map<LodSet, { near: number; far: number }>();
  const addSet = (set: LodSet, near: number, farD: number) => {
    lods.push(set);
    far.set(set, { near, far: farD });
    scene.add(set.group);
  };
  const trees: Record<string, Placement[]> = { broad: [], pine: [] };
  for (const t of layout.trees) trees[t.sp].push({ x: t.x, z: -t.y, ry: t.r, s: t.s, y: 0.05 });
  for (const sp of ["broad", "pine"]) {
    const n = `tree-${sp}`;
    addSet(new LodSet(n, named(n), named(`${n}-lo`), trees[sp], { aoHi: n, castLo: true }), 0, 0);
  }
  const lights: Record<string, Placement[]> = { single: [], double: [] };
  for (const l of layout.lights) lights[l.t].push({ x: l.x, z: -l.y, ry: deg(-l.rot), y: 0.16 });
  for (const t of ["single", "double"]) {
    const n = `light-${t}`;
    addSet(new LodSet(n, named(n), named(`${n}-lo`), lights[t], {}), 0, 0);
  }
  // Pakistan ki sarkon jaise rang: zyada safed, silver, kaali, kuch laal/neeli
  const CAR_COLORS = ["#e9e9e6", "#e9e9e6", "#b9bcbf", "#2a2c2f", "#8f9396", "#7c1d22", "#1f3b63", "#c9bfa8"].map((c) =>
    new THREE.Color().setStyle(c, THREE.SRGBColorSpace),
  );
  const CAR_MODELS = ["car-sedan", "car-hatch", "car-suv"];
  const cars: Placement[][] = [[], [], []];
  for (const c of layout.cars) cars[c.m % 3].push({ x: c.x, z: -c.y, ry: deg(-c.rot), y: 0.03, color: CAR_COLORS[c.c % CAR_COLORS.length] });
  CAR_MODELS.forEach((n, i) => addSet(new LodSet(n, named(n), named(`${n}-lo`), cars[i], { aoHi: n }), 0, 0));

  // ---- plazas (dukaanon ke rangeen board), Season Heights, masjid, society gates, Lahore board ----
  const SIGN_COLORS = ["#c8372d", "#1f5fa8", "#e0a526", "#1d7a4a", "#6b2f86", "#e46a1f"].map((c) =>
    new THREE.Color().setStyle(c, THREE.SRGBColorSpace),
  );
  const plazaSets = new Map<string, Placement[]>();
  /** Click hone wali cheezen: naam, kis page par jana hai, kahan hai */
  const landmarks: Landmark[] = [];
  for (const p of layout.plazas) {
    if (p.arch === "plaza-a" || p.arch === "plaza-b") {
      const key = `${p.arch}-${p.floors ?? 5}`;
      const list = plazaSets.get(key) ?? [];
      list.push({ x: p.x, z: -p.y, ry: deg(-p.rot), tint: p.v, color: SIGN_COLORS[(p.v ?? 0) % SIGN_COLORS.length] });
      plazaSets.set(key, list);
    } else {
      // AO bake bari deewaron par dhabbe deta tha (raat ko "ganda" lagta): sirf saaye + roshni
      const o = cityMesh(named(p.arch), null);
      o.position.set(p.x, 0, -p.y);
      o.rotation.y = deg(-p.rot);
      scene.add(o);
      if (p.arch === "season-heights")
        landmarks.push({ id: "season-heights", kind: "project", title: "Season Heights", href: "/projects/season-heights-islamabad", object: o, pos: new THREE.Vector3(p.x, 70, -p.y) });
    }
  }
  for (const [key, items] of plazaSets) {
    const set = new LodSet(key, named(key), null, items, {});
    lods.push(set);
    scene.add(set.group);
  }
  for (const g of layout.gates) {
    const o = cityMesh(named(`gate-${g.slug}`), null);
    o.position.set(g.x, 0, -g.y);
    o.rotation.y = deg(-g.rot);
    scene.add(o);
    landmarks.push({ id: g.slug, kind: "society", title: g.name, href: `/societies/${g.slug}`, object: o, pos: new THREE.Vector3(g.x, 12, -g.y) });
  }
  {
    const ls = layout.lahoreSign;
    const o = cityMesh(named("lahore-sign"), null);
    o.position.set(ls.x, 0, -ls.y);
    o.rotation.y = deg(-ls.rot);
    scene.add(o);
    landmarks.push({ id: "lahore", kind: "list", title: "Lahore societies", href: "/societies?city=lahore", object: o, pos: new THREE.Vector3(ls.x, 13, -ls.y), items: ls.names.map((n, i) => ({ title: n, href: `/societies/${ls.slugs[i]}` })) });
  }

  // ---- boulevard par chalti gaariyan (har frame thori aage) ----
  const traffic: (Placement & { v: number; dir: number })[] = [];
  const trafficSets: LodSet[] = [];
  {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const byModel: (Placement & { v: number; dir: number })[][] = [[], [], []];
    for (const ln of layout.lanes) {
      for (let k = 0; k < 14; k++) {
        const it = {
          x: -1400 + k * 200 + rnd() * 120,
          z: -ln.y,
          // Pakistan me baayen haath chalte hain: layout ki simt ulti (junoobi lanes maghrib ki taraf)
          ry: -ln.dir > 0 ? -Math.PI / 2 : Math.PI / 2,
          y: 0.03,
          v: 11 + rnd() * 6,
          dir: -ln.dir,
          color: CAR_COLORS[Math.floor(rnd() * CAR_COLORS.length)],
        };
        byModel[Math.floor(rnd() * 3)].push(it);
        traffic.push(it);
      }
    }
    CAR_MODELS.forEach((n, i) => {
      const set = new LodSet(`traffic-${n}`, named(n), null, byModel[i], { aoHi: n });
      trafficSets.push(set);
      scene.add(set.group);
    });
  }

  // manzil dikhane wala narangi dabba (building mode)
  const hl = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.26, 0.0).multiplyScalar(1.5), transparent: true, opacity: 0.62, depthWrite: false, fog: false }),
  );
  hl.visible = false;
  hl.renderOrder = 10;
  scene.add(hl);
  const hlEdges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: new THREE.Color(3, 2.2, 1.4) }));
  hl.add(hlEdges);

  // ---- raat: street lights ki roshni zameen par (narm gol dhabbe, sasta) ----
  const poolTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.35, "rgba(255,255,255,0.55)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const poolMat = new THREE.MeshBasicMaterial({
    map: poolTex,
    color: new THREE.Color(1.0, 0.66, 0.28).multiplyScalar(0.85),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    fog: false,
  });
  const poolSpots: THREE.Vector3[] = [];
  for (const l of layout.lights) {
    const a = deg(-l.rot);
    // lamp baazu ke sire par (pole se 1.85 m sarak ki taraf)
    const sides = l.t === "double" ? [1, -1] : [1];
    for (const sd of sides) poolSpots.push(new THREE.Vector3(l.x - Math.sin(a) * 1.85 * sd, 0.2, -l.y - Math.cos(a) * 1.85 * sd));
  }
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), poolMat, poolSpots.length);
  {
    const m4 = new THREE.Matrix4();
    poolSpots.forEach((p, i) => pools.setMatrixAt(i, m4.compose(p, new THREE.Quaternion(), new THREE.Vector3(13, 1, 13))));
  }
  pools.frustumCulled = false;
  pools.visible = false;
  pools.renderOrder = 5;
  scene.add(pools);

  // ---- raat ka asmaan (gehra neela, ufaq par shehar ki narangi chamak, taare) ----
  const nightSky = (() => {
    const W = 1024, H = 544, c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, "#081429");
    gr.addColorStop(0.5, "#14284a");
    gr.addColorStop(0.8, "#2c3f63");
    gr.addColorStop(0.92, "#6a5b66");
    gr.addColorStop(0.97, "#a8775a");
    gr.addColorStop(1, "#5a4a46");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 900; i++) {
      const y = Math.pow(rnd(), 1.6) * H * 0.8, b = rnd();
      g.fillStyle = `rgba(255,255,255,${(0.12 + b * 0.5) * (1 - y / (H * 0.85))})`;
      g.fillRect(rnd() * W, y, 1, 1);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.NoColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    return t;
  })();
  // chaand: mashriq ki taraf, kaafi upar (saaye narm aur lambe)
  const moonDir = new THREE.Vector3(0.55, 0.62, -0.56).normalize();
  let lightDir = sunDir;

  const setTime = (t: "day" | "night") => {
    const night = t === "night";
    lightDir = night ? moonDir : sunDir;
    sun.color.set(night ? "#b4c6ff" : "#ffc58e");
    sun.intensity = night ? 0.65 : 3.4;
    scene.environmentIntensity = night ? 0.14 : 0.6;
    if (night) {
      ATMOS.fogColor.value.setRGB(0.035, 0.05, 0.09);
      ATMOS.fogSunColor.value.setRGB(0.09, 0.06, 0.045);
      ATMOS.fogSunDir.value.copy(new THREE.Vector3(0, 0.05, 1).normalize());
      ATMOS.fogDensity.value = 0.00011;
    } else {
      ATMOS.fogColor.value.setRGB(...sky.fog).multiplyScalar(0.26);
      ATMOS.fogSunColor.value.setRGB(...sky.fog).multiplyScalar(0.26).multiply(new THREE.Color(1.5, 1.15, 0.8));
      ATMOS.fogSunDir.value.copy(sunDir);
      ATMOS.fogDensity.value = 0.0001;
    }
    fog.color.copy(ATMOS.fogColor.value);
    setNightMaterials(night ? 1 : 0);
    pools.visible = night;
    hl.material.opacity = night ? 0.5 : 0.6;
    post.setLook(
      night
        ? { sky: nightSky, rows: 1, glow: new THREE.Color(0.75, 0.82, 1.0), disk: 0.9, lens: 0.0, bloomStrength: 0.32, bloomThreshold: 1.8 }
        : { sky: skyTex, rows: 544 / 1024, glow: new THREE.Color(1.0, 0.86, 0.62), disk: 1.6, lens: 0.05, bloomStrength: 0.22, bloomThreshold: 2.6 },
    );
    exposure = night ? 1.25 : 0.9;
  };

  let lastLod = -1;
  const lodAt = new THREE.Vector3();
  let counts = { hi: 0, lo: 0 };
  // Cheezon ki qisam ke hisab se detail ka fasla (quality ke sath chhota)
  const propRange = (name: string): [number, number] => {
    const k = quality.lodNear / 260;
    if (name.startsWith("tree")) return [140 * k, quality.treeFar];
    if (name.startsWith("light")) return [120 * k, 900 * k];
    return [90 * k, 700 * k]; // gaariyan
  };
  const updateLod = () => {
    counts = { hi: 0, lo: 0 };
    for (const s of lods) {
      const f = far.get(s);
      const c = f ? s.update(camera.position, ...propRange(s.name)) : s.update(camera.position, quality.lodNear);
      counts.hi += c.hi;
      counts.lo += c.lo;
    }
    lodAt.copy(camera.position);
  };
  updateLod();

  const post = new CityPost(renderer, skyTex, 544 / 1024, quality.msaa, quality.bloom);
  const fwd = new THREE.Vector3();
  const focus = new THREE.Vector3();
  let time = 0;
  let exposure = 0.9;

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const s = renderer.getDrawingBufferSize(new THREE.Vector2());
    post.setSize(s.x, s.y);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  // Sab textures aur shaders pehle tayar (game shuru hone ke baad atkan na ho)
  await texturesReady();
  await renderer.compileAsync(scene, camera);

  const frame = (dt: number) => {
    time += dt;
    renderer.info.reset();
    camera.updateMatrixWorld();
    for (const c of traffic) {
      c.x += c.v * c.dir * dt;
      if (c.x > 1400) c.x -= 2800;
      if (c.x < -1400) c.x += 2800;
    }
    for (const t of trafficSets) t.update(camera.position, 1e9, 700);
    // LOD: camera 15 m se zyada hili ho ya 0.3 s guzar gaye
    if (time - lastLod > 0.3 || lodAt.distanceToSquared(camera.position) > 225) {
      lastLod = time;
      updateLod();
    }
    // Saaye ka dabba camera ke aage (zameen par), texel par snap taake saaye na kaanpen
    camera.getWorldDirection(fwd);
    fwd.y = 0;
    fwd.normalize();
    const R = quality.shadowRange;
    focus.copy(camera.position).addScaledVector(fwd, R * 0.55);
    focus.y = 0;
    const texel = (2 * R) / quality.shadowSize;
    focus.x = Math.round(focus.x / texel) * texel;
    focus.z = Math.round(focus.z / texel) * texel;
    sun.target.position.copy(focus);
    sun.position.copy(focus).addScaledVector(lightDir, 700);
    post.render(scene, camera, lightDir, exposure, time);
  };

  return {
    renderer,
    scene,
    camera,
    layout,
    quality,
    frame,
    resize,
    setQuality: (nq) => {
      Object.assign(quality, QUALITY[nq]);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.pixelRatio));
      fitShadow();
      resize();
    },
    setExposure: (e: number) => (exposure = e),
    setTime,
    debugSun: () => ({ pos: sun.position.toArray(), tgt: sun.target.position.toArray(), map: !!sun.shadow.map, cam: sun.shadow.camera.toJSON().object }),
    landmarks,
    highlight: (b) => {
      hl.visible = !!b;
      if (!b) return;
      hl.position.set(b.x, b.y, b.z);
      hl.scale.set(b.w, b.h, b.d);
    },
    stats: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, ...counts }),
    dispose: () => {
      post.dispose();
      lods.forEach((s) => s.dispose());
      trafficSets.forEach((s) => s.dispose());
      pools.geometry.dispose();
      poolMat.dispose();
      poolTex.dispose();
      nightSky.dispose();
      scene.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      envRT.dispose();
      skyTex.dispose();
      disposeMaterials();
      renderer.dispose();
    },
  };
}