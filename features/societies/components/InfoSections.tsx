// FILE PATH: features/societies/components/InfoSections.tsx   (FINAL FIX)

import type { Society } from "@/lib/constants/societies/types";
import { Callout, Card, DataTable, FactTable, Section } from "./SocietyUI";

type P = { society: Society; index: number };

/* ---------- NOC & approval ---------- */

export function LegalSection({ society, index }: P) {
  const { legal } = society;
  return (
    <Section id="legal" index={index} eyebrow="NOC & approval" title={`${society.name} Legal Status`}>
      <div className="grid gap-4 lg:grid-cols-2">
        {legal.rows.length > 0 && <FactTable rows={legal.rows} />}
        <Card>
          <p className="text-[15px] font-medium leading-relaxed text-neutral-800">{legal.statement}</p>
          {legal.warning && <div className="mt-3"><Callout>{legal.warning}</Callout></div>}
          <p className="mt-3 text-xs font-medium text-neutral-500">Verify with the authority before paying.</p>
        </Card>
      </div>
    </Section>
  );
}

/* ---------- Location ---------- */

export function LocationSection({ society, index }: P) {
  const { location } = society;
  // ✅ FIX: mapQuery optional hai, isliye safe check laga diya
  const mapSrc = location.mapQuery
    ? `https://www.google.com/maps?q=${encodeURIComponent(location.mapQuery)}&output=embed`
    : null;

  return (
    <Section id="location" index={index} eyebrow="Location" title={`${society.name} Location`}>
      <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
        <div className="min-w-0">
          <p className="text-[15px] font-medium leading-relaxed text-neutral-800">{location.intro}</p>
          {location.driveTimes.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-2">
              {location.driveTimes.map((d, i) => (
                <div key={`${d.time}-${i}`} className="min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2.5">
                  <p className="text-lg font-extrabold leading-tight text-ink">{d.time}</p>
                  <p className="mt-0.5 break-words text-[13px] font-medium text-neutral-700">{d.label}</p>
                </div>
              ))}
            </div>
          )}
          {location.nearby.length > 0 && (
            <>
              <h3 className="mt-5 text-[15px] font-extrabold text-ink">Nearby</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {location.nearby.map((n) => (
                  <li key={n} className="rounded-full bg-brand-50 px-3 py-1 text-[13px] font-bold text-brand-700">{n}</li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div className="overflow-hidden rounded-xl border border-neutral-300 bg-neutral-100">
          {mapSrc ? (
            <iframe
              title={`${society.name} on Google Maps`}
              src={mapSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block aspect-[4/3] w-full border-0 lg:aspect-auto lg:h-full lg:min-h-[400px]"
            />
          ) : (
            <div className="flex h-full min-h-[220px] items-center justify-center px-6 py-10 text-center">
              <div>
                <p className="text-sm font-bold text-neutral-500">Map coming soon</p>
                <p className="mt-1 text-xs text-neutral-400">Ask us on WhatsApp for exact location & directions.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}

/* ---------- Master plan ---------- */

export function MasterPlanSection({ society, index }: P) {
  const mp = society.masterPlan;
  const hasImage = Boolean(mp.image);
  return (
    <Section id="masterplan" index={index} eyebrow="Master plan" title={mp.title || `${society.name} Master Plan`}>
      <div className={hasImage ? "grid gap-5 lg:grid-cols-2 lg:gap-6" : ""}>
        {hasImage && (
          <div className="overflow-hidden rounded-xl border border-neutral-300 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mp.image} alt={`${society.name} master plan`} loading="lazy" className="h-full w-full object-contain" />
          </div>
        )}
        <div className="min-w-0">
          {mp.description && <p className="max-w-4xl text-[15px] font-medium leading-relaxed text-neutral-800">{mp.description}</p>}
          {mp.glance.length > 0 && (
            <div className="mt-4 max-w-3xl">
              <h3 className="mb-2 text-[15px] font-extrabold text-ink">At a glance</h3>
              <FactTable rows={mp.glance} />
            </div>
          )}
        </div>
      </div>

      {mp.tables && mp.tables.length > 0 && (
        <div className="mt-5 space-y-5">
          {mp.tables.map((t, i) => (
            <DataTable key={`${t.title}-${i}`} caption={t.title} columns={t.columns} rows={t.rows} note={t.note} />
          ))}
        </div>
      )}
      {mp.notes?.map((n) => (
        <p key={n} className="mt-3 text-sm font-medium leading-relaxed text-neutral-700">{n}</p>
      ))}

      {mp.blockMaps.length > 0 && (
        <p className="mt-5 text-sm font-medium text-neutral-700">
          <span className="font-extrabold text-ink">Block / sector maps available: </span>
          {mp.blockMaps.join(", ")}. Ask us on WhatsApp for the official files.
        </p>
      )}
    </Section>
  );
}

/* ---------- Owner & developer ---------- */

export function DeveloperSection({ society, index }: P) {
  const d = society.developer;
  return (
    <Section id="developer" index={index} eyebrow="Owner & developer" title={d.title || "Owner & Developer"}>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <p className="text-[15px] font-medium leading-relaxed text-neutral-800">{d.summary}</p>
          {d.statusNote && <div className="mt-3"><Callout>{d.statusNote}</Callout></div>}
        </Card>
        {d.facts.length > 0 && <FactTable rows={d.facts} />}
      </div>

      {d.projects.length > 0 && (
        <div className="mt-5">
          <DataTable caption="Past experience: projects" columns={["Project", "Details"]} rows={d.projects.map((p) => [p.label, p.value])} />
        </div>
      )}

      {d.notes && d.notes.length > 0 && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {d.notes.map((n, i) => (
            <Card key={i} className="!p-3.5 text-sm font-medium leading-relaxed text-neutral-800">{n}</Card>
          ))}
        </div>
      )}
    </Section>
  );
}

/* ---------- Development progress ---------- */

export function ProgressSection({ society, index }: P) {
  return (
    <Section id="progress" index={index} eyebrow="Development & news" title="Development & News">
      <DataTable columns={["When / item", "Update"]} rows={society.progress.timeline.map((t) => [t.when, t.update])} />
    </Section>
  );
}

/* ---------- Facilities ---------- */

export function FacilitiesSection({ society, index }: P) {
  return (
    <Section id="facilities" index={index} eyebrow="Facilities" title="Features & Amenities">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {society.facilities.map((f, i) => (
          <div key={`${f.title}-${i}`} className="min-w-0 rounded-lg border border-neutral-300 bg-white px-3.5 py-3">
            <h3 className="text-[15px] font-extrabold text-ink">{f.title}</h3>
            <p className="mt-0.5 text-sm font-medium leading-snug text-neutral-700">{f.text}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Charges / possession ---------- */

export function CostsSection({ society, index }: P) {
  const c = society.costs;
  return (
    <Section id="costs" index={index} eyebrow="Charges & transfer" title={c.title || "Charges, Possession & Transfer"}>
      <div className="grid gap-4 lg:grid-cols-2">
        <DataTable columns={["Item", "Detail"]} rows={c.rows.map((r) => [r.label, r.value])} />
        {c.verifySteps.length > 0 && (
          <Card>
            <h3 className="text-base font-extrabold text-ink">How to verify a plot</h3>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm font-medium text-neutral-800">
              {c.verifySteps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </Card>
        )}
      </div>
    </Section>
  );
}