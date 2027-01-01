// FILE PATH: features/isb/Explorer.tsx   (REPLACE)
// Hero ka 3D: ek hi canvas hero me peeche chalta hai, aur button dabane par poori screen ban jata hai.
//   Hero (bina kuch dabaye): darwaze se andar, lobby, gym, phir har manzil, chhat, aur dobara
//   Season Heights: har manzil ki alag sair (andar 360, bahar us manzil ka manzar), beds aur khali flat ka filter, naqsha
//   Walk: sarak par paidal (zameen dabao, keyboard, ya screen ke button)
//   Islamabad: khud chalne wala safar; sectors, societies, mashhoor jagahen; list, search ya naqshe se chuno
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { STATUS_LABEL } from "@/lib/constants/projects";
import { getSocietyMeta } from "@/lib/constants/societies/registry";
import { planImage, spotsFor } from "@/features/projects/components/RoomWalk";
import { glassMove } from "@/components/ui/glass";
import CityMap from "./CityMap";
import { PLACES, type P2, type Place } from "./engine/map";
import { TOWERS, type TowerId } from "./engine/tower-data";
import type { Pad, Stage } from "./engine/stage";
import { floorsOf, project, stopsOf, typeOf, visitOf } from "./tour";
import type { PanoApi, PanoSpot } from "./PanoView";

const PanoView = dynamic(() => import("./PanoView"), { ssr: false });

export type Tab = "tower" | "walk" | "city";
type Inside = { floor: number; unit: string | null; room: number };

const ISB = PLACES.filter((p) => p.kind === "society");
const LHR = PLACES.filter((p) => p.kind === "lahore");
const SIGHTS = PLACES.filter((p) => p.kind === "landmark");
const TOUR = ["faisal-mosque", "daman-e-koh", "centaurus", "blue-area", "parliament", "rawal-lake", "park-view-city-islamabad", "bahria-enclave-ii-islamabad", "dha-homes-islamabad", "monument", "rawalpindi", "taj-residencia-islamabad", "faisal-town-phase-1-islamabad", "b-17-multi-gardens-islamabad", "faisal-hills-islamabad", "mumtaz-city-islamabad", "airport", "blue-world-city-islamabad", "kingdom-valley-islamabad", "lahore"].map((id) => PLACES.find((p) => p.id === id)!);
const STOP_MS = 7600;
const SECTORS = PLACES.filter((p) => p.kind === "sector");
const GROUPS = [
  { k: "soc", t: "Societies", rows: ISB },
  { k: "sec", t: "Sectors", rows: SECTORS },
  { k: "see", t: "Sights", rows: SIGHTS },
  { k: "lhr", t: "Lahore", rows: LHR },
] as const;
type Group = (typeof GROUPS)[number]["k"];
/** Hero ki khud chalne wali sair: har manzil par alag kamra, taake har manzil nayi lage */
const FILM_ROOMS = ["living-dining", "kitchen", "master-bedroom", "balcony", "bedroom-2", "master-bath"];
const FILM_MS = 4800, FILM_TOP = TOWERS.A.floors + 1, TYPE3 = project.unitTypes.find((t) => t.bedrooms === 3)!.id;
const filmRoom = (f: number) => Math.max(0, stopsOf(TYPE3).findIndex((s) => s.id === FILM_ROOMS[(f - 2) % FILM_ROOMS.length]));
const nextFilm = (f: number) => (f >= FILM_TOP ? -1 : f + 1);
const PAD: { k: Pad; t: string; c: string }[] = [
  { k: "f", t: "Forward", c: "col-start-2" },
  { k: "l", t: "Left", c: "col-start-1 row-start-2" },
  { k: "b", t: "Back", c: "col-start-2 row-start-2" },
  { k: "r", t: "Right", c: "col-start-3 row-start-2" },
];

const NONE: PanoSpot[] = [];
/** Mobile par naqsha shehar ke beech se khule */
const toCentre = (el: HTMLDivElement | null) => {
  if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) * 0.72;
};
const HELP: Record<Tab, [string, string][]> = {
  walk: [
    ["Press the ground", "You walk to that spot by yourself."],
    ["W A S D", "Or use the arrow keys. Hold Shift to go faster. On a phone, hold Forward."],
    ["Drag", "Turn your head and look around."],
    ["Map", "Press any place on the map and start walking there."],
  ],
  city: [
    ["List", "Choose a society, sector or sight. You fly there and see its address."],
    ["Map", "Or press any place on the map."],
    ["Drag", "Turn the city. Scroll or pinch to go closer."],
    ["Walk here", "Come down and walk on the street at that place."],
  ],
  tower: [
    ["Floors", "Choose any floor from the list to go there."],
    ["Walk forward", "Go to the next room in front of you. W or the up arrow does the same."],
    ["Drag", "Look around the room."],
    ["Floor plan", "Press a dot on the plan to jump to that room."],
  ],
};
const fits = (u: { type: { id: string }; status: string }, beds: number, free: boolean) => (!beds || typeOf(u.type.id).bedrooms === beds) && (!free || u.status === "available");

/** Naya 3D halka hai, is liye aam phone aur laptop par bhi chalta hai. Data saver ya bohat purana device ho to tasveer. */
function able() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  if (nav.connection?.saveData || /2g/.test(nav.connection?.effectiveType ?? "") || (nav.deviceMemory ?? 8) < 3) return false;
  const gl = document.createElement("canvas").getContext("webgl2");
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  return !!gl;
}

const btn = "glass-btn shrink-0 whitespace-nowrap rounded-full px-3.5 py-[7px] text-[13.5px] font-semibold text-white";
const primary = `${btn} !bg-brand-500 hover:!bg-brand-600`;
const plain = btn;

export default function Explorer({ open, tab, onTab, onClose, day, onDay }: { open: boolean; tab: Tab; onTab: (t: Tab) => void; onClose: () => void; day: boolean; onDay: (v: boolean) => void }) {
  const pano = useRef<PanoApi | null>(null);
  const [auto, setAuto] = useState(false);
  const [from, setFrom] = useState<Place | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const labels = useRef(new Map<string, HTMLElement>());
  const [ready, setReady] = useState(false);
  const [tower, setTower] = useState<TowerId>("A");
  const [floor, setFloor] = useState<number | null>(null);
  const [inside, setInside] = useState<Inside | null>(null);
  const [look, setLook] = useState<"hills" | "city" | null>(null);
  const [place, setPlace] = useState<Place | null>(null);
  const [touring, setTouring] = useState(false);
  const [list, setList] = useState<Group>("soc");
  const [query, setQuery] = useState("");
  const [beds, setBeds] = useState(0);
  const [free, setFree] = useState(false);
  const [map, setMap] = useState(false);
  const [help, setHelp] = useState(false);
  const [plan, setPlan] = useState(true);
  /** hero ki sair: -1 = bahar ka manzar, 0 lobby ... 23 chhat */
  const [film, setFilm] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const at = useRef(0);
  const floors = useMemo(() => floorsOf(tower), [tower]);
  const info = floors.find((f) => f.floor === floor) ?? null;

  // ---------- 3D: page tayyar hone ke baad peeche se aata hai (pehle tasveer nazar aati hai) ----------
  const doorRef = useRef<() => void>(() => {});
  const dayRef = useRef(day);
  const pickRef = useRef<(t: TowerId, f: number) => void>(() => {});
  useEffect(() => {
    if (!able()) return;
    let dead = false;
    const start = () =>
      import("./engine/stage")
        .then(({ createStage }) => (dead || !canvas.current ? null : createStage(canvas.current, { pick: (t, f) => pickRef.current(t, f), place: () => {}, touch: () => setTouring(false), door: () => doorRef.current() })))
        .then((s) => {
          if (!s) return;
          if (dead) return s.dispose();
          stage.current = s;
          s.day(dayRef.current, true);
          labels.current.forEach((el, id) => s.label(id, el));
          setReady(true);
        })
        .catch(() => {});
    const t = setTimeout(() => ("requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 1200 }) : start()), 250);
    return () => {
      dead = true;
      clearTimeout(t);
      stage.current?.dispose();
      stage.current = null;
    };
  }, []);

  useEffect(() => {
    dayRef.current = day;
    stage.current?.day(day);
  }, [day]);

  // ---------- Season Heights ----------
  const goInside = useCallback(
    (t: TowerId, f: number, unit?: string) => {
      const units = floorsOf(t).find((x) => x.floor === f)?.units ?? [];
      const best = units.find((u) => u.id === unit) ?? (beds || free ? units.find((u) => fits(u, beds, free)) : undefined) ?? units.find((u) => u.status === "available" && typeOf(u.type.id).bedrooms === 3) ?? units.find((u) => typeOf(u.type.id).bedrooms === 3) ?? units[0];
      setTower(t);
      setFloor(f);
      setLook(null);
      setInside({ floor: f, unit: best?.id ?? null, room: 0 });
      stage.current?.pause(true);
    },
    [beds, free],
  );
  const outside = useCallback(
    (t: TowerId, f: number | null) => {
      setInside(null);
      setLook(null);
      setTower(t);
      setFloor(f);
      stage.current?.pause(false);
      stage.current?.tower(t, f);
    },
    [],
  );
  /** list me manzil dabai: andar ho to andar hi agli manzil, warna bahar se dikhao */
  const pickFloor = (f: number) => {
    if (inside) goInside(tower, f);
    else if (look) seeView(f, look);
    else if (!stage.current) goInside(tower, f);
    else outside(tower, f);
  };
  const seeView = (f: number, side: "hills" | "city") => {
    setInside(null);
    setFloor(f);
    setLook(side);
    stage.current?.pause(false);
    stage.current?.look(tower, f, side);
  };
  useEffect(() => {
    pickRef.current = (t, f) => outside(t, f);
    // paidal chalte hue darwaze par pohanche: lobby
    doorRef.current = () => {
      doorIn.current = true;
      onTab("tower");
    };
  }, [outside, onTab]);

  // ---------- paidal ----------
  const startWalk = (p: Place | null) => {
    setFrom(p);
    stage.current?.walk(p);
  };

  // ---------- Islamabad ----------
  const goPlace = useCallback((p: Place, dur?: number) => {
    setPlace(p);
    stage.current?.place(p, dur);
  }, []);
  useEffect(() => {
    if (!touring || !open || tab !== "city") return;
    const step = () => {
      goPlace(TOUR[at.current % TOUR.length], 4.4);
      at.current++;
    };
    const first = setTimeout(step, at.current ? 0 : 3200);
    const t = setInterval(step, STOP_MS);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [touring, open, tab, goPlace]);

  // ---------- hero: bina kuch dabaye poori building ki sair ----------
  useEffect(() => {
    if (ready && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true);
  }, [ready]);
  const filmAt = useRef(-1);
  useEffect(() => {
    filmAt.current = film;
  }, [film]);
  useEffect(() => {
    if (open || !playing || !ready) return;
    const s = stage.current;
    let t = 0, t2 = 0;
    if (film < 0) {
      s?.pause(false);
      // pehle bahar se building, phir darwaze se andar
      t = window.setTimeout(() => {
        s?.enter(() => {});
        t2 = window.setTimeout(() => setFilm(0), 2500);
      }, 3600);
    } else {
      t2 = window.setTimeout(() => s?.pause(true), 900);
      const n = nextFilm(film);
      if (n >= 0) new Image().src = visitOf("A", n, TYPE3, n > 1 ? filmRoom(n) : 0, dayRef.current).src;
      t = window.setTimeout(() => {
        if (document.hidden || window.scrollY > window.innerHeight) return setFilm((f) => f);
        setFilm(n);
        if (n < 0) {
          s?.pause(false);
          s?.hero();
        }
      }, FILM_MS);
    }
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
  }, [film, playing, ready, open]);

  // ---------- khulna / band hona / tab ----------
  const was = useRef<string>("shut");
  const doorIn = useRef(false);
  const helped = useRef(false);
  const goTo = useRef<Place | null>(null);
  useEffect(() => {
    const now = open ? tab : "shut";
    if (was.current === now) return;
    const from = was.current;
    was.current = now;
    const s = stage.current;
    s?.pause(false);
    setInside(null);
    setLook(null);
    setPlace(null);
    setAuto(false);
    if (now === "walk") {
      setFloor(null);
      setTouring(false);
      setFrom(null);
      // 3D na chal saka ho to seedha andar ki sair
      if (!s) return onTab("tower");
      if (goTo.current) {
        setFrom(goTo.current);
        if (goTo.current.id === "pin") s.walkAt(goTo.current.at);
        else s.walk(goTo.current);
        goTo.current = null;
      } else s.walk(null);
      if (!helped.current) setHelp(true);
      helped.current = true;
      return;
    }
    setMap(false);
    setHelp(false);
    setQuery("");
    if (now === "shut") {
      setFilm(-1);
      setFloor(null);
      setTouring(false);
      s?.hero();
    } else if (now === "tower") {
      setTouring(false);
      setFloor(0);
      if (from === "shut" && filmAt.current >= 0) {
        // hero me jis manzil par the, wahin se
        goInside("A", filmAt.current);
      } else if (from === "walk" && doorIn.current) {
        doorIn.current = false;
        goInside("A", 0);
      } else if (s && from === "shut") {
        // slow device par bhi 3.4 second se zyada intezar nahi
        let went = false;
        const walk = () => {
          if (went || was.current !== "tower") return;
          went = true;
          goInside("A", 0);
        };
        s.enter(walk);
        setTimeout(walk, 3400);
      } else if (s) s.tower("A", null);
      else goInside("A", 0);
    } else {
      setFloor(null);
      at.current = 0;
      s?.city();
      setTouring(!!s && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
  }, [open, tab, goInside, onTab]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && (setMap(false), setHelp(false), !document.querySelector("[data-over]") && onClose());
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", esc);
    };
  }, [open, onClose]);

  // chuni hui manzil list me nazar aaye
  const listEl = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = listEl.current, el = ul?.querySelector<HTMLElement>("[aria-current=true]");
    if (!ul || !el) return;
    ul.scrollTo({ top: el.offsetTop - ul.clientHeight / 2 + 30, left: el.offsetLeft - ul.clientWidth / 2 + 30, behavior: "smooth" });
  }, [floor, open, tab, tower]);

  const unit = inside ? info?.units.find((u) => u.id === inside.unit) ?? null : null;
  const stops = unit ? stopsOf(unit.type.id) : [];
  const visit = inside ? visitOf(tower, inside.floor, unit?.type.id ?? project.unitTypes[0].id, inside.room, day) : null;
  const spots: PanoSpot[] = useMemo(() => {
    if (!inside) return [];
    const top = TOWERS[tower].floors + 1;
    if (inside.floor === 0) return [{ key: "lift", dir: [1, 0.02, -0.04], label: "Take the lift to Floor 2", go: () => goInside(tower, 2) }];
    if (inside.floor === 1) return [{ key: "up", dir: [0.9, 0, 0.5], label: "Go up to the flats", go: () => goInside(tower, 2) }];
    if (inside.floor === top) return [{ key: "down", dir: [0.2, -0.06, 1], label: `Go down to Floor ${top - 1}`, go: () => goInside(tower, top - 1) }];
    if (!unit) return [];
    const t = typeOf(unit.type.id), ss = stopsOf(t.id), s = ss[inside.room] ?? ss[0];
    return spotsFor(t, ss, inside.room)
      .filter((x) => x.to != null)
      .map((x) => ({ key: x.key, to: x.to!, dir: [x.x - s.x, x.h - 1.5, x.y - s.y] as [number, number, number], label: x.label, go: () => setInside((v) => v && { ...v, room: x.to! }) }));
  }, [inside, tower, unit, goInside]);

  // ---------- khud chalao: ek ke baad ek kamra ----------
  const room = inside?.room ?? 0;
  useEffect(() => {
    if (!auto || !inside || !stops.length) return;
    const t = setTimeout(() => {
      if (room >= stops.length - 1) return setAuto(false);
      const s = spots.find((x) => x.to === room + 1);
      if (!s || !pano.current?.walk(s.key)) setInside((v) => v && { ...v, room: room + 1 });
    }, 4800);
    return () => clearTimeout(t);
  }, [auto, inside, room, spots, stops.length]);
  const stopAuto = useCallback(() => setAuto(false), []);

  const soc = place && (place.kind === "society" || place.kind === "lahore") ? getSocietyMeta(place.id) : null;
  const q = query.trim().toLowerCase();
  const rows: readonly Place[] = q ? PLACES.filter((p) => `${p.name} ${p.address}`.toLowerCase().includes(q)) : GROUPS.find((g) => g.k === list)!.rows;
  const where = useCallback(() => stage.current?.where() ?? null, []);
  const choose = (p: Place) => {
    setMap(false);
    setTouring(false);
    if (tab === "walk") startWalk(p);
    else goPlace(p);
  };
  const dropAt = (at: P2) => {
    setMap(false);
    setTouring(false);
    if (tab === "walk") {
      setFrom({ id: "pin", kind: "landmark", name: "Your spot", address: "", at, h: 10 });
      stage.current?.walkAt(at);
    } else goPlace({ id: "pin", kind: "landmark", name: "Your spot on the map", address: "Drag to turn. Scroll to go closer.", at, h: 10, far: 260 });
  };
  const current = tab === "walk" ? from : place;
  const planImg = unit ? planImage(typeOf(unit.type.id)) : null;
  const filmVisit = !open && film >= 0 ? visitOf("A", film, TYPE3, film > 1 ? filmRoom(film) : 0, day) : null;
  const topFloor = TOWERS[tower].floors + 1;

  const goRoom = (i: number) => {
    setAuto(false);
    const s = spots.find((x) => x.to === i);
    if (!s || !pano.current?.walk(s.key)) setInside((v) => v && { ...v, room: i });
  };
  const changeTower = (t: TowerId) => (inside ? goInside(t, Math.min(floor ?? 0, TOWERS[t].floors + (floor === topFloor ? 1 : 0))) : outside(t, null));
  /** beds badle: isi manzil par waisa flat khol do */
  const changeBeds = (n: number) => {
    setBeds(n);
    const u = inside && n ? info?.units.find((x) => fits(x, n, free)) : undefined;
    if (u) goInside(tower, inside!.floor, u.id);
  };
  const walkHere = (p: Place) => {
    goTo.current = p;
    onTab("walk");
  };
  const title = tab === "walk" ? (from?.name ?? "Season Heights") : tab === "city" ? (place?.name ?? (day ? "Islamabad" : "Islamabad at night")) : (visit?.stop?.label ?? info?.title ?? `Tower ${tower}`);
  const line =
    tab === "walk"
      ? from
        ? "Press the ground to walk there. Drag to look around."
        : "Press the ground to walk there. Walk to the front door to go inside."
      : tab === "city"
        ? place
          ? `${place.address}${soc ? `. ${soc.startsFrom.label.replace(/ from$/i, "")}: from ${soc.startsFrom.value}. ${soc.nocLabel.split("\u00b7")[0].trim().replace(/^./, (c) => c.toUpperCase())}.` : ""}`
          : ready
            ? touring
              ? "The tour starts by itself. You can choose any place from the list or the map."
              : "Drag to turn, scroll to go closer. Choose any place from the list or the map."
            : "Choose a society to see its address, price and approval."
        : unit && visit?.stop
          ? `${info!.title}, flat ${unit.id}. ${unit.type.bedrooms} bed, ${unit.type.areaSqft.toLocaleString()} sq ft. ${visit.finish}. ${STATUS_LABEL[unit.status]}. Demo project, sample flats.`
          : look
            ? `The view from Tower ${tower}, ${look === "hills" ? "looking at the Margalla Hills" : "looking over the city"}. Drag to look around.`
            : info
              ? `${info.line}.`
              : "Choose a floor from the list, or press one on the building.";

  return (
    <div className={open ? "fixed inset-0 z-20 overflow-hidden bg-ink" : "absolute inset-0 overflow-hidden"}>
      <picture>
        <source media="(max-width: 767px)" srcSet={`/images/hero/season-${day ? "day" : "night"}-mobile.webp`} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/images/hero/season-${day ? "day" : "night"}.webp`} alt="Season Heights with the Margalla Hills behind it" fetchPriority="high" decoding="async" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      </picture>
      <canvas ref={canvas} aria-label="3D view of Islamabad" role="img" className={`absolute inset-0 -z-20 block h-full w-full outline-none transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`} />

      {/* jagahon ke naam aur pate */}
      <div aria-hidden={!open || tab !== "city"} className={`pointer-events-none absolute inset-0 overflow-hidden ${open && !inside ? "" : "hidden"}`}>
        {PLACES.map((p) => (
          <button
            key={p.id}
            type="button"
            tabIndex={-1}
            onClick={() => {
              setTouring(false);
              if (tab === "city") goPlace(p);
            }}
            ref={(el) => {
              if (el) labels.current.set(p.id, el);
              else labels.current.delete(p.id);
              stage.current?.label(p.id, el);
            }}
            style={{ visibility: "hidden" }}
            className="group pointer-events-auto absolute left-0 top-0 flex w-max max-w-[210px] flex-col items-center text-center text-white"
          >
            <span className="block rounded-lg bg-ink/75 px-2.5 py-1 leading-tight ring-1 ring-white/20 transition-colors group-hover:bg-brand-500 group-data-[on=1]:bg-brand-500">
              <span className="block text-[13px] font-bold">{p.name}</span>
              <span className="hidden text-[12px] font-medium text-white/90 group-data-[full=1]:mt-0.5 group-data-[full=1]:block">{p.address}</span>
            </span>
            <span className="block h-3 w-px bg-white/70" />
          </button>
        ))}
        <button
          type="button"
          tabIndex={-1}
          onClick={() => onTab("tower")}
          ref={(el) => {
            if (el) labels.current.set("season-heights", el);
            else labels.current.delete("season-heights");
            stage.current?.label("season-heights", el);
          }}
          style={{ visibility: "hidden" }}
          className="pointer-events-auto absolute left-0 top-0 rounded-[4px] bg-white px-2.5 py-1.5 text-[13.5px] font-bold text-ink hover:bg-brand-500 hover:text-white"
        >
          Season Heights
        </button>
      </div>

      {!open && filmVisit && <PanoView id={`film-${film}`} src={filmVisit.src} base={filmVisit.base} yaw={filmVisit.yaw} spots={NONE} api={pano} onTouch={stopAuto} label="Season Heights walk-through" cine hold={!playing} />}
      {open && visit && <PanoView id={`${tower}-${inside!.floor}-${unit?.type.id ?? ""}-${inside!.room}`} src={visit.src} base={visit.base} yaw={visit.yaw} spots={spots} api={pano} onTouch={stopAuto} label={info ? `${info.title}${visit.stop ? `, ${visit.stop.label}` : ""}` : "Room"} />}

      {/* Hero: abhi kaunsi manzil hai, roko / chalao, agli manzil */}
      {!open && ready && (
        <div onPointerMove={glassMove} className="glass absolute bottom-4 left-4 z-10 sm:left-6 flex items-center gap-1.5 rounded-full p-1.5 lg:bottom-[clamp(1.5rem,5svh,3rem)] lg:left-auto lg:right-24">
          {playing && (
            <span key={film} className={`glass-in max-w-[30vw] truncate lg:max-w-none pl-3 pr-1 text-[13.5px] font-semibold ${film < 0 ? "max-sm:hidden" : ""}`}>
              {film < 0 ? "Season Heights" : film === 0 ? "Lobby" : film === 1 ? "Gym" : film === FILM_TOP ? "Rooftop" : `Floor ${film}`}
              {filmVisit?.stop && <span className="hidden font-normal text-white/85 sm:inline">, {filmVisit.stop.label}</span>}
            </span>
          )}
          {playing && film >= 0 && film < FILM_TOP && (
            <button type="button" onClick={() => setFilm(nextFilm(film))} className={`${btn} hidden sm:block`}>
              Next floor
            </button>
          )}
          <button type="button" onClick={() => setPlaying((v) => !v)} className={btn}>
            {playing ? "Pause" : "Play the walk-through"}
          </button>
          <DayNight day={day} onDay={onDay} />
        </div>
      )}

      {open && (
        <div role="dialog" aria-modal="true" aria-label="3D visit" className="pointer-events-none absolute inset-0 text-white">
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/60 to-transparent" />

          {/* ---------- Upar: kahan jana hai ---------- */}
          <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2 sm:inset-x-3 sm:top-3">
            <div onPointerMove={glassMove} className="glass pointer-events-auto flex gap-1 rounded-full p-1">
              {(
                [
                  ["tower", "Season Heights"],
                  ...(ready ? ([["walk", "Walk"]] as const) : []),
                  ["city", "Islamabad"],
                ] as const
              ).map(([k, t]) => (
                <button key={k} type="button" aria-pressed={tab === k} onClick={() => onTab(k)} className="glass-btn whitespace-nowrap rounded-full px-3 py-[7px] text-[13px] font-semibold sm:px-4 sm:text-[14px]">
                  {t}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <div onPointerMove={glassMove} className="glass pointer-events-auto hidden gap-1 rounded-full p-1 sm:flex">
                <button type="button" aria-pressed={help} onClick={() => setHelp((v) => !v)} className="glass-btn rounded-full px-4 py-[7px] text-[14px] font-semibold">
                  How it works
                </button>
                <DayNight day={day} onDay={onDay} />
              </div>
              <button type="button" onClick={onClose} className="pointer-events-auto rounded-full bg-white px-4 py-[10px] text-[13.5px] font-bold text-ink transition-colors duration-300 hover:bg-brand-500 hover:text-white">
                Close
              </button>
            </div>
          </div>

          {/* ---------- Baayen: sheeshe ki patti (desktop) ---------- */}
          <aside onPointerMove={glassMove} className="glass pointer-events-auto absolute bottom-3 left-3 top-[66px] hidden w-[226px] flex-col overflow-hidden rounded-2xl lg:flex">
            {tab === "tower" ? (
              <>
                <div className="shrink-0 space-y-1.5 border-b border-white/15 p-2.5">
                  <div className="flex gap-1">
                    {(Object.keys(TOWERS) as TowerId[]).map((t) => (
                      <button key={t} type="button" aria-pressed={tower === t} onClick={() => changeTower(t)} className="glass-btn flex-1 rounded-full py-1.5 text-[13px] font-semibold">
                        Tower {t}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1" role="group" aria-label="Bedrooms">
                    {[0, 1, 2, 3].map((n) => (
                      <button key={n} type="button" aria-pressed={beds === n} onClick={() => changeBeds(n)} className="glass-btn flex-1 rounded-full py-1.5 text-[12.5px] font-semibold">
                        {n ? `${n} bed` : "All"}
                      </button>
                    ))}
                  </div>
                  <button type="button" aria-pressed={free} onClick={() => setFree((v) => !v)} className="glass-btn w-full rounded-full py-1.5 text-[12.5px] font-semibold">
                    Only available flats
                  </button>
                </div>
                <ul ref={listEl} data-list className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5 [scrollbar-color:rgba(255,255,255,0.35)_transparent] [scrollbar-width:thin]">
                  {floors.map((f) => {
                    const n = f.units.filter((u) => fits(u, beds, free)).length, none = f.units.length > 0 && !n;
                    return (
                      <li key={f.floor}>
                        <button type="button" aria-current={f.floor === floor} onClick={() => pickFloor(f.floor)} className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-left transition-colors duration-200 ${f.floor === floor ? "bg-brand-500" : "hover:bg-white/15"} ${none ? "opacity-45" : ""}`}>
                          <span className="w-6 text-[15px] font-bold">{f.short}</span>
                          <span className="flex-1 text-[13px] font-semibold">{f.units.length ? "Floor" : f.title}</span>
                          {f.units.length > 0 && <span className="text-[12px] text-white/90">{beds || free ? `${n} ${n === 1 ? "flat" : "flats"}` : `${f.units.filter((u) => u.status === "available").length} available`}</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <>
                <div className="shrink-0 space-y-2 border-b border-white/15 p-2.5">
                  <p className="px-1 text-[13.5px] font-semibold">{tab === "walk" ? "Where do you want to walk?" : "Where do you want to go?"}</p>
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type a name, like F-7" aria-label="Search a place" className="h-9 w-full rounded-full border border-white/25 bg-white/10 px-3.5 text-[13.5px] text-white outline-none transition-colors placeholder:text-white/75 focus:border-brand-500" />
                  {!q && (
                    <div className="grid grid-cols-2 gap-1">
                      {GROUPS.map((g) => (
                        <button key={g.k} type="button" aria-pressed={list === g.k} onClick={() => setList(g.k)} className="glass-btn rounded-full py-1.5 text-[12.5px] font-semibold">
                          {g.t} {g.rows.length}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <ul key={`${tab}-${q ? "find" : list}`} data-list className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5 [scrollbar-color:rgba(255,255,255,0.35)_transparent] [scrollbar-width:thin]">
                  {tab === "walk" && !q && (
                    <li>
                      <button type="button" aria-current={!from} onClick={(e) => (e.currentTarget.blur(), startWalk(null))} className={`block w-full rounded-lg px-2.5 py-2 text-left transition-colors duration-200 ${!from ? "bg-brand-500" : "hover:bg-white/15"}`}>
                        <span className="block text-[13.5px] font-semibold leading-tight">Season Heights</span>
                        <span className="mt-0.5 block text-[12px] leading-snug text-white/90">Walk to the door and go in</span>
                      </button>
                    </li>
                  )}
                  {rows.map((p) => (
                    <li key={p.id}>
                      <button type="button" aria-current={current?.id === p.id} onClick={(e) => (e.currentTarget.blur(), choose(p))} className={`block w-full rounded-lg px-2.5 py-2 text-left transition-colors duration-200 ${current?.id === p.id ? "bg-brand-500" : "hover:bg-white/15"}`}>
                        <span className="block text-[13.5px] font-semibold leading-tight">{p.name}</span>
                        <span className="mt-0.5 block text-[12px] leading-snug text-white/90">{p.address}</span>
                      </button>
                    </li>
                  ))}
                  {!rows.length && <li className="px-2.5 py-3 text-[13px] text-white/90">No place with this name. Try the map instead.</li>}
                </ul>
              </>
            )}
          </aside>

          {/* ---------- Neeche: naam, tafseel, aur kaam ke button ---------- */}
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 pb-2.5 lg:left-[250px] lg:right-[250px] lg:pb-3">
            <div className="px-3.5 [text-shadow:0_1px_10px_rgba(0,0,0,0.75)] lg:px-0">
              <h2 key={title} className="glass-in font-wide text-[1.25rem] leading-tight sm:text-[1.5rem]">
                {title}
              </h2>
              <p className="mt-0.5 max-w-[46rem] text-[13.5px] leading-snug text-white sm:text-[14.5px]">{line}</p>
            </div>

            {/* kamre */}
            {tab === "tower" && unit && (
              <div className="pointer-events-auto flex gap-1.5 overflow-x-auto px-3.5 [scrollbar-width:none] lg:flex-wrap lg:px-0">
                {stops.map((s, i) => (
                  <button key={s.id} type="button" aria-pressed={inside!.room === i} onClick={() => goRoom(i)} className={`glass ${btn} !py-[6px] !text-[13px] aria-pressed:!bg-brand-500 aria-pressed:![background-image:none]`}>
                    {s.label}
                  </button>
                ))}
              </div>
            )}

            <div className="pointer-events-auto flex gap-1.5 overflow-x-auto px-3.5 [scrollbar-width:none] lg:flex-wrap lg:px-0">
              {tab === "tower" ? (
                inside ? (
                  <>
                    {spots.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setAuto(false);
                          if (!pano.current?.walk() && spots[0]) pano.current?.walk(spots[0].key);
                        }}
                        className={primary}
                      >
                        Walk forward
                      </button>
                    )}
                    {stops.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!auto && inside.room === stops.length - 1) setInside({ ...inside, room: 0 });
                          setAuto((v) => !v);
                        }}
                        className={`glass ${plain}`}
                      >
                        {auto ? "Stop" : "Show whole flat"}
                      </button>
                    )}
                    {inside.floor < topFloor && (
                      <button type="button" onClick={() => goInside(tower, inside.floor + 1)} className={`glass ${plain}`}>
                        Floor up
                      </button>
                    )}
                    {inside.floor > 0 && (
                      <button type="button" onClick={() => goInside(tower, inside.floor - 1)} className={`glass ${plain}`}>
                        Floor down
                      </button>
                    )}
                    {info && info.units.length > 0 && (
                      <label className="contents">
                        <span className="sr-only">Flat on this floor</span>
                        <select value={inside.unit ?? ""} onChange={(e) => goInside(tower, inside.floor, e.target.value)} className={`glass ${btn} border-0 [&>option]:text-ink`}>
                          {info.units.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.id}, {u.type.bedrooms} bed, {STATUS_LABEL[u.status]}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    {ready && inside.floor > 1 && (
                      <button type="button" onClick={() => seeView(inside.floor, "hills")} className={`glass ${plain}`}>
                        View from here
                      </button>
                    )}
                    {ready && (
                      <button type="button" onClick={() => outside(tower, inside.floor)} className={`glass ${plain}`}>
                        Go outside
                      </button>
                    )}
                    {unit && (
                      <Link href={`/projects/${project.slug}?view=unit&tower=${tower}&floor=${inside.floor}&unit=${unit.id}`} className={`glass ${plain}`}>
                        Flat details
                      </Link>
                    )}
                  </>
                ) : look ? (
                  <>
                    <button type="button" onClick={() => goInside(tower, floor!)} className={primary}>
                      Back inside
                    </button>
                    <button type="button" onClick={() => seeView(floor!, look === "hills" ? "city" : "hills")} className={`glass ${plain}`}>
                      {look === "hills" ? "See the city side" : "See the hills side"}
                    </button>
                    <button type="button" onClick={() => outside(tower, floor)} className={`glass ${plain}`}>
                      Go outside
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => goInside(tower, floor ?? 0)} className={primary}>
                      {info ? `Walk inside ${info.title}` : "Walk in from the lobby"}
                    </button>
                    {info && info.floor > 1 && (
                      <button type="button" onClick={() => seeView(info.floor, "hills")} className={`glass ${plain}`}>
                        View from here
                      </button>
                    )}
                    {ready && (
                      <button type="button" onClick={() => onTab("walk")} className={`glass ${plain}`}>
                        Walk on the street
                      </button>
                    )}
                  </>
                )
              ) : (
                <>
                  {soc && (
                    <Link href={`/societies/${soc.slug}`} className={primary}>
                      Plots and prices
                    </Link>
                  )}
                  {ready && tab === "city" && (
                    <button type="button" onClick={() => setTouring((v) => !v)} className={soc ? `glass ${plain}` : primary}>
                      {touring ? "Stop the tour" : "Play the city tour"}
                    </button>
                  )}
                  {ready && tab === "city" && place && (
                    <button type="button" onClick={() => walkHere(place)} className={`glass ${plain}`}>
                      Walk here
                    </button>
                  )}
                  {ready && tab === "city" && place && (
                    <button
                      type="button"
                      onClick={() => {
                        setTouring(false);
                        setPlace(null);
                        stage.current?.city();
                      }}
                      className={`glass ${plain}`}
                    >
                      Whole city
                    </button>
                  )}
                  {ready && tab === "walk" && from && (
                    <button type="button" onClick={() => startWalk(null)} className={`glass ${plain}`}>
                      Back to Season Heights
                    </button>
                  )}
                  {ready && (
                    <button type="button" onClick={() => setMap(true)} className={`${tab === "walk" ? primary : `glass ${plain}`} lg:hidden`}>
                      Choose on map
                    </button>
                  )}
                </>
              )}
              <button type="button" onClick={() => setHelp(true)} className={`glass ${plain} sm:hidden`}>
                How it works
              </button>
              <button type="button" onClick={() => onDay(!day)} className={`glass ${plain} sm:hidden`}>
                {day ? "Night" : "Day"}
              </button>
            </div>

            {/* Mobile: manzilen ya jagahen, ungli se sarkao */}
            <div className="glass pointer-events-auto mx-2.5 flex items-center gap-1 overflow-hidden rounded-full p-1 lg:hidden">
              {tab === "tower" ? (
                <>
                  <button type="button" onClick={() => changeTower(tower === "A" ? "B" : "A")} className="glass-btn shrink-0 rounded-full px-3 py-2 text-[13px] font-semibold">
                    Tower {tower}
                  </button>
                  <ul data-list className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
                    {floors.map((f) => (
                      <li key={f.floor}>
                        <button type="button" aria-current={f.floor === floor} onClick={() => pickFloor(f.floor)} className="glass-btn h-9 min-w-9 whitespace-nowrap rounded-full px-2.5 text-[13.5px] font-bold">
                          {f.units.length ? f.short : f.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <>
                  <label className="contents">
                    <span className="sr-only">Kind of place</span>
                    <select value={list} onChange={(e) => setList(e.target.value as Group)} className="glass-btn h-9 shrink-0 rounded-full border-0 px-2.5 text-[13px] font-semibold text-white [&>option]:text-ink">
                      {GROUPS.map((g) => (
                        <option key={g.k} value={g.k}>
                          {g.t}
                        </option>
                      ))}
                    </select>
                  </label>
                  <ul data-list className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
                    {rows.map((p) => (
                      <li key={p.id}>
                        <button type="button" aria-current={current?.id === p.id} onClick={() => choose(p)} className="glass-btn h-9 whitespace-nowrap rounded-full px-3 text-[13px] font-semibold">
                          {p.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>

          {/* ---------- Daayen neeche: naqsha / chalne ke button ---------- */}
          {tab === "walk" && (
            <div className="pointer-events-auto absolute bottom-[222px] right-3 grid select-none grid-cols-3 gap-1 lg:bottom-[206px] lg:w-[222px]">
              {PAD.map((b) => (
                <button
                  key={b.k}
                  type="button"
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    stage.current?.pad(b.k, true);
                  }}
                  onPointerUp={() => stage.current?.pad(b.k, false)}
                  onPointerCancel={() => stage.current?.pad(b.k, false)}
                  onContextMenu={(e) => e.preventDefault()}
                  className={`${b.c} glass glass-btn h-10 min-w-[64px] touch-none rounded-xl text-[13px] font-semibold active:!bg-brand-500 active:![background-image:none]`}
                >
                  {b.t}
                </button>
              ))}
            </div>
          )}
          {tab !== "tower" && ready && (
            <button type="button" onClick={() => setMap(true)} onPointerMove={glassMove} className="glass pointer-events-auto absolute bottom-3 right-3 hidden w-[222px] overflow-hidden rounded-2xl text-left lg:block">
              <CityMap big={false} chosen={null} where={where} onPlace={choose} onSpot={dropAt} onSeason={() => onTab("tower")} />
              <span className="block border-t border-white/15 py-1.5 text-center text-[13px] font-semibold transition-colors duration-300 hover:bg-white/15">Open the map</span>
            </button>
          )}
          {tab === "tower" && unit && planImg && (
            <div className="glass pointer-events-auto absolute right-3 top-[64px] w-[132px] overflow-hidden rounded-2xl lg:bottom-3 lg:top-auto lg:w-[222px]">
              {plan && (
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={planImg.src} alt={`Floor plan, ${unit.type.bedrooms} bed flat`} className="block h-auto w-full" />
                  {stops.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`Go to ${s.label}`}
                      title={s.label}
                      onClick={() => goRoom(i)}
                      style={{ left: `${((s.x - planImg.x) / planImg.w) * 100}%`, top: `${((s.y - planImg.y) / planImg.h) * 100}%` }}
                      className="absolute grid h-7 w-7 -translate-x-1/2 -translate-y-1/2 place-items-center"
                    >
                      <span className={`block rounded-full ring-2 ring-white transition-all duration-300 ${inside!.room === i ? "h-4 w-4 bg-brand-500" : "h-2.5 w-2.5 bg-ink hover:bg-brand-500"}`} />
                    </button>
                  ))}
                </div>
              )}
              <button type="button" onClick={() => setPlan((v) => !v)} className="block w-full py-1.5 text-center text-[12.5px] font-semibold transition-colors duration-300 hover:bg-white/15 lg:text-[13px]">
                {plan ? "Hide the plan" : "Show the plan"}
              </button>
            </div>
          )}

          {/* ---------- Bara naqsha ---------- */}
          {map && (
            <div data-over className="pointer-events-auto absolute inset-0 grid place-items-center bg-black/35 p-3 pt-16" onClick={() => setMap(false)}>
              <div onClick={(e) => e.stopPropagation()} onPointerMove={glassMove} className="glass glass-in flex max-h-full w-full max-w-[1080px] flex-col overflow-hidden rounded-2xl !bg-[rgba(14,17,24,0.78)]">
                <div className="flex items-center justify-between gap-4 px-4 py-3">
                  <p className="text-[15px] font-semibold sm:text-[17px]">{tab === "walk" ? "Press any place to walk there" : "Press any place to fly there"}</p>
                  <button type="button" autoFocus onClick={() => setMap(false)} className={btn}>
                    Close map
                  </button>
                </div>
                <div ref={toCentre} className="min-h-0 overflow-auto overscroll-contain">
                  <div className="min-w-[760px]">
                    <CityMap big chosen={current?.id ?? null} where={where} onPlace={choose} onSpot={dropAt} onSeason={() => (setMap(false), tab === "walk" ? startWalk(null) : onTab("tower"))} />
                  </div>
                </div>
                <p className="px-4 py-2.5 text-[13px] text-white/90">The orange arrow is you. This is a 3D model, not a survey map: distances are shortened.</p>
              </div>
            </div>
          )}

          {/* ---------- Kaise chalana hai ---------- */}
          {help && (
            <div data-over className="pointer-events-auto absolute inset-0 grid place-items-center bg-black/35 p-4" onClick={() => setHelp(false)}>
              <div onClick={(e) => e.stopPropagation()} onPointerMove={glassMove} className="glass glass-in w-full max-w-[440px] rounded-2xl !bg-[rgba(14,17,24,0.72)] p-5 sm:p-6">
                <h3 className="font-wide text-[1.25rem] leading-tight">{tab === "walk" ? "How to walk" : tab === "city" ? "How to see the city" : "How to see the building"}</h3>
                <dl className="mt-4 space-y-3.5 text-[14.5px] leading-snug">
                  {HELP[tab].map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[112px_1fr] items-center gap-4">
                      <dt className="glass-btn rounded-lg px-2 py-2 text-center text-[13px] font-bold">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                <button type="button" autoFocus onClick={() => setHelp(false)} className={`${primary} mt-5 w-full !py-2.5 !text-[15px]`}>
                  {tab === "walk" ? "Start walking" : "OK, got it"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Din / raat: sirf do lafz, icon nahi */
export function DayNight({ day, onDay }: { day: boolean; onDay: (v: boolean) => void }) {
  return (
    <div role="group" aria-label="Day or night" className="pointer-events-auto flex shrink-0 rounded-full bg-white/10 text-white">
      {[true, false].map((v) => (
        <button key={String(v)} type="button" aria-pressed={day === v} onClick={() => onDay(v)} className={`rounded-full px-3 py-[7px] text-[13.5px] font-semibold transition-colors duration-300 ${day === v ? "bg-white text-ink" : "hover:bg-white/15"}`}>
          {v ? "Day" : "Night"}
        </button>
      ))}
    </div>
  );
}