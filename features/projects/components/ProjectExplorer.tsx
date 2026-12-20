// FILE PATH: features/projects/components/ProjectExplorer.tsx   (NEW)
//
// High-rise project explorer (reference video jaisa flow):
//   1. Location   asli Islamabad ki tasveer, project ka khulasa
//   2. Building   3D towers, floor par hover = patti roshan, click = us floor ka plan
//   3. Floor plan har apartment ka status (Available / Reserved / Sold)
//   4. Apartment  Type card (bedrooms, area, isi floor ke units) + 3D plan + kamron ki tasveerein
// URL me tower / floor / unit rehta hai (?tower=A&floor=7&unit=A-703), share karo to wahi khulta hai.
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faBuilding, faChevronDown, faChevronUp, faCube, faLayerGroup, faLocationDot, faMap } from "@fortawesome/free-solid-svg-icons";
import { floorUnits, residentialFloors, type ExplorerProject } from "@/lib/constants/projects";
import BuildingView from "./BuildingView";
import FloorPlanView from "./FloorPlanView";
import UnitView from "./UnitView";
import LocationView from "./LocationView";

export type Stage = "location" | "building" | "floor" | "unit";

const STAGES: { id: Stage; label: string; icon: typeof faMap }[] = [
  { id: "location", label: "Location", icon: faLocationDot },
  { id: "building", label: "Towers", icon: faBuilding },
  { id: "floor", label: "Floor plan", icon: faLayerGroup },
  { id: "unit", label: "Apartment", icon: faCube },
];

interface Sel {
  stage: Stage;
  tower: string;
  floor: number;
  unit: string | null;
}

function readUrl(p: ExplorerProject): Sel {
  const def: Sel = { stage: "location", tower: p.towers[0].id, floor: p.towers[0].firstResidentialFloor + 3, unit: null };
  if (typeof window === "undefined") return def;
  const q = new URLSearchParams(window.location.search);
  const tower = p.towers.find((t) => t.id === q.get("tower")) ?? p.towers[0];
  const f = Number(q.get("floor"));
  const floor = f >= tower.firstResidentialFloor && f <= tower.floors ? f : def.floor;
  const unit = q.get("unit");
  const okUnit = unit && floorUnits(p, tower, floor).some((u) => u.id === unit) ? unit : null;
  const v = q.get("view") as Stage | null;
  const stage: Stage = v && STAGES.some((s) => s.id === v) ? (v === "unit" && !okUnit ? "floor" : v) : def.stage;
  return { stage, tower: tower.id, floor, unit: okUnit };
}

export default function ProjectExplorer({ project }: { project: ExplorerProject }) {
  const [sel, setSel] = useState<Sel>({ stage: "location", tower: project.towers[0].id, floor: project.towers[0].firstResidentialFloor + 3, unit: null });
  const [ready, setReady] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  // URL se pehli halat (client par)
  useEffect(() => {
    setSel(readUrl(project));
    setReady(true);
  }, [project]);

  // Halat URL me (share / refresh)
  useEffect(() => {
    if (!ready) return;
    const q = new URLSearchParams();
    if (sel.stage !== "location") q.set("view", sel.stage);
    if (sel.stage === "floor" || sel.stage === "unit") {
      q.set("tower", sel.tower);
      q.set("floor", String(sel.floor));
    }
    if (sel.stage === "unit" && sel.unit) q.set("unit", sel.unit);
    const url = `${window.location.pathname}${q.toString() ? `?${q}` : ""}`;
    window.history.replaceState(window.history.state, "", url);
  }, [sel, ready]);

  // Stage badle aur wo screen ke upar se bahar ho (mobile) to wahan scroll
  useEffect(() => {
    if (!ready) return;
    const el = stageRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [sel.stage, ready]);

  const tower = project.towers.find((t) => t.id === sel.tower) ?? project.towers[0];
  const floors = useMemo(() => residentialFloors(tower), [tower]);

  const go = useCallback((patch: Partial<Sel>) => setSel((s) => ({ ...s, ...patch })), []);
  const pickFloor = useCallback((towerId: string, floor: number) => setSel((s) => ({ ...s, tower: towerId, floor, unit: null, stage: "floor" })), []);
  const pickUnit = useCallback((id: string) => setSel((s) => ({ ...s, unit: id, stage: "unit" })), []);
  const stepFloor = (dir: 1 | -1) => {
    const i = floors.indexOf(sel.floor) + dir;
    if (i >= 0 && i < floors.length) setSel((s) => ({ ...s, floor: floors[i], unit: null, stage: s.stage === "unit" ? "floor" : s.stage }));
  };

  const canFloor = true;
  const canUnit = !!sel.unit;

  return (
    <section className="relative bg-[#0b0e14] text-white">
      {/* Upar: naam + stages */}
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3 px-4 pb-3 pt-24 sm:px-6 sm:pt-28 lg:px-8">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-white/55">
            <span>{project.city}</span>
            {project.demo && <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-[10.5px] tracking-[0.1em] text-brand-300 ring-1 ring-brand-500/40">Demo project</span>}
          </p>
          <h1 className="mt-1 truncate font-display text-[1.6rem] font-extrabold leading-tight tracking-tight sm:text-[2rem]">{project.name}</h1>
        </div>
        <nav aria-label="Explore steps" className="flex w-full gap-1 overflow-x-auto rounded-xl bg-white/[0.06] p-1 ring-1 ring-white/10 sm:w-auto">
          {STAGES.map((s, i) => {
            const on = sel.stage === s.id;
            const disabled = (s.id === "floor" && !canFloor) || (s.id === "unit" && !canUnit);
            return (
              <button
                key={s.id}
                type="button"
                disabled={disabled}
                aria-current={on ? "step" : undefined}
                onClick={() => go({ stage: s.id })}
                className={`flex h-10 shrink-0 items-center gap-2 rounded-lg px-3.5 text-[13.5px] font-semibold transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-35 ${
                  on ? "bg-white text-ink" : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${on ? "bg-brand-500 text-white" : "bg-white/10"}`}>{i + 1}</span>
                <FontAwesomeIcon icon={s.icon} className="hidden h-3.5 w-3.5 sm:block" />
                {s.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Stage */}
      <div className="mx-auto max-w-[1500px] px-0 pb-6 sm:px-6 lg:px-8">
        <div ref={stageRef} className="relative scroll-mt-24 overflow-hidden bg-[#121620] ring-1 ring-white/10 sm:rounded-2xl">
          {sel.stage === "location" && <LocationView project={project} onExplore={() => go({ stage: "building" })} />}
          {sel.stage === "building" && <BuildingView project={project} towerId={sel.tower} onTower={(id) => go({ tower: id })} onPick={pickFloor} />}
          {sel.stage === "floor" && (
            <FloorPlanView
              project={project}
              tower={tower}
              floor={sel.floor}
              onPickUnit={pickUnit}
              onTower={(id) => {
                const t = project.towers.find((x) => x.id === id)!;
                go({ tower: id, floor: Math.min(sel.floor, t.floors), unit: null });
              }}
              floorNav={
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Floor below"
                    onClick={() => stepFloor(-1)}
                    disabled={sel.floor <= floors[0]}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 transition-colors hover:bg-white/20 disabled:opacity-30"
                  >
                    <FontAwesomeIcon icon={faChevronDown} className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Floor above"
                    onClick={() => stepFloor(1)}
                    disabled={sel.floor >= floors[floors.length - 1]}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 transition-colors hover:bg-white/20 disabled:opacity-30"
                  >
                    <FontAwesomeIcon icon={faChevronUp} className="h-3.5 w-3.5" />
                  </button>
                </div>
              }
            />
          )}
          {sel.stage === "unit" && sel.unit && (
            <UnitView project={project} tower={tower} floor={sel.floor} unitId={sel.unit} onUnit={(id) => go({ unit: id })} onBack={() => go({ stage: "floor" })} />
          )}
        </div>

        {/* Peeche jao (mobile par asaan) */}
        {sel.stage !== "location" && (
          <button
            type="button"
            onClick={() => go({ stage: sel.stage === "unit" ? "floor" : sel.stage === "floor" ? "building" : "location" })}
            className="mx-4 mt-3 inline-flex items-center gap-2 text-[13.5px] font-semibold text-white/70 transition-colors hover:text-white sm:mx-0"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" />
            {sel.stage === "unit" ? "Back to floor plan" : sel.stage === "floor" ? "Back to towers" : "Back to location"}
          </button>
        )}
      </div>
    </section>
  );
}