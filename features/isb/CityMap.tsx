// FILE PATH: features/isb/CityMap.tsx   (NEW)
// Islamabad ka seedha naqsha (upar se). Jagah dabao = wahan pohancho. Khali jagah dabao = wahin utar jao.
// Narangi teer batata hai ke aap abhi kahan hain. Chhota (kone me) aur bara dono isi file se.
"use client";

import { memo, useEffect, useRef } from "react";
import { COLS, LAKE, PLACES, ROADS, SEASON, footOf, type P2, type Place } from "./engine/map";

const X0 = -22.6, X1 = 12.8, Y0 = -14.6, Y1 = 8.6, K = 10;
const px = (x: number) => (x - X0) * K, py = (y: number) => (Y1 - y) * K;
const line = (pts: P2[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join("");
const ROWS: { y: number; h: number; from: number }[] = [
  { y: 2.72, h: 0.92, from: 0 },
  { y: 1.13, h: 1.76, from: 2 },
  { y: -1.13, h: 1.76, from: 2 },
  { y: -3.3, h: 1.76, from: 0 },
  { y: -5.45, h: 1.76, from: 0 },
];
const hills = (() => {
  let d = `M${px(X0)} 0`;
  for (let x = X0; x <= X1; x += 1.2) d += `L${px(x).toFixed(1)} ${py(footOf(x) + Math.sin(x * 2.1) * 0.22).toFixed(1)}`;
  return `${d}L${px(X1)} 0Z`;
})();
const INSIDE = PLACES.filter((p) => p.kind !== "lahore" && p.id !== "lahore");

/** In ka naam baayen taraf, taake naam ek doosre par na charhen */
const LEFT = new Set(["faisal-mosque", "centaurus", "gandhara-city-islamabad", "airport-green-garden-islamabad", "kingdom-valley-islamabad", "rahman-enclave-islamabad", "bahria-enclave-ii-islamabad", "blue-area"]);

/** Jo kabhi nahi badalta: sarkein, jheel, sectors */
const Base = memo(function Base() {
  return (
    <>
      <path d={hills} fill="rgba(70,112,72,0.55)" />
      {ROWS.flatMap((r) => COLS.filter((x) => x <= r.from && !(r.y < -5 && x < -9.5)).map((x) => <rect key={`${r.y}${x}`} x={px(x - 0.9)} y={py(r.y + r.h / 2)} width={1.8 * K} height={r.h * K} rx={1.5} fill={x === -4 && r.y === 1.13 ? "rgba(70,130,72,0.7)" : "rgba(255,255,255,0.13)"} />))}
      <path d={`${line(LAKE)}Z`} fill="rgba(72,150,205,0.75)" />
      {ROADS.filter((r) => r.name !== "Lahore Ring Road").map((r) => (
        <path key={r.name} d={line(r.pts)} fill="none" stroke="rgba(255,214,150,0.75)" strokeWidth={r.w > 11 ? 1.7 : 1} strokeLinejoin="round" strokeLinecap="round" />
      ))}
    </>
  );
});

export default function CityMap({ big, chosen, where, onPlace, onSpot, onSeason }: { big: boolean; chosen: string | null; where: () => { x: number; y: number; az: number } | null; onPlace: (p: Place) => void; onSpot: (at: P2) => void; onSeason: () => void }) {
  const me = useRef<SVGGElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const t = setInterval(() => {
      const w = where();
      if (w && me.current) me.current.setAttribute("transform", `translate(${px(Math.max(X0, Math.min(X1, w.x))).toFixed(1)} ${py(Math.max(Y0, Math.min(Y1, w.y))).toFixed(1)}) rotate(${((-w.az * 180) / Math.PI).toFixed(0)})`);
    }, 120);
    return () => clearInterval(t);
  }, [where]);

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${(X1 - X0) * K} ${(Y1 - Y0) * K}`}
      role="group"
      aria-label="Map of Islamabad"
      className={`block h-auto w-full select-none ${big ? "cursor-crosshair" : "pointer-events-none"}`}
      onClick={(e) => {
        const m = svg.current?.getScreenCTM();
        if (!big || !m) return;
        const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
        onSpot([q.x / K + X0, Y1 - q.y / K]);
      }}
    >
      <Base />
      {big &&
        INSIDE.map((p) => {
          const on = p.id === chosen, sector = p.kind === "sector", x = px(p.at[0]), y = py(p.at[1]);
          const go = (e: { stopPropagation: () => void }) => {
            e.stopPropagation();
            onPlace(p);
          };
          // kone ki jagahon ka naam ulti taraf, taake bahar na nikle
          const left = LEFT.has(p.id);
          return (
            <g key={p.id} role="button" tabIndex={0} aria-label={`${p.name}, ${p.address}`} onClick={go} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && go(e)} className="group cursor-pointer outline-none">
              <circle cx={x} cy={y} r={sector ? 8 : 6} fill="transparent" />
              {!sector && <circle cx={x} cy={y} r={on ? 3.4 : 2.3} className="transition-all duration-200 group-hover:fill-[#ff6a00] group-focus-visible:fill-[#ff6a00]" fill={on ? "#ff6a00" : p.kind === "landmark" ? "#fff" : "#ffb37a"} stroke="#0c0e14" strokeWidth={0.7} />}
              <text
                x={sector ? x : x + (left ? -4 : 4)}
                y={y + 1.5}
                textAnchor={sector ? "middle" : left ? "end" : "start"}
                className="transition-all duration-200 group-hover:fill-[#ff8a3d] group-focus-visible:fill-[#ff8a3d]"
                fill={on ? "#ff8a3d" : sector ? "rgba(255,255,255,0.85)" : "#fff"}
                fontSize={sector ? 4.3 : 4.5}
                fontWeight={700}
                stroke="#10131a"
                strokeWidth={1.3}
                paintOrder="stroke"
                strokeLinejoin="round"
              >
                {sector ? p.name.replace("Sector ", "") : p.name}
              </text>
              <title>{`${p.name}: ${p.address}`}</title>
            </g>
          );
        })}
      {big && (
        <g
          role="button"
          tabIndex={0}
          aria-label="Season Heights"
          onClick={(e) => {
            e.stopPropagation();
            onSeason();
          }}
          onKeyDown={(e) => e.key === "Enter" && onSeason()}
          className="cursor-pointer"
        >
          <rect x={px(SEASON[0]) - 17.5} y={py(SEASON[1]) + 7} width={35} height={7} rx={1.6} fill="#ff6a00" />
          <text x={px(SEASON[0])} y={py(SEASON[1]) + 12} textAnchor="middle" fontSize={4.3} fontWeight={800} fill="#fff">
            Season Heights
          </text>
        </g>
      )}
      <g ref={me} transform="translate(-99 -99)" pointerEvents="none">
        <circle r={big ? 7 : 15} fill="rgba(255,106,0,0.3)" />
        <path d="M0 -6L4.4 5L0 2.6L-4.4 5Z" transform={big ? "" : "scale(2)"} fill="#ff6a00" stroke="#fff" strokeWidth={0.9} />
      </g>
    </svg>
  );
}