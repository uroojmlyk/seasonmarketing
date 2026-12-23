// FILE PATH: features/projects/components/UnitView.tsx   (REPLACE)
// Explorer: ek apartment. Baen taraf video jaisa card (Type, price, isi floor ke units, bedrooms, area),
// dayen taraf "Go inside" (har kamra 360 me, tarteeb se) ya "3D plan" (poora apartment upar se ghumao).
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faBath, faBed, faCube, faDoorOpen, faRulerCombined } from "@fortawesome/free-solid-svg-icons";
import { STATUS_LABEL, floorUnits, type ExplorerProject, type Tower } from "@/lib/constants/projects";
import { whatsappLink } from "@/lib/constants/season";
import { WhatsAppIcon } from "@/features/auth/components/AuthUI";
import type { UnitSceneApi } from "../three/unitScene";
import { walkStops } from "../plan";
import RoomWalk from "./RoomWalk";

function Unit3D({ type }: { type: import("@/lib/constants/projects").UnitType }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const api = useRef<UnitSceneApi | null>(null);
  const typeRef = useRef(type);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    typeRef.current = type;
    api.current?.setUnit(type);
  }, [type]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let gone = false;
    const lite = window.matchMedia("(max-width: 767px)").matches;
    import("../three/unitScene")
      .then(({ createUnitScene }) => {
        if (gone) return;
        api.current = createUnitScene(canvas, typeRef.current, lite);
        setState("ready");
      })
      .catch((e) => {
        console.error("[unit-3d]", e);
        setState("error");
      });
    const vis = () => api.current?.setActive(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);
    return () => {
      gone = true;
      document.removeEventListener("visibilitychange", vis);
      api.current?.dispose();
      api.current = null;
    };
  }, []);

  return (
    <div className="relative h-full min-h-[380px]">
      <canvas ref={ref} className="block h-full w-full touch-pan-y" aria-label={`3D plan of ${type.name}`} />
      {state !== "ready" && (
        <p className="absolute inset-0 flex items-center justify-center text-[14px] font-semibold text-white/65">
          {state === "loading" ? "Loading the 3D plan…" : "3D plan could not start on this device."}
        </p>
      )}
      <p className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/45 px-3 py-1.5 text-[12px] font-semibold text-white/80 backdrop-blur">Drag to turn · Scroll to zoom</p>
    </div>
  );
}

export default function UnitView({
  project,
  tower,
  floor,
  unitId,
  onUnit,
  onBack,
}: {
  project: ExplorerProject;
  tower: Tower;
  floor: number;
  unitId: string;
  onUnit: (id: string) => void;
  onBack: () => void;
}) {
  const units = useMemo(() => floorUnits(project, tower, floor), [project, tower, floor]);
  const unit = units.find((u) => u.id === unitId) ?? units[0];
  const t = unit.type;
  const [tab, setTab] = useState<"3d" | "rooms">(t.walk ? "rooms" : "3d");
  const stops = useMemo(() => walkStops(t), [t]);
  const [room, setRoom] = useState({ type: t.id, i: 0 });
  // Doosri type ka apartment khule to sair phir pehle kamre se
  const at = room.type === t.id ? Math.min(room.i, stops.length - 1) : 0;
  const goRoom = (i: number) => {
    setRoom({ type: t.id, i });
    if (t.walk) setTab("rooms");
  };
  const msg = `Hi Season Marketing, I am interested in ${project.name}, ${tower.name}, floor ${floor}, apartment ${unit.id} (${t.name}, ${t.bedrooms} bed). Please share the price and payment plan.`;

  return (
    <div className="grid lg:h-[clamp(540px,calc(100vh-215px),880px)] lg:grid-cols-[360px_1fr]">
      {/* Card */}
      <aside className="order-2 flex min-h-0 flex-col border-t border-white/10 bg-[#f7f5f1] text-ink lg:order-1 lg:border-r lg:border-t-0">
        <div className="flex-1 overflow-y-auto p-5">
          <button type="button" onClick={onBack} className="inline-flex h-9 items-center gap-2 rounded-full border border-neutral-300 px-3.5 text-[13px] font-semibold transition-colors hover:border-ink">
            <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" />
            {tower.name}, floor {floor}
          </button>
          <p className="mt-5 text-[13.5px] font-semibold text-neutral-500">Apartment {unit.id}</p>
          <h2 className="font-display text-[2rem] font-extrabold leading-tight tracking-tight">{t.name}</h2>
          <p className="text-[15px] font-semibold text-neutral-700">{t.priceNote}</p>
          <span
            className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-bold ${
              unit.status === "available" ? "bg-emerald-100 text-emerald-800" : unit.status === "reserved" ? "bg-amber-100 text-amber-800" : "bg-neutral-200 text-neutral-600"
            }`}
          >
            {STATUS_LABEL[unit.status]}
          </span>

          <dl className="mt-5 grid grid-cols-3 gap-2">
            {[
              { icon: faBed, label: "Bedrooms", value: t.bedrooms },
              { icon: faBath, label: "Bathrooms", value: t.bathrooms },
              { icon: faRulerCombined, label: "Area", value: `${t.areaSqft.toLocaleString("en-US")} sq ft` },
            ].map((x) => (
              <div key={x.label} className="rounded-xl bg-white p-3 ring-1 ring-neutral-200">
                <FontAwesomeIcon icon={x.icon} className="h-3.5 w-3.5 text-brand-600" />
                <dt className="mt-1.5 text-[11.5px] font-semibold text-neutral-500">{x.label}</dt>
                <dd className="text-[15px] font-bold leading-tight">{x.value}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-5 text-[14px] font-bold">{t.walk ? "Walk through the rooms" : "Rooms"}</p>
          <ol className="mt-2 space-y-1">
            {stops.map((r, i) => {
              const on = tab === "rooms" && i === at;
              return (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => goRoom(i)}
                    aria-current={on ? "step" : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${on ? "bg-brand-500 text-white" : "hover:bg-white"}`}
                  >
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${on ? "bg-white text-brand-700" : "bg-neutral-200 text-neutral-700"}`}>{i + 1}</span>
                    <span className="min-w-0 flex-1 truncate text-[14.5px] font-semibold">{r.label}</span>
                    <span className={`text-[13px] tabular-nums ${on ? "text-white/90" : "text-neutral-500"}`}>
                      {Math.round(r.w * 3.281)} x {Math.round(r.d * 3.281)} ft
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <p className="mt-5 text-[12.5px] font-semibold text-neutral-600">Other apartments on this floor</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {units.map((u) => {
              const on = u.id === unit.id;
              const sold = u.status === "sold";
              return (
                <button
                  key={u.id}
                  type="button"
                  disabled={sold}
                  onClick={() => onUnit(u.id)}
                  title={`${u.type.name} · ${STATUS_LABEL[u.status]}`}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold transition-colors ${
                    on ? "bg-ink text-white" : sold ? "bg-neutral-200 text-neutral-400 line-through" : "bg-white text-ink ring-1 ring-neutral-300 hover:ring-ink"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${u.status === "available" ? "bg-emerald-500" : u.status === "reserved" ? "bg-amber-500" : "bg-neutral-400"}`} />
                  {u.id}
                </button>
              );
            })}
          </div>
        </div>
        <div className="border-t border-neutral-200 p-4">
          <a
            href={whatsappLink(msg)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl bg-ink text-[15px] font-bold text-white transition-colors duration-300 hover:bg-brand-600"
          >
            <WhatsAppIcon className="h-[18px] w-[18px]" />
            Ask on WhatsApp
          </a>
          {project.demo && <p className="mt-2 text-center text-[11.5px] text-neutral-500">Demo project. Units, rooms and status are examples.</p>}
        </div>
      </aside>

      {/* 3D / Rooms */}
      <div className="relative order-1 flex min-h-[420px] flex-col bg-[radial-gradient(ellipse_at_center,#1b2437,#0e121b)] lg:order-2">
        <div className="absolute left-3 top-3 z-30 flex gap-1 rounded-xl bg-black/45 p-1 ring-1 ring-white/10 backdrop-blur" role="tablist">
          {(
            [
              { id: "rooms", label: "Go inside", icon: faDoorOpen },
              { id: "3d", label: "3D plan", icon: faCube },
            ] as const
          )
            .filter((x) => x.id === "3d" || t.walk)
            .map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={tab === x.id}
              onClick={() => setTab(x.id)}
              className={`inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-[13px] font-semibold transition-colors ${tab === x.id ? "bg-white text-ink" : "text-white/80 hover:bg-white/10"}`}
            >
              <FontAwesomeIcon icon={x.icon} className="h-3.5 w-3.5" />
              {x.label}
            </button>
          ))}
        </div>
        <div className="h-[64vh] min-h-[440px] lg:h-full">{tab === "3d" || !t.walk ? <Unit3D type={t} /> : <RoomWalk type={t} stops={stops} index={at} onIndex={goRoom} />}</div>
      </div>
    </div>
  );
}