// FILE PATH: features/projects/components/ProjectDetails.tsx   (REPLACE)
// Explorer ke neeche: unit types ka khulasa, facilities, website ki isi shehar ki societies aur WhatsApp.
import Link from "next/link";
import type { ExplorerProject } from "@/lib/constants/projects";
import { getSocietyMeta } from "@/lib/constants/societies/registry";
import { SocietyCard } from "@/features/societies/components/SocietyCard";
import { whatsappLink } from "@/lib/constants/season";

export default function ProjectDetails({ project }: { project: ExplorerProject }) {
  const societies = project.nearbySocieties.map((s) => getSocietyMeta(s)).filter((s): s is NonNullable<typeof s> => !!s);
  const H = "font-wide text-[2.25rem] leading-[1.02] text-ink lg:text-[4rem]";
  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-28">
        {project.demo && (
          <p className="mb-14 max-w-4xl text-[17px] leading-relaxed text-neutral-800 lg:mb-24 lg:text-[20px]">
            <strong className="font-bold text-brand-700">This is a demo.</strong> Tower design, units, statuses and interiors are examples to show how projects will look on Season Marketing. Official renders, floor plans and prices will replace it.
          </p>
        )}

        <h2 className={H}>Apartment types</h2>
        <ul className="mt-8 border-t-2 border-ink lg:mt-12">
          {project.unitTypes.map((t) => (
            <li key={t.id} className="grid gap-x-10 gap-y-2 border-b border-neutral-300 py-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.6fr)_auto] lg:items-baseline lg:py-10">
              <p className="font-wide text-[1.875rem] leading-none text-ink lg:text-[3rem]">
                {t.bedrooms} {t.bedrooms === 1 ? "bedroom" : "bedrooms"}
              </p>
              <p className="text-[17px] text-neutral-800 lg:text-[20px]">
                {t.name}. {t.bathrooms} {t.bathrooms === 1 ? "bathroom" : "bathrooms"}, {t.areaSqft.toLocaleString("en-US")} sq ft
              </p>
              <p className="text-[17px] font-bold text-ink">{t.priceNote}</p>
            </li>
          ))}
        </ul>

        <h2 className={`${H} mt-20 lg:mt-32`}>Facilities</h2>
        <ul className="mt-8 grid gap-x-14 border-t-2 border-ink sm:grid-cols-2 lg:mt-12">
          {project.amenities.map((a) => (
            <li key={a} className="border-b border-neutral-300 py-5 text-[19px] font-bold text-ink lg:text-[22px]">
              {a}
            </li>
          ))}
        </ul>

        {societies.length > 0 && (
          <div className="mt-20 lg:mt-32">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className={H}>Housing societies in {project.city}</h2>
              <Link href={`/societies?city=${project.city.toLowerCase()}`} className="pb-1.5 text-[17px] font-bold text-ink underline decoration-brand-500 decoration-2 underline-offset-[7px] hover:text-brand-700">
                See all societies
              </Link>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
              {societies.map((s) => (
                <SocietyCard key={s.slug} society={s} />
              ))}
            </div>
          </div>
        )}
      </div>

      <section className="bg-ink text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:py-28">
          <div>
            <h2 className="max-w-3xl font-wide text-[2.25rem] leading-[1.02] lg:text-[4rem]">Want the price list and payment plan?</h2>
            <p className="mt-3 text-[18px] text-white/90">Our team replies on WhatsApp.</p>
          </div>
          <a
            href={whatsappLink(`Hi Season Marketing, please share details for ${project.name}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-14 shrink-0 items-center justify-center rounded-xl bg-brand-500 px-8 text-[17px] font-bold text-white transition-colors hover:bg-white hover:text-ink"
          >
            Ask on WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}