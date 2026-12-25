// FILE PATH: features/realmap/style.ts   (REPLACE)
//
// Asli Islamabad ka map style (bina key, bilkul free, business ke liye bhi ijazat):
// - Zameen: Sentinel-2 cloudless 2016 satellite tasveer (EOX, CC BY 4.0, commercial use allowed)
// - Pahar: AWS / Mapzen Terrain Tiles (asli unchai, Margalla 3D me)
// - Sarkein, park, pani, buildings: OpenStreetMap (OpenFreeMap ke tiles, koi key ya hadd nahi)
// Rang asli shehar jaise rakhe hain (safed / halki beige imaratein, garam sham ki roshni, dhund),
// khilone jaise tez rang nahi.
import type { StyleSpecification } from "maplibre-gl";

export const ATTRIBUTION =
  '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> · ' +
  '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · ' +
  '<a href="https://s2maps.eu" target="_blank" rel="noopener">Sentinel-2 cloudless - https://s2maps.eu</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 &amp; 2017) · ' +
  "Terrain: Mapzen, USGS SRTM";

const FONT = ["Noto Sans Regular"];

export function realStyle(): StyleSpecification {
  return {
    version: 8,
    glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
    sources: {
      omt: { type: "vector", url: "https://tiles.openfreemap.org/planet", attribution: ATTRIBUTION },
      sat: {
        type: "raster",
        tiles: ["https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg"],
        tileSize: 256,
        maxzoom: 14,
      },
      // pahar ki saaya-kaari (hillshade) ke liye alag source (3D terrain wala alag), MapLibre yahi chahta hai
      demhs: {
        type: "raster-dem",
        tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
        encoding: "terrarium",
        tileSize: 256,
        maxzoom: 14,
      },
      dem: {
        type: "raster-dem",
        tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
        encoding: "terrarium",
        tileSize: 256,
        maxzoom: 14,
      },
    },
    // garam sham ki dhoop (buildings ki deewaron par roshni / saaya)
    light: { anchor: "map", position: [1.4, 250, 35], color: "#ffe2c2", intensity: 0.42 },
    sky: {
      "sky-color": "#8fb3d9",
      "horizon-color": "#f3d6b4",
      "fog-color": "#e6d9c8",
      "sky-horizon-blend": 0.6,
      "horizon-fog-blend": 0.75,
      "fog-ground-blend": 0.35,
      "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 8, 1, 14, 0.4, 17, 0.15],
    },
    terrain: { source: "dem", exaggeration: 1.25 },
    layers: [
      { id: "bg", type: "background", paint: { "background-color": "#c9c3b1" } },
      {
        id: "sat",
        type: "raster",
        source: "sat",
        paint: {
          "raster-saturation": -0.12,
          "raster-contrast": 0.08,
          "raster-brightness-max": 0.95,
          // qareeb aa kar tasveer dhundli: wahan naqshe ke rang zyada
          "raster-opacity": ["interpolate", ["linear"], ["zoom"], 13, 1, 16.5, 0.55],
          "raster-fade-duration": 300,
        },
      },
      {
        id: "hillshade",
        type: "hillshade",
        source: "demhs",
        paint: { "hillshade-shadow-color": "#3b3326", "hillshade-highlight-color": "#fff6e8", "hillshade-exaggeration": 0.35, "hillshade-illumination-direction": 250 },
      },
      // zameen ka istemal (qareeb se): ghaas, park, rihaishi ilaqa
      {
        id: "landcover",
        type: "fill",
        source: "omt",
        "source-layer": "landcover",
        minzoom: 13,
        paint: {
          "fill-color": ["match", ["get", "class"], ["wood", "forest"], "#5d7347", ["grass", "farmland"], "#8fa267", "#a8a57f"],
          "fill-opacity": ["interpolate", ["linear"], ["zoom"], 13, 0, 16, 0.55],
        },
      },
      {
        id: "park",
        type: "fill",
        source: "omt",
        "source-layer": "park",
        minzoom: 13,
        paint: { "fill-color": "#7f9a5c", "fill-opacity": ["interpolate", ["linear"], ["zoom"], 13, 0, 16, 0.6] },
      },
      {
        id: "landuse",
        type: "fill",
        source: "omt",
        "source-layer": "landuse",
        minzoom: 14,
        paint: {
          "fill-color": ["match", ["get", "class"], "residential", "#d9d2c1", ["commercial", "retail"], "#ddd0bd", "#d4ccb8"],
          "fill-opacity": ["interpolate", ["linear"], ["zoom"], 14, 0, 16.5, 0.5],
        },
      },
      { id: "water", type: "fill", source: "omt", "source-layer": "water", paint: { "fill-color": "#5f7f8f", "fill-opacity": 0.9 } },
      // sarkein: asli asphalt jaisi
      {
        id: "road-casing",
        type: "line",
        source: "omt",
        "source-layer": "transportation",
        minzoom: 12,
        filter: ["match", ["get", "class"], ["motorway", "trunk", "primary", "secondary", "tertiary", "minor", "service"], true, false],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": "#b9b2a4",
          "line-width": ["interpolate", ["exponential", 1.6], ["zoom"], 12, ["match", ["get", "class"], ["motorway", "trunk"], 2.5, "primary", 2, 0.6], 18, ["match", ["get", "class"], ["motorway", "trunk"], 44, "primary", 34, "secondary", 26, 16]],
          "line-opacity": ["interpolate", ["linear"], ["zoom"], 12, 0.4, 15, 1],
        },
      },
      {
        id: "road",
        type: "line",
        source: "omt",
        "source-layer": "transportation",
        minzoom: 12,
        filter: ["match", ["get", "class"], ["motorway", "trunk", "primary", "secondary", "tertiary", "minor", "service"], true, false],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: {
          "line-color": ["match", ["get", "class"], ["motorway", "trunk"], "#5b5a57", "primary", "#636260", "#6e6c68"],
          "line-width": ["interpolate", ["exponential", 1.6], ["zoom"], 12, ["match", ["get", "class"], ["motorway", "trunk"], 1.6, "primary", 1.2, 0.3], 18, ["match", ["get", "class"], ["motorway", "trunk"], 38, "primary", 29, "secondary", 22, 13]],
          "line-opacity": ["interpolate", ["linear"], ["zoom"], 12, 0.5, 15, 1],
        },
      },
      {
        id: "road-mark",
        type: "line",
        source: "omt",
        "source-layer": "transportation",
        minzoom: 16,
        filter: ["match", ["get", "class"], ["motorway", "trunk", "primary", "secondary"], true, false],
        paint: { "line-color": "#f2efe6", "line-width": 1.2, "line-dasharray": [6, 8], "line-opacity": 0.8 },
      },
      // imaratein: OSM ki unchai ke sath 3D, rang safed / beige (Islamabad jaise), har ek thora alag
      {
        id: "buildings",
        type: "fill-extrusion",
        source: "omt",
        "source-layer": "building",
        minzoom: 13,
        paint: {
          "fill-extrusion-color": [
            "match",
            ["%", ["round", ["coalesce", ["get", "render_height"], 6]], 5],
            0, "#ece6da",
            1, "#e2d8c6",
            2, "#f3efe8",
            3, "#d8cdb9",
            "#e8e1d2",
          ],
          "fill-extrusion-height": ["interpolate", ["linear"], ["zoom"], 13, 0, 14.5, ["coalesce", ["get", "render_height"], 7]],
          "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
          "fill-extrusion-opacity": 0.96,
          "fill-extrusion-vertical-gradient": true,
        },
      },
      {
        id: "place",
        type: "symbol",
        source: "omt",
        "source-layer": "place",
        minzoom: 11,
        filter: ["match", ["get", "class"], ["suburb", "neighbourhood", "quarter", "town", "city"], true, false],
        layout: { "text-field": ["coalesce", ["get", "name:en"], ["get", "name"]], "text-font": FONT, "text-size": 12, "text-letter-spacing": 0.08 },
        paint: { "text-color": "#fbf7ef", "text-halo-color": "rgba(40,34,26,0.75)", "text-halo-width": 1.4 },
      },
    ],
  };
}