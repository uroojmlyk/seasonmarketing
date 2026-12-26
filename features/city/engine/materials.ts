// FILE PATH: features/city/engine/materials.ts   (REPLACE)
//
// Saare PBR materials ek jagah. GLB files me sirf material ka naam aata hai (texture nahi), yahan naam
// dekh kar asli texture set (rang + normal + roughness) lagta hai. Har texture sirf ek dafa download.
// Naam me rang ho to tint: "plaster#f1ebe1". AO (har building ki apni) uv1 par aoMap.
import * as THREE from "three";
import { CITY_DIR } from "./config";

const pending = new Set<Promise<unknown>>();
const loader = new THREE.TextureLoader();
/** Saari mangwai hui textures aa gayin? (warna roughness map ke bina sab sheeshe jaisa chamakta hai) */
export async function texturesReady() {
  while (pending.size) await Promise.all([...pending]);
}
const cache = new Map<string, THREE.Texture>();
let maxAniso = 4;
export const setAnisotropy = (n: number) => (maxAniso = n);

function tex(path: string, color: boolean) {
  let t = cache.get(path);
  if (!t) {
    let done!: () => void;
    const pr = new Promise<void>((res) => (done = res));
    pending.add(pr);
    t = loader.load(path, () => (pending.delete(pr), done()), undefined, () => (pending.delete(pr), done()));
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = maxAniso;
    cache.set(path, t);
  }
  return t;
}

export interface Set {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
}
export function texSet(name: string): Set {
  return {
    map: tex(`${CITY_DIR}/tex/${name}_c.webp`, true),
    normalMap: tex(`${CITY_DIR}/tex/${name}_n.webp`, false),
    roughnessMap: tex(`${CITY_DIR}/tex/${name}_r.webp`, false),
  };
}

/** GLB ke material naam -> texture set (aur zaroori ho to normal ki taqat) */
const BY_PREFIX: [RegExp, string, number?][] = [
  [/^(plaster|lo-)/, "plaster", 0.6],
  [/^stone/, "stone", 1],
  [/^brick/, "brick", 1],
  [/^rooftile/, "brick", 0.6],
  [/^concrete/, "concrete", 0.6],
  [/^roof/, "roof", 0.5],
  [/^pavers/, "pavers", 1],
  [/^grass/, "grass", 0.7],
  [/^(darkmetal|frame)/, "metal", 0.3],
  [/^wood/, "wood", 0.6],
  [/^asphalt/, "asphalt", 0.8],
  [/^soil/, "soil", 0.8],
  [/^leafcard/, "leafcard", 0.8],
  [/^leaf/, "leaf", 1],
];

const srgb = (hex: string) => new THREE.Color().setStyle(`#${hex}`, THREE.SRGBColorSpace);

const shared = new Map<string, THREE.Material>();

/** 0 = din, 1 = raat (khirkiyon ki roshni, lamps tez) */
export const NIGHT = { value: 0 };

/** Sheeshe par raat ko kuch khirkiyan roshan (har khirki ka faisla uski jagah se, har frame wahi rehta hai) */
function litWindows(m: THREE.MeshStandardMaterial) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = NIGHT;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWinCell;")
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
        // Har ghar (copy) aur har manzil ka apna faisla: poori khirki ek saath roshan, aadhi kabhi nahi
        #ifdef USE_INSTANCING
          vec3 basePos = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz;
          vWinCell = vec3(floor(basePos.x * 0.5), floor(transformed.y / 3.3), floor(basePos.z * 0.5));
        #else
          // badi imarat (Season Heights, plaza): manzil + 6.5 m ke hisse (ek flat jitna)
          vWinCell = vec3(floor(transformed.x / 6.5) + floor(transformed.z / 6.5) * 17.0, floor(transformed.y / 3.3), floor(modelMatrix[3].x));
        #endif`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWinCell;\nuniform float uNight;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        {
          // varying me 123.0 kabhi 122.9999 ban jata hai aur hash har pixel par badal jata tha (chamakte daane):
          // pehle poora number banao
          vec3 cellId = floor(vWinCell + 0.5);
          float h = fract(sin(dot(cellId, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
          float h2 = fract(h * 13.7);
          // garam peeli ghar ki roshni (tube light ki safedi thori si), 60% khirkiyan
          vec3 warm = mix(vec3(1.0, 0.64, 0.3), vec3(1.0, 0.8, 0.55), h2);
          totalEmissiveRadiance += uNight * step(0.28, h) * warm * (1.6 + h2 * 1.2);
        }`,
      );
  };
  m.customProgramCacheKey = () => "lit-windows-2";
}

/** Din / raat: lamps, gaariyon ki batti, sab ek jagah se */
export function setNightMaterials(n: number) {
  NIGHT.value = n;
  for (const [name, m] of shared) {
    const sm = m as THREE.MeshStandardMaterial;
    if (name.startsWith("lamp")) sm.emissiveIntensity = 2.2 + n * 9;
    else if (name === "headlight") {
      sm.emissive.setRGB(1, 0.95, 0.85);
      sm.emissiveIntensity = n * 6;
    } else if (name === "taillight") sm.emissiveIntensity = 0.6 + n * 3;
  }
}
/** GLB ka material le kar hamara PBR material (naam ke hisab se, ek naam = ek material) */
export function cityMaterial(src: THREE.Material): THREE.Material {
  const name = src.name || "default";
  const hit = shared.get(name);
  if (hit) return hit;
  const s = src as THREE.MeshStandardMaterial;
  const m = new THREE.MeshStandardMaterial({
    name,
    color: s.color?.clone() ?? new THREE.Color(1, 1, 1),
    roughness: s.roughness ?? 0.8,
    metalness: s.metalness ?? 0,
    emissive: s.emissive?.clone() ?? new THREE.Color(0, 0, 0),
    emissiveIntensity: s.emissiveIntensity ?? 1,
  });
  const tint = name.match(/#([0-9a-f]{6})$/i);
  for (const [re, set, ns] of BY_PREFIX) {
    if (!re.test(name)) continue;
    const t = texSet(set);
    m.map = t.map;
    m.normalMap = t.normalMap;
    m.roughnessMap = t.roughnessMap;
    m.roughness = 1;
    m.normalScale.setScalar(ns ?? 1);
    m.color = tint ? srgb(tint[1]) : name.startsWith("rooftile") ? srgb("c06a48") : new THREE.Color(1, 1, 1);
    break;
  }
  if (name === "glass") {
    m.color = srgb("1a2328");
    m.roughness = 0.05;
    m.metalness = 0.55;
    m.envMapIntensity = 1.4;
    litWindows(m);
  }
  if (name.startsWith("lamp")) {
    m.color = srgb("fff1d8");
    m.emissive = srgb("ffc27a");
    m.emissiveIntensity = 2.2;
  }
  if (name === "tank") m.roughness = 0.55;
  if (name === "signboard") {
    m.color.setRGB(1, 1, 1); // har dukaan ka rang instanceColor se
    m.roughness = 0.45;
  }
  if (name === "gold") {
    m.roughness = 0.3;
    m.metalness = 0.9;
  }
  if (name === "carpaint") {
    // rang har gaari ka apna (instanceColor), yahan safed + chamakdar paint
    m.color.setRGB(1, 1, 1);
    m.roughness = 0.28;
    m.metalness = 0.45;
    m.envMapIntensity = 1.3;
  }
  if (name.startsWith("leafcard")) {
    // tehni wale cards: khali hissa kata hua (saaye me bhi), dono taraf se nazar aate hain
    m.alphaTest = 0.5;
    m.side = THREE.DoubleSide;
    m.shadowSide = THREE.DoubleSide;
    m.envMapIntensity = 0.55;
  } else if (name.startsWith("leaf")) {
    // patte: roshni ke samne halka chamakte hain, kabhi sheeshe jaise nahi
    m.envMapIntensity = 0.6;
    m.side = THREE.FrontSide;
  }
  shared.set(name, m);
  return m;
}

/** Ek building ki apni AO ke sath material ki copy (AO texture ek building ki hoti hai) */
const aoCache = new Map<string, THREE.Material>();
export function withAO(m: THREE.Material, aoName: string, intensity = 1) {
  const key = `${m.name}|${aoName}`;
  const hit = aoCache.get(key);
  if (hit) return hit;
  const c = (m as THREE.MeshStandardMaterial).clone();
  const ao = tex(`${CITY_DIR}/ao/${aoName}.webp`, false);
  ao.wrapS = ao.wrapT = THREE.ClampToEdgeWrapping;
  ao.channel = 1;
  c.aoMap = ao;
  c.aoMapIntensity = intensity;
  aoCache.set(key, c);
  return c;
}

export function disposeMaterials() {
  cache.forEach((t) => t.dispose());
  cache.clear();
  shared.forEach((m) => m.dispose());
  shared.clear();
  aoCache.forEach((m) => m.dispose());
  aoCache.clear();
}