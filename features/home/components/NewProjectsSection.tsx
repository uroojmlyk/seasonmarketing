// FILE PATH: features/home/components/NewProjectsSection.tsx   (REPLACE)
// New projects (off plan / instalments). Data: lib/constants/data.ts -> projects.
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLocationDot } from "@fortawesome/free-solid-svg-icons";
import { projects } from "@/lib/constants/data";
import { BODY_GAP, FadeIn, Section, SectionHeader } from "./HomeUI";

export default function NewProjectsSection() {
  if (!projects.length) return null;
  return (
    <Section tone="charcoal">
      <SectionHeader
        dark
        eyebrow="New projects"
        title="Buy early, pay in instalments"
        text="Upcoming and under construction projects from developers across Pakistan."
        action={{ label: "All projects", href: "/properties?intent=project" }}
      />
      <div className={`${BODY_GAP} -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 md:pb-0 lg:gap-5 [&::-webkit-scrollbar]:hidden`}>
        {projects.map((p, i) => (
          <FadeIn key={p.slug} delay={i * 60} className="w-[80%] shrink-0 snap-start md:w-auto">
            <Link href={`/properties?intent=project&city=${p.location.toLowerCase()}`} className="group block h-full overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-white/10 transition-colors hover:ring-brand-500/60">
              <div className="relative aspect-[16/10] overflow-hidden bg-white/5">
                <Image src={p.image} alt={p.name} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
                <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink shadow-sm">{p.status}</span>
              </div>
              <div className="flex items-start justify-between gap-4 p-4 sm:p-5">
                <div className="min-w-0">
                  <h3 className="truncate text-base font-semibold text-white">{p.name}</h3>
                  <p className="mt-1 flex items-center gap-1.5 truncate text-[13px] text-white/75">
                    <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3 text-brand-500" />
                    {p.location} · {p.developer}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-white/65">From</p>
                  <p className="text-[15px] font-bold text-brand-400">{p.startingFrom.replace("PKR ", "")}</p>
                </div>
              </div>
            </Link>
          </FadeIn>
        ))}
      </div>
    </Section>
  );
}