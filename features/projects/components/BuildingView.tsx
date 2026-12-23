// FILE PATH: features/projects/components/BuildingView.tsx   (REPLACE)
// Explorer: 3D towers. Floor par hover = patti + tooltip (kitne apartment available), click = floor plan.
// Side list se bhi floor chun sakte ho (mobile par yahi asaan).
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowsRotate, faHandPointer } from "@fortawesome/free-solid-svg-icons";
import { floorUnits, residentialFloors, type ExplorerProject } from "@/lib/constants/projects";
import type { BuildingSceneApi, FloorHit } from "../three/buildingScene";

export default function BuildingView({
  project,
  towerId,
  onTower,
  onPick,
}: {
  project: ExplorerProject;
  towerId: string;
  onTower: (id: string) => void;
  onPick: (tower: string, floor: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<BuildingSceneApi | null>(null);
  const pickRef = useRef(onPick);
  useEffect(() => {
    pickRef.current = onPick;
  }, [onPick]);
  const [hover, setHover] = useState<FloorHit | null>(null);
  const [listHover, setListHover] = useState<number | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  const tower = project.towers.find((t) => t.id === towerId) ?? project.towers[0];

  // Har floor par kitne available
  const stats = useMemo(() => {
    const m = new Map<string, { available: number; total: number }>();
    for (const t of project.towers)
      for (const f of residentialFloors(t)) {
        const u = floorUnits(project, t, f);
        m.set(`${t.id}-${f}`, { available: u.filter((x) => x.status === "available").length, total: u.length });
      }
    return m;
  }, [project]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;
    const lite = window.matchMedia("(max-width: 767px)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    import("../three/buildingScene")
      .then(({ createBuildingScene }) => {
        if (disposed) return;
        apiRef.current = createBuildingScene({
          canvas,
          project,
          lite,
          intro: !reduce,
          onHover: setHover,
          onPick: (t, f) => pickRef.current(t, f),
        });
        setState("ready");
      })
      .catch((e) => {
        console.error("[project-3d]", e);
        setState("error");
      });
    // Screen se bahar ho to animation band
    const io = new IntersectionObserver(([e]) => apiRef.current?.setActive(e.isIntersecting), { threshold: 0.05 });
    if (wrapRef.current) io.observe(wrapRef.current);
    const vis = () => apiRef.current?.setActive(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);
    return () => {
      disposed = true;
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      apiRef.current?.dispose();
      apiRef.current = null;
    };
  }, [project]);

  useEffect(() => {
    apiRef.current?.highlight(listHover != null ? tower.id : null, listHover);
  }, [listHover, tower.id]);

  const floors = useMemo(() => residentialFloors(tower).slice().reverse(), [tower]);
  const hs = hover ? stats.get(`${hover.tower}-${hover.floor}`) : null;
  const hoverTower = hover ? project.towers.find((t) => t.id === hover.tower) : null;

  return (
    <div ref={wrapRef} className="grid lg:h-[clamp(540px,calc(100vh-215px),880px)] lg:grid-cols-[1fr_320px]">
      {/* 3D */}
      <div className="relative h-[62vh] min-h-[420px] lg:h-full">
        <canvas ref={canvasRef} className="block h-full w-full touch-pan-y" aria-label={`3D view of ${project.name}. Click a floor to open its plan.`} />
        {state === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#121620]">
            <p className="text-[14px] font-semibold text-white/70">Loading the towers…</p>
          </div>
        )}
        {state === "error" && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#121620] p-6 text-center">
            <p className="max-w-sm text-[14px] text-white/75">3D view could not start on this device. Use the floor list to continue.</p>
          </div>
        )}

        {/* Tooltip (video jaisa chhota card) */}
        {hover && hs && hoverTower && (
          <div
            className={`pointer-events-none absolute z-10 -translate-y-[120%] rounded-xl bg-white px-3.5 py-2.5 text-ink shadow-xl shadow-black/30 ${hover.x > hover.w * 0.7 ? "-translate-x-[110%]" : "translate-x-4"}`}
            style={{ left: hover.x, top: hover.y }}
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-500">{hoverTower.name}</p>
            <p className="flex items-baseline gap-2">
              <span className="font-display text-[22px] font-extrabold leading-none">{hover.floor}</span>
              <span className="text-[12.5px] font-semibold text-neutral-600">floor</span>
            </p>
            <p className="mt-1 text-[12.5px] font-semibold">
              <span className={hs.available ? "text-emerald-700" : "text-neutral-500"}>{hs.available}</span>
              <span className="text-neutral-500"> of {hs.total} available</span>
            </p>
          </div>
        )}

        <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-2 text-[12px] font-semibold text-white/80">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 backdrop-blur">
            <FontAwesomeIcon icon={faArrowsRotate} className="h-3 w-3" /> Drag to turn
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 backdrop-blur">
            <FontAwesomeIcon icon={faHandPointer} className="h-3 w-3" /> Click a floor
          </span>
        </div>
      </div>

      {/* Floor list */}
      <aside className="flex min-h-0 flex-col border-t border-white/10 bg-[#0f131b] lg:border-l lg:border-t-0">
        <div className="border-b border-white/10 p-4">
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-white/50">Choose a floor</p>
          {project.towers.length > 1 && (
            <div className="mt-2.5 grid grid-cols-2 gap-1 rounded-lg bg-white/[0.06] p-1" role="tablist">
              {project.towers.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={t.id === tower.id}
                  onClick={() => {
                    onTower(t.id);
                    apiRef.current?.focusTower(t.id);
                  }}
                  className={`h-9 rounded-md text-[13.5px] font-semibold transition-colors ${t.id === tower.id ? "bg-white text-ink" : "text-white/75 hover:bg-white/10"}`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          )}
        </div>
        <ul className="max-h-[360px] flex-1 overflow-y-auto p-2 lg:max-h-none" onMouseLeave={() => setListHover(null)}>
          {floors.map((f) => {
            const s = stats.get(`${tower.id}-${f}`)!;
            const pct = s.available / s.total;
            return (
              <li key={f}>
                <button
                  type="button"
                  onMouseEnter={() => setListHover(f)}
                  onFocus={() => setListHover(f)}
                  onBlur={() => setListHover(null)}
                  onClick={() => onPick(tower.id, f)}
                  className="group flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-white/[0.07] focus-visible:bg-white/[0.07]"
                >
                  <span className="w-14 shrink-0 text-[13.5px] font-bold">Floor {f}</span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <span className="block h-full rounded-full bg-emerald-400" style={{ width: `${pct * 100}%` }} />
                  </span>
                  <span className={`w-[74px] shrink-0 text-right text-[12.5px] font-semibold ${s.available ? "text-white/80" : "text-white/40"}`}>
                    {s.available ? `${s.available} available` : "Sold out"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}