// FILE PATH: features/projects/components/ProjectDetails.tsx   (NEW)
// Explorer ke neeche: unit types ka khulasa, facilities, website ki isi shehar ki societies aur WhatsApp.
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBath, faBed, faCircleCheck, faRulerCombined } from "@fortawesome/free-solid-svg-icons";
import type { ExplorerProject } from "@/lib/constants/projects";
import { getSocietyMeta } from "@/lib/constants/societies/registry";
import { SocietyCard } from "@/features/societies/components/SocietyCard";
import { whatsappLink } from "@/lib/constants/season";
import { WhatsAppIcon } from "@/features/auth/components/AuthUI";

export default function ProjectDetails({ project }: { project: ExplorerProject }) {
  const societies = project.nearbySocieties.map((s) => getSocietyMeta(s)).filter((s): s is NonNullable<typeof s> => !!s);
  return (
    <div className="bg-neutral-100">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {project.demo && (
          <p className="mb-8 rounded-xl bg-amber-50 px-4 py-3 text-[14px] text-amber-900 ring-1 ring-amber-200">
            <strong>This is a demo.</strong> Tower design, units, statuses and interiors are examples to show how projects will look on Season Marketing. Official renders, floor plans and prices will replace it.
          </p>
        )}

        <h2 className="text-[1.5rem] font-extrabold tracking-tight text-ink">Apartment types</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {project.unitTypes.map((t) => (
            <div key={t.id} className="rounded-2xl bg-white p-5 ring-1 ring-neutral-200">
              <p className="font-display text-[20px] font-extrabold text-ink">{t.name}</p>
              <p className="text-[13.5px] text-neutral-600">{t.priceNote}</p>
              <ul className="mt-4 space-y-2 text-[14px] text-ink">
                <li className="flex items-center gap-2.5">
                  <FontAwesomeIcon icon={faBed} className="h-3.5 w-3.5 text-brand-600" /> {t.bedrooms} {t.bedrooms === 1 ? "bedroom" : "bedrooms"}
                </li>
                <li className="flex items-center gap-2.5">
                  <FontAwesomeIcon icon={faBath} className="h-3.5 w-3.5 text-brand-600" /> {t.bathrooms} {t.bathrooms === 1 ? "bathroom" : "bathrooms"}
                </li>
                <li className="flex items-center gap-2.5">
                  <FontAwesomeIcon icon={faRulerCombined} className="h-3.5 w-3.5 text-brand-600" /> {t.areaSqft.toLocaleString("en-US")} sq ft
                </li>
              </ul>
            </div>
          ))}
        </div>

        <h2 className="mt-12 text-[1.5rem] font-extrabold tracking-tight text-ink">Facilities</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {project.amenities.map((a) => (
            <li key={a} className="flex items-center gap-2.5 rounded-xl bg-white px-4 py-3 text-[14.5px] font-medium text-ink ring-1 ring-neutral-200">
              <FontAwesomeIcon icon={faCircleCheck} className="h-3.5 w-3.5 text-emerald-600" />
              {a}
            </li>
          ))}
        </ul>

        {societies.length > 0 && (
          <>
            <div className="mt-12 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-[1.5rem] font-extrabold tracking-tight text-ink">Housing societies in {project.city}</h2>
                <p className="text-[14.5px] text-neutral-600">Compare with societies listed on Season Marketing.</p>
              </div>
              <Link href={`/societies?city=${project.city.toLowerCase()}`} className="text-[14px] font-bold text-brand-700 hover:underline">
                See all societies
              </Link>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {societies.map((s) => (
                <SocietyCard key={s.slug} society={s} />
              ))}
            </div>
          </>
        )}

        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl bg-ink p-6 text-white sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-[20px] font-extrabold">Want the price list and payment plan?</p>
            <p className="text-[14px] text-white/70">Our team replies on WhatsApp.</p>
          </div>
          <a
            href={whatsappLink(`Hi Season Marketing, please share details for ${project.name}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-brand-500 px-6 text-[15px] font-bold text-white transition-colors hover:bg-brand-600"
          >
            <WhatsAppIcon className="h-[18px] w-[18px]" /> Ask on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}