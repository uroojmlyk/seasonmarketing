// FILE PATH: app/(public)/projects/page.tsx   (NEW)
// High-rise projects ki list (har project ka apna 3D explorer).
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCube } from "@fortawesome/free-solid-svg-icons";
import { PROJECTS } from "@/lib/constants/projects";

export const metadata: Metadata = {
  title: "High-Rise Projects: Explore Towers, Floors and Apartments | Season Marketing",
  description: "Explore apartment projects in 3D: choose a tower, a floor and see which apartments are available.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <div className="min-h-screen bg-neutral-100">
      <header className="border-b border-neutral-300 bg-white">
        <div className="mx-auto max-w-6xl px-4 pb-6 pt-24 sm:px-6 sm:pt-32 lg:px-8">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">High-Rise Projects</h1>
          <p className="mt-1 max-w-3xl text-[15px] font-medium text-neutral-700">Pick a project, then explore its towers floor by floor and see which apartments are available.</p>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8">
        {PROJECTS.map((p, i) => (
          <Link key={p.slug} href={`/projects/${p.slug}`} className="group overflow-hidden rounded-2xl bg-white ring-1 ring-neutral-200 transition hover:-translate-y-0.5 hover:shadow-xl">
            <div className="relative aspect-[4/3] overflow-hidden bg-neutral-200">
              <Image src={p.coverImage} alt={p.name} fill priority={i === 0} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 text-[12px] font-semibold text-white backdrop-blur">
                <FontAwesomeIcon icon={faCube} className="h-3 w-3" /> 3D explorer
              </span>
              {p.demo && <span className="absolute right-3 top-3 rounded-full bg-amber-400 px-2.5 py-1 text-[11.5px] font-bold text-ink">Demo</span>}
            </div>
            <div className="p-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-neutral-500">{p.location}</p>
              <h2 className="mt-0.5 font-display text-[20px] font-extrabold text-ink">{p.name}</h2>
              <p className="mt-1 text-[14px] text-neutral-600">{p.tagline}</p>
              <p className="mt-4 inline-flex items-center gap-2 text-[14px] font-bold text-brand-700">
                Explore <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3 transition-transform group-hover:translate-x-1" />
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}