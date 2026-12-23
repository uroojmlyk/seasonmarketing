// FILE PATH: features/projects/components/FloorPlanView.tsx   (REPLACE)
// Explorer: ek floor ka plan (upar se). Har apartment ke kamre, furniture aur status:
// Available (saaf), Reserved (peela), Sold (gehra). Available / Reserved par click = Apartment.
"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import { STATUS_LABEL, floorUnits, type ExplorerProject, type FloorUnit, type Tower, type UnitType } from "@/lib/constants/projects";
import { floorFinish, planFurniture, planWalls, walkStops } from "../plan";
import { planImage } from "./RoomWalk";

const STATUS_STYLE = {
  available: { dot: "bg-emerald-400", text: "text-emerald-300" },
  reserved: { dot: "bg-amber-400", text: "text-amber-300" },
  sold: { dot: "bg-neutral-500", text: "text-white/45" },
} as const;

/** Unit ka andar (kamre, furniture, deewarein) unit ke apne meter coordinates me */
function UnitDrawing({ t, ids }: { t: UnitType; ids: { wood: string; tile: string } }) {
  const walls = useMemo(() => planWalls(t), [t]);
  const furniture = useMemo(() => planFurniture(t), [t]);
  return (
    <g>
      <rect x={0} y={0} width={t.w} height={t.d} fill={`url(#${ids.wood})`} />
      {t.rooms.map((r) => (
        <rect key={r.label + r.x} x={r.x} y={r.y} width={r.w} height={r.d} fill={`url(#${floorFinish(r.kind) === "wood" ? ids.wood : ids.tile})`} />
      ))}
      {furniture.map((f, i) =>
        f.kind === "rug" ? (
          <rect key={i} x={f.x} y={f.y} width={f.w} height={f.d} rx={0.05} fill="#d9cdbb" opacity={0.75} />
        ) : f.kind === "plant" ? (
          <circle key={i} cx={f.x + f.w / 2} cy={f.y + f.d / 2} r={f.w / 2} fill="#6f9a57" />
        ) : (
          <rect
            key={i}
            x={f.x}
            y={f.y}
            width={f.w}
            height={f.d}
            rx={f.kind === "toilet" ? 0.15 : 0.06}
            fill={f.kind === "bed" || f.kind === "pillow" || f.kind === "sofa" ? "#f4f1ec" : f.kind === "counter" || f.kind === "vanity" || f.kind === "island" ? "#e7e2da" : "#c9b39a"}
            stroke="#8e8477"
            strokeWidth={0.03}
          />
        )
      )}
      {walls.map((w, i) => (
        <line
          key={i}
          x1={w.x1}
          y1={w.y1}
          x2={w.x2}
          y2={w.y2}
          stroke={w.kind === "glass" ? "#8fc3e0" : "#23252a"}
          strokeWidth={w.kind === "inner" ? 0.14 : w.kind === "glass" ? 0.12 : 0.26}
          strokeLinecap="square"
        />
      ))}
    </g>
  );
}

const imgBox = (t: UnitType) => {
  const p = planImage(t);
  return { x: p.x, y: p.y, width: p.w, height: p.h };
};

export default function FloorPlanView({
  project,
  tower,
  floor,
  onPickUnit,
  onTower,
  floorNav,
}: {
  project: ExplorerProject;
  tower: Tower;
  floor: number;
  onPickUnit: (id: string) => void;
  onTower: (id: string) => void;
  floorNav: ReactNode;
}) {
  const uid = useId().replace(/:/g, "");
  const ids = { wood: `wood-${uid}`, tile: `tile-${uid}`, hatch: `hatch-${uid}` };
  const units = useMemo(() => floorUnits(project, tower, floor), [project, tower, floor]);
  const [hover, setHover] = useState<string | null>(null);
  const W = tower.plateW;
  const D = tower.plateD;
  const cy = (D - tower.corridor) / 2; // corridor ka upar wala kinara
  const hovered = units.find((u) => u.id === hover);
  const available = units.filter((u) => u.status === "available").length;

  /** Unit ka group: north units ulte (entrance corridor ki taraf) */
  const place = (u: FloorUnit) =>
    u.slot.side === "north" ? `translate(${u.slot.x} ${cy}) scale(1 -1)` : `translate(${u.slot.x} ${cy + tower.corridor})`;
  const box = (u: FloorUnit) => {
    const t = u.type;
    return u.slot.side === "north" ? { x: u.slot.x, y: cy - t.d, w: t.w, h: t.d } : { x: u.slot.x, y: cy + tower.corridor, w: t.w, h: t.d };
  };

  return (
    <div className="grid lg:h-[clamp(540px,calc(100vh-215px),880px)] lg:grid-cols-[1fr_340px]">
      <div className="relative flex min-h-[380px] items-center justify-center bg-[radial-gradient(ellipse_at_center,#1d2433,#111520)] p-3 sm:p-6">
        <svg viewBox={`-2.5 -3 ${W + 5} ${D + 6}`} className="h-full max-h-full w-full" role="img" aria-label={`${tower.name}, floor ${floor} plan`}>
          <defs>
            <pattern id={ids.wood} width={0.22} height={1.8} patternUnits="userSpaceOnUse">
              <rect width={0.22} height={1.8} fill="#d6b58e" />
              <rect width={0.012} height={1.8} fill="#b8946c" />
              <rect y={1.2} width={0.22} height={0.012} fill="#b8946c" />
            </pattern>
            <pattern id={ids.tile} width={0.6} height={0.6} patternUnits="userSpaceOnUse">
              <rect width={0.6} height={0.6} fill="#e8e5e0" />
              <path d="M0 0H0.6M0 0V0.6" stroke="#c4beb5" strokeWidth={0.02} />
            </pattern>
            <pattern id={ids.hatch} width={0.6} height={0.6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width={0.6} height={0.6} fill="rgba(12,14,20,0.62)" />
              <path d="M0 0V0.6" stroke="rgba(255,255,255,0.12)" strokeWidth={0.12} />
            </pattern>
            <filter id={`sh-${uid}`} x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx={0} dy={0.4} stdDeviation={0.6} floodColor="#000" floodOpacity={0.55} />
            </filter>
          </defs>

          {/* Floor plate + balconies */}
          <g filter={`url(#sh-${uid})`}>
            <rect x={-0.4} y={-0.4} width={W + 0.8} height={D + 0.8} fill="#cfc8bd" />
          </g>
          {units.map((u) =>
            u.type.balcony && !u.type.walk ? (
              <rect
                key={`b-${u.id}`}
                x={u.slot.x + u.type.balcony.x}
                y={u.slot.side === "north" ? cy - u.type.d - 1.6 : cy + tower.corridor + u.type.d}
                width={u.type.balcony.w}
                height={1.6}
                fill="#bdb5a8"
                stroke="#8fc3e0"
                strokeWidth={0.08}
              />
            ) : null
          )}
          {/* Corridor + core */}
          <rect x={0} y={cy} width={W} height={tower.corridor} fill="#ebe7e0" />
          <g>
            <rect x={tower.core.x} y={cy + tower.corridor} width={tower.core.w} height={D - cy - tower.corridor} fill="#9d978e" />
            {[0, 1].map((k) => (
              <g key={k}>
                <rect x={tower.core.x + 0.6 + k * 2.3} y={cy + tower.corridor + 0.6} width={2} height={2.2} fill="#7d776f" stroke="#5f5a53" strokeWidth={0.06} />
                <path d={`M${tower.core.x + 0.6 + k * 2.3} ${cy + tower.corridor + 0.6} l2 2.2 M${tower.core.x + 2.6 + k * 2.3} ${cy + tower.corridor + 0.6} l-2 2.2`} stroke="#5f5a53" strokeWidth={0.05} />
              </g>
            ))}
            {Array.from({ length: 9 }).map((_, k) => (
              <line key={k} x1={tower.core.x + 5.4} x2={tower.core.x + 7.4} y1={cy + tower.corridor + 4 + k * 0.6} y2={cy + tower.corridor + 4 + k * 0.6} stroke="#5f5a53" strokeWidth={0.05} />
            ))}
            <text x={tower.core.x + tower.core.w / 2} y={D - 0.8} textAnchor="middle" fontSize={0.7} fontWeight={700} fill="#f3f1ec">
              LIFTS, STAIRS
            </text>
          </g>

          {/* Units */}
          {units.map((u) => {
            const b = box(u);
            const clickable = u.status !== "sold";
            const on = hover === u.id;
            return (
              <g
                key={u.id}
                role={clickable ? "button" : undefined}
                tabIndex={clickable ? 0 : -1}
                aria-label={`${u.id}, ${u.type.name}, ${STATUS_LABEL[u.status]}`}
                onClick={() => clickable && onPickUnit(u.id)}
                onKeyDown={(e) => {
                  if (clickable && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    onPickUnit(u.id);
                  }
                }}
                onMouseEnter={() => setHover(u.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(u.id)}
                onBlur={() => setHover(null)}
                className={clickable ? "cursor-pointer outline-none" : "cursor-not-allowed outline-none"}
              >
                <g transform={place(u)}>
                  {u.type.walk ? <image href={planImage(u.type).src} {...imgBox(u.type)} preserveAspectRatio="none" /> : <UnitDrawing t={u.type} ids={ids} />}
                </g>
                {u.status === "sold" && <rect x={b.x} y={b.y} width={b.w} height={b.h} fill={`url(#${ids.hatch})`} />}
                {u.status === "reserved" && <rect x={b.x} y={b.y} width={b.w} height={b.h} fill="rgba(251,191,36,0.32)" />}
                <rect
                  x={b.x + 0.12}
                  y={b.y + 0.12}
                  width={b.w - 0.24}
                  height={b.h - 0.24}
                  fill={on && clickable ? "rgba(255,106,0,0.14)" : "transparent"}
                  stroke={on && clickable ? "#ff6a00" : "transparent"}
                  strokeWidth={0.22}
                  style={{ transition: "all .25s" }}
                />
                {/* Label */}
                <g transform={`translate(${b.x + b.w / 2} ${b.y + b.h / 2})`} pointerEvents="none">
                  <rect x={-2.3} y={-1.05} width={4.6} height={2.1} rx={0.35} fill={u.status === "sold" ? "rgba(20,22,28,0.92)" : "rgba(255,255,255,0.95)"} />
                  <text y={-0.15} textAnchor="middle" fontSize={0.72} fontWeight={800} fill={u.status === "sold" ? "#fff" : "#111"}>
                    {u.id}
                  </text>
                  <text y={0.7} textAnchor="middle" fontSize={0.52} fontWeight={600} fill={u.status === "available" ? "#047857" : u.status === "reserved" ? "#b45309" : "#a3a3a3"}>
                    {u.type.name} · {STATUS_LABEL[u.status]}
                  </text>
                </g>
              </g>
            );
          })}
          <text x={W / 2} y={-1.9} textAnchor="middle" fontSize={0.75} fontWeight={700} fill="rgba(255,255,255,0.45)" letterSpacing={0.1}>
            North, Margalla view
          </text>
        </svg>
        {/* Cursor jis apartment par ho us ke kamre */}
        {hovered && (
          <div className={`pointer-events-none absolute bottom-3 hidden w-[290px] rounded-2xl bg-white p-4 text-ink shadow-2xl sm:block ${hovered.slot.x < W / 2 - 6 ? "right-3" : "left-3"}`}>
            <p className="flex items-baseline justify-between gap-3">
              <span className="font-display text-[20px] font-extrabold leading-tight">{hovered.id}</span>
              <span className={`text-[13px] font-bold ${hovered.status === "available" ? "text-emerald-700" : hovered.status === "reserved" ? "text-amber-700" : "text-neutral-500"}`}>{STATUS_LABEL[hovered.status]}</span>
            </p>
            <p className="text-[13.5px] text-neutral-600">
              {hovered.type.bedrooms} bed, {hovered.type.bathrooms} bath, {hovered.type.areaSqft.toLocaleString("en-US")} sq ft
            </p>
            <ul className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1 border-t border-neutral-200 pt-2.5 text-[13px]">
              {walkStops(hovered.type).map((r) => (
                <li key={r.id} className="truncate">
                  {r.label}
                </li>
              ))}
            </ul>
            {hovered.status !== "sold" && <p className="mt-2.5 text-[13.5px] font-semibold text-brand-700">Click to go inside</p>}
          </div>
        )}
      </div>

      <aside className="flex min-h-0 flex-col border-t border-white/10 bg-[#0f131b] lg:border-l lg:border-t-0">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 p-4">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-white/50">{tower.name}</p>
            <p className="font-display text-[22px] font-extrabold leading-tight">Floor {floor}</p>
            <p className="text-[12.5px] text-white/60">
              {available} of {units.length} apartments available
            </p>
          </div>
          {floorNav}
        </div>
        {project.towers.length > 1 && (
          <div className="grid grid-cols-2 gap-1 border-b border-white/10 p-3">
            {project.towers.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onTower(t.id)}
                className={`h-9 rounded-md text-[13px] font-semibold transition-colors ${t.id === tower.id ? "bg-white text-ink" : "bg-white/[0.06] text-white/75 hover:bg-white/10"}`}
              >
                {t.name}
              </button>
            ))}
          </div>
        )}
        <ul className="flex-1 overflow-y-auto p-2">
          {units.map((u) => {
            const st = STATUS_STYLE[u.status];
            const clickable = u.status !== "sold";
            return (
              <li key={u.id}>
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => onPickUnit(u.id)}
                  onMouseEnter={() => setHover(u.id)}
                  onMouseLeave={() => setHover(null)}
                  className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors ${hover === u.id && clickable ? "bg-white/[0.08]" : ""} ${clickable ? "hover:bg-white/[0.07]" : "cursor-not-allowed opacity-60"}`}
                >
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${st.dot}`} />
                  <span className="w-16 shrink-0 text-[14px] font-bold">{u.id}</span>
                  <span className="min-w-0 flex-1 truncate text-[13px] text-white/70">
                    {u.type.name} · {u.type.bedrooms} bed · {u.type.areaSqft.toLocaleString("en-US")} sq ft
                  </span>
                  <span className={`text-[12px] font-semibold ${st.text}`}>{STATUS_LABEL[u.status]}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-white/10 px-4 py-3 text-[12px] text-white/60">
          {(["available", "reserved", "sold"] as const).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${STATUS_STYLE[s].dot}`} />
              {STATUS_LABEL[s]}
            </span>
          ))}
        </div>
      </aside>
    </div>
  );
}