// FILE PATH: features/projects/components/LocationView.tsx   (NEW)
// Explorer ka pehla qadam: asli Islamabad ki tasveer (aahista zoom), project ka khulasa aur "Explore the towers".
"use client";

import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCar, faLocationDot } from "@fortawesome/free-solid-svg-icons";
import type { ExplorerProject } from "@/lib/constants/projects";

export default function LocationView({ project, onExplore }: { project: ExplorerProject; onExplore: () => void }) {
  return (
    <div className="relative min-h-[640px] lg:h-[min(76vh,820px)]">
      <style>{`@keyframes smKenburns{from{transform:scale(1.02)}to{transform:scale(1.14) translate(-1.5%,-1%)}}.sm-kenburns{animation:smKenburns 26s ease-out forwards}@media (prefers-reduced-motion:reduce){.sm-kenburns{animation:none}}`}</style>
      <div className="absolute inset-0 overflow-hidden">
        <Image
          src={project.locationImage}
          alt={`${project.city} skyline and the Margalla Hills`}
          fill
          priority
          sizes="100vw"
          className="sm-kenburns object-cover object-[50%_40%]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0e14]/85 via-[#0b0e14]/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0b0e14]/80 to-transparent" />
      </div>

      <div className="relative flex h-full min-h-[640px] flex-col justify-end gap-6 p-5 sm:p-8 lg:justify-center lg:p-12">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-[12.5px] font-semibold text-white/85 ring-1 ring-white/15 backdrop-blur">
            <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3 text-brand-400" />
            {project.location}
          </p>
          <h2 className="mt-4 font-display text-[2rem] font-extrabold leading-[1.05] tracking-tight sm:text-[2.8rem]">{project.tagline}</h2>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/80">{project.summary}</p>

          <dl className="mt-6 grid max-w-lg grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/10 ring-1 ring-white/10 sm:grid-cols-4">
            {project.highlights.map((h) => (
              <div key={h.label} className="bg-[#0b0e14]/70 px-3.5 py-3 backdrop-blur">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.1em] text-white/55">{h.label}</dt>
                <dd className="mt-0.5 text-[14.5px] font-bold">{h.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-brand-500 px-6 text-[15px] font-bold text-white shadow-lg shadow-brand-500/25 transition-colors duration-300 hover:bg-brand-600"
            >
              Explore the towers
              <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
            </button>
            <span className="text-[13px] text-white/60">Pick a floor, then an apartment</span>
          </div>
        </div>

        <ul className="flex flex-wrap gap-2 lg:absolute lg:bottom-8 lg:right-8 lg:max-w-sm lg:justify-end">
          {project.driveTimes.map((d) => (
            <li key={d.label} className="inline-flex items-center gap-2 rounded-lg bg-black/45 px-3 py-2 text-[13px] ring-1 ring-white/10 backdrop-blur">
              <FontAwesomeIcon icon={faCar} className="h-3 w-3 text-brand-400" />
              <span className="font-bold">{d.time}</span>
              <span className="text-white/70">{d.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}