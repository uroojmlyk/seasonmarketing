// FILE PATH: features/home/components/Explore3DSection.tsx   (REPLACE)
// Home par 3D project explorer ka taaruf: "tower, floor aur apartment ghar baithe chuno".
// Daayen chhoti loop video (sirf jab section screen ke qareeb aaye tab load hoti hai, ~0.3 MB).
// 4 qadam asal explorer ke stages hain (Location, Tower, Floor, Apartment), is liye number diye hain.
"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCube } from "@fortawesome/free-solid-svg-icons";
import { EXPLORE_REEL } from "@/lib/constants/hero-media";
import { PROJECTS } from "@/lib/constants/projects";
import { Section, TITLE } from "./HomeUI";

const STEPS = [
  { title: "Location", text: "See where the project sits and what is nearby." },
  { title: "Tower", text: "Turn the building around and pick a tower." },
  { title: "Floor", text: "Tap a floor to see every apartment on it, with sold and available units." },
  { title: "Apartment", text: "Open the floor plan and walk through the rooms in 3D." },
];

export default function Explore3DSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const project = PROJECTS[0];
  const href = project ? `/projects/${project.slug}` : "/projects";

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let loaded = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!loaded) {
            loaded = true;
            v.src = EXPLORE_REEL.video;
          }
          v.play().catch(() => {});
        } else if (loaded) v.pause();
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <Section tone="dusk">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        <div>
          <h2 className={`rv rv-title ${TITLE}`}>Choose your apartment before you visit</h2>
          <p className="rv rv-up mt-2.5 max-w-lg text-base leading-relaxed text-white/85 sm:text-[17px]">
            For high-rise projects, you can explore the building floor by floor and see which apartments are still available.
          </p>

          <ol className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rv rv-up relative border-t border-white/20 pt-3" style={{ "--i": i + 1 } as CSSProperties}>
                {/* Orange line bari bari har qadam par: 1, 2, 3, 4 */}
                <span aria-hidden="true" className="step-run absolute -top-px left-0 h-0.5 w-full origin-left bg-brand-400" style={{ animationDelay: `${i * 1.6}s` }} />
                <span className="font-wide text-sm font-semibold text-brand-400">{i + 1}</span>
                <p className="mt-1 text-[17px] font-semibold">{s.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-white/80">{s.text}</p>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href={href} className="inline-flex h-12 items-center gap-2.5 rounded-full bg-brand-500 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-brand-600">
              <FontAwesomeIcon icon={faCube} className="h-4 w-4" />
              {project ? `Explore ${project.name}` : "Explore in 3D"}
            </Link>
            <Link href="/projects" className="text-[15px] font-semibold text-white underline decoration-white/30 underline-offset-[6px] hover:decoration-brand-400">
              All high-rise projects
            </Link>
          </div>
        </div>

        <Link href={href} className="rv rv-unveil group relative block aspect-[16/11] overflow-hidden rounded-[24px] bg-pine ring-1 ring-white/10" aria-label={project ? `Explore ${project.name} in 3D` : "Explore in 3D"}>
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="none"
            poster={EXPLORE_REEL.poster}
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-night/85 via-night/10 to-transparent" />
          {project && (
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-7">
              <div className="min-w-0">
                <p className="font-wide text-xl font-semibold sm:text-2xl">{project.name}</p>
                <p className="mt-1 truncate text-sm text-white/70">
                  {project.towers.length} towers, {project.towers.reduce((n, t) => n + t.floors, 0)} floors in total
                </p>
              </div>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-night transition-colors group-hover:bg-brand-500 group-hover:text-white">
                <FontAwesomeIcon icon={faCube} className="h-4 w-4" />
              </span>
            </div>
          )}
        </Link>
      </div>
    </Section>
  );
}