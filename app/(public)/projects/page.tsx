// FILE PATH: app/(public)/projects/page.tsx   (REPLACE)
// High-rise projects. Har project ek poori screen: bari tasveer, bara naam, 3D tour ka button, aur neeche uske kamre.
// Naya project lib/constants/projects me daalo to yahan khud aa jata hai. Kamron ki tasveerein ROOMS me (slug se).
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PROJECTS } from "@/lib/constants/projects";

export const metadata: Metadata = {
  title: "High-Rise Projects: Explore Towers, Floors and Apartments | Season Marketing",
  description: "Explore apartment projects in 3D: choose a tower, a floor and see which apartments are available.",
  alternates: { canonical: "/projects" },
};

const SH = "/images/projects/season-heights";
const COVER: Record<string, string> = { "season-heights-islamabad": "/images/hero/season-night.webp" };
const ROOMS: Record<string, { label: string; src: string }[]> = {
  "season-heights-islamabad": [
    { label: "Lobby", src: `${SH}/view-lobby.webp` },
    { label: "Living room", src: `${SH}/view-living.webp` },
    { label: "Bedroom", src: `${SH}/view-bedroom.webp` },
    { label: "Gym", src: `${SH}/view-gym.webp` },
    { label: "Rooftop", src: `${SH}/view-roof.webp` },
  ],
};

export default function ProjectsPage() {
  return (
    <div className="bg-ink text-white">
      <h1 className="sr-only">New projects: see your flat before it is built</h1>
      {PROJECTS.map((p, i) => (
        <article key={p.slug}>
          <div className="relative isolate flex min-h-[460px] flex-col justify-end overflow-hidden lg:min-h-[calc(78svh/var(--z))]">
            <Image src={COVER[p.slug] ?? p.coverImage} alt={p.name} fill priority={i === 0} sizes="100vw" className="hero-drift -z-20 object-cover object-[68%_50%]" />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(10,10,10,1)_0%,rgba(10,10,10,0.8)_38%,rgba(10,10,10,0)_72%)]" />
            <div className="mx-auto w-full max-w-7xl px-4 pb-8 pt-[100px] sm:px-6 lg:px-8 lg:pb-10">
              <h2 className="font-wide text-[2.25rem] leading-[1.04] sm:text-[3rem] lg:text-[4rem]">{p.name}</h2>
              <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <p className="max-w-xl text-[16px] leading-relaxed text-white/95 lg:text-[18px]">
                  {p.tagline}, {p.location}. Pick a tower and a floor, then walk inside the flat in 3D.
                  {p.demo && " This is a demo project: names, prices and flats are samples."}
                </p>
                <Link href={`/projects/${p.slug}`} className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-brand-500 px-6 text-[16px] font-bold text-white transition-colors hover:bg-white hover:text-ink">
                  Open the 3D tour
                </Link>
              </div>
            </div>
          </div>
          {ROOMS[p.slug] && (
            <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8 lg:pb-16">
              <ul className="-mx-4 flex snap-x gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:h-[380px] lg:gap-2 lg:overflow-visible lg:px-0">
                {ROOMS[p.slug].map((r) => (
                  <li key={r.label} className="h-[250px] w-[180px] shrink-0 snap-center transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.3,1)] lg:h-full lg:w-auto lg:flex-1 lg:shrink lg:hover:flex-[2]">
                    <Link href={`/projects/${p.slug}`} prefetch={false} className="relative block h-full overflow-hidden rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-brand-500">
                      <Image src={r.src} alt={`${r.label} in ${p.name}, 3D picture`} fill sizes="(min-width:1024px) 34vw, 230px" className="object-cover" />
                      <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,rgba(8,9,13,0.85),rgba(8,9,13,0))] px-5 pb-5 pt-16 text-[18px] font-bold leading-tight lg:text-[20px]">{r.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>
      ))}
      <section className="bg-brand-500">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-9 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8 lg:py-12">
          <h2 className="font-wide text-[1.5rem] leading-[1.15] sm:text-[1.875rem] lg:text-[2.25rem]">Building a tower? Show it here in 3D.</h2>
          <Link href="/advertise" className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl px-6 text-[16px] ring-1 ring-inset ring-white/70 font-bold transition-colors hover:bg-white hover:text-ink">
            Add your project
          </Link>
        </div>
      </section>
    </div>
  );
}