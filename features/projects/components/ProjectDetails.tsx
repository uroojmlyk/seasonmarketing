// FILE PATH: features/projects/components/ProjectDetails.tsx   (REPLACE)
// Explorer ke neeche: unit types ka khulasa, facilities, website ki isi shehar ki societies aur WhatsApp.
import Link from "next/link";
import type { ExplorerProject } from "@/lib/constants/projects";
import { getSocietyMeta } from "@/lib/constants/societies/registry";
import { SocietyCard } from "@/features/societies/components/SocietyCard";
import { whatsappLink } from "@/lib/constants/season";

export default function ProjectDetails({ project }: { project: ExplorerProject }) {
  const societies = project.nearbySocieties.map((s) => getSocietyMeta(s)).filter((s): s is NonNullable<typeof s> => !!s);
  const H = "font-wide text-[1.5rem] leading-[1.15] text-ink lg:text-[2rem]";
  return (
    <div className="bg-[#f1f0ee]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {project.demo && (
          <p className="mb-8 rounded-2xl bg-brand-50 p-5 text-[16px] leading-relaxed text-neutral-800 ring-1 ring-brand-200">
            <strong className="font-bold text-brand-700">This is a demo.</strong> Tower design, units, statuses and interiors are examples to show how projects will look on Season Marketing. Official renders, floor plans and prices will replace it.
          </p>
        )}

        <h2 className={H}>Apartment types</h2>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {project.unitTypes.map((t) => (
            <li key={t.id} className="rounded-2xl bg-white p-5 ring-1 ring-black/[0.08] sm:p-6">
              <p className="text-[20px] font-bold leading-tight text-ink">
                {t.bedrooms} {t.bedrooms === 1 ? "bedroom" : "bedrooms"}
              </p>
              <p className="mt-1.5 text-[16px] text-neutral-700">
                {t.name}. {t.bathrooms} {t.bathrooms === 1 ? "bathroom" : "bathrooms"}, {t.areaSqft.toLocaleString("en-US")} sq ft
              </p>
              <p className="mt-3 text-[16px] font-bold text-ink">{t.priceNote}</p>
            </li>
          ))}
        </ul>

        <h2 className={`${H} mt-10 lg:mt-14`}>Facilities</h2>
        <ul className="mt-4 grid rounded-2xl bg-white px-5 py-2 ring-1 ring-black/[0.08] sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
          {project.amenities.map((a) => (
            <li key={a} className="py-2.5 text-[16px] font-semibold text-ink">
              {a}
            </li>
          ))}
        </ul>

        {societies.length > 0 && (
          <div className="mt-10 lg:mt-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className={H}>Housing societies in {project.city}</h2>
              <Link href={`/societies?city=${project.city.toLowerCase()}`} className="pb-1.5 text-[17px] font-bold text-ink underline decoration-brand-500 decoration-2 underline-offset-[7px] hover:text-brand-700">
                See all societies
              </Link>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {societies.map((s) => (
                <SocietyCard key={s.slug} society={s} />
              ))}
            </div>
          </div>
        )}
      </div>

      <section className="border-t border-brand-200 bg-brand-50">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8 lg:py-10">
          <div>
            <h2 className="font-wide text-[1.5rem] leading-[1.15] lg:text-[2rem]">Want the price list and payment plan?</h2>
            <p className="mt-1.5 text-[16px] text-neutral-800">Our team replies on WhatsApp.</p>
          </div>
          <a
            href={whatsappLink(`Hi Season Marketing, please share details for ${project.name}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-14 shrink-0 items-center justify-center rounded-xl bg-brand-500 px-8 text-[17px] font-bold text-white transition-colors hover:bg-brand-600"
          >
            Ask on WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}