// FILE PATH: features/societies/components/InfoSections.tsx   (NEW)
//
// Legal, Location, Master plan, Developer, Progress, Facilities, Costs sections.

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faImage, faMapLocationDot } from "@fortawesome/free-solid-svg-icons";
import type { Society } from "@/lib/constants/societies/types";
import { Callout, DataTable, FactTable, Section } from "./SocietyUI";

type P = { society: Society; index: number };

/* ---------- Legal status ---------- */

export function LegalSection({ society, index }: P) {
  const { legal } = society;
  return (
    <Section id="legal" index={index} eyebrow="NOC & approval" title={`${society.name} Legal Status`} tone="muted">
      <div className="grid gap-6 lg:grid-cols-2">
        <FactTable rows={legal.rows} />
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">{legal.statement}</p>
          {legal.warning && (
            <div className="mt-4">
              <Callout>{legal.warning}</Callout>
            </div>
          )}
          <p className="mt-4 text-xs text-neutral-500">Verify with the authority before paying.</p>
        </div>
      </div>
    </Section>
  );
}

/* ---------- Location ---------- */

export function LocationSection({ society, index }: P) {
  const { location } = society;
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(location.mapQuery)}&output=embed`;

  return (
    <Section id="location" index={index} eyebrow="Location" title={`${society.name} Location`}>
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <p className="text-base leading-relaxed text-neutral-600">{location.intro}</p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {location.driveTimes.map((d) => (
              <div key={`${d.time}-${d.label}`} className="rounded-xl border border-neutral-200 bg-white p-4">
                <p className="text-xl font-black text-ink">{d.time}</p>
                <p className="mt-0.5 text-xs font-semibold text-neutral-500">{d.label}</p>
              </div>
            ))}
          </div>

          <h3 className="mt-6 text-sm font-black text-ink">Nearby</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {location.nearby.map((n) => (
              <li key={n} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
                {n}
              </li>
            ))}
          </ul>
        </div>

        <div className="min-h-[320px] overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
          <iframe
            title={`${society.name} on Google Maps`}
            src={mapSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-full min-h-[320px] w-full border-0 lg:min-h-[420px]"
          />
        </div>
      </div>
    </Section>
  );
}

/* ---------- Master plan ---------- */

export function MasterPlanSection({ society, index }: P) {
  const { masterPlan } = society;
  return (
    <Section id="masterplan" index={index} eyebrow="Master plan" title={masterPlan.title} tone="muted">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="flex min-h-[260px] items-center justify-center overflow-hidden rounded-2xl border border-dashed border-neutral-300 bg-white">
          {masterPlan.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={masterPlan.image}
              alt={`${society.name} master plan`}
              loading="lazy"
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="px-6 text-center">
              <FontAwesomeIcon icon={faImage} className="h-8 w-8 text-neutral-300" />
              <p className="mt-3 text-sm font-bold text-neutral-500">Official master plan coming soon</p>
              <p className="mt-1 text-xs text-neutral-400">Ask us on WhatsApp for the latest plan file.</p>
            </div>
          )}
        </div>

        <div>
          <p className="text-base leading-relaxed text-neutral-600">{masterPlan.description}</p>
          <div className="mt-5">
            <FactTable rows={masterPlan.glance} />
          </div>
        </div>
      </div>

      <h3 className="mb-3 mt-10 text-sm font-black text-ink">Block / sector maps</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {masterPlan.blockMaps.map((m) => (
          <div
            key={m}
            className="flex aspect-[4/3] flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-white p-3 text-center"
          >
            <FontAwesomeIcon icon={faMapLocationDot} className="h-5 w-5 text-neutral-300" />
            <p className="mt-2 text-xs font-bold text-neutral-600">{m}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Owner & developer ---------- */

export function DeveloperSection({ society, index }: P) {
  const { developer } = society;
  return (
    <Section id="developer" index={index} eyebrow="Owner & developer" title={developer.title}>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">{developer.summary}</p>
          {developer.statusNote && (
            <div className="mt-4">
              <Callout>{developer.statusNote}</Callout>
            </div>
          )}
        </div>
        <FactTable rows={developer.facts} />
      </div>

      <div className="mt-8">
        <DataTable
          caption="Past experience: projects"
          columns={["Project", "Details"]}
          rows={developer.projects.map((p) => [p.label, p.value])}
        />
      </div>
    </Section>
  );
}

/* ---------- Development progress ---------- */

export function ProgressSection({ society, index }: P) {
  return (
    <Section
      id="progress"
      index={index}
      eyebrow="Development & news"
      title="Development & News"
      tone="muted"
    >
      <DataTable columns={["When / item", "Update"]} rows={society.progress.timeline.map((t) => [t.when, t.update])} />
      <div className="mt-6 rounded-xl border border-dashed border-neutral-300 bg-white px-4 py-6 text-center">
        <p className="text-sm font-bold text-neutral-500">Season Marketing site photos, month and year on each</p>
        <p className="mt-1 text-xs text-neutral-400">Dated photos and video are added after every site visit.</p>
      </div>
    </Section>
  );
}

/* ---------- Facilities (low priority, neeche) ---------- */

export function FacilitiesSection({ society, index }: P) {
  return (
    <Section id="facilities" index={index} eyebrow="Facilities" title="Features & Amenities">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {society.facilities.map((f) => (
          <div key={f.title} className="rounded-xl border border-neutral-200 bg-white p-4">
            <h3 className="text-sm font-black text-ink">{f.title}</h3>
            <p className="mt-1 text-sm text-neutral-600">{f.text}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Full cost & transfer ---------- */

export function CostsSection({ society, index }: P) {
  const { costs } = society;
  return (
    <Section
      id="costs"
      index={index}
      eyebrow="Charges & transfer"
      title="Charges, Possession & Transfer"
      subtitle="Unknown items are marked as unknown. Ask for the written figure before you pay."
      tone="muted"
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <DataTable columns={["Item", "Detail"]} rows={costs.rows.map((r) => [r.label, r.value])} />
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <h3 className="text-base font-black text-ink">How to verify a plot</h3>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-neutral-700">
            {costs.verifySteps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}