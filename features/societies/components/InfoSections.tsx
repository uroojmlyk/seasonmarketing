// FILE PATH: features/societies/components/InfoSections.tsx   (UPDATED)

import type { Society } from "@/lib/constants/societies/types";
import { Callout, Card, DataTable, FactTable, Section } from "./SocietyUI";

type P = { society: Society; index: number };

/* ---------- NOC & approval ---------- */

export function LegalSection({ society, index }: P) {
  const { legal } = society;
  return (
    <Section id="legal" index={index} eyebrow="NOC & approval" title={`${society.name} Legal Status`}>
      <div className="grid gap-5 lg:grid-cols-2">
        {legal.rows.length > 0 && <FactTable rows={legal.rows} />}
        <Card>
          <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">{legal.statement}</p>
          {legal.warning && <div className="mt-4"><Callout>{legal.warning}</Callout></div>}
          <p className="mt-4 text-xs text-neutral-400">Verify with the authority before paying.</p>
        </Card>
      </div>
    </Section>
  );
}

/* ---------- Location ---------- */

export function LocationSection({ society, index }: P) {
  const { location } = society;
  // mapQuery ab optional hai. Agar hai to Google Maps embed, warna placeholder box.
  const mapSrc = location.mapQuery
    ? `https://www.google.com/maps?q=${encodeURIComponent(location.mapQuery)}&output=embed`
    : null;

  return (
    <Section id="location" index={index} eyebrow="Location" title={`${society.name} Location`}>
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="min-w-0">
          <p className="text-sm leading-relaxed text-neutral-600 sm:text-base">{location.intro}</p>
          {location.driveTimes.length > 0 && (
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
              {location.driveTimes.map((d, i) => (
                <div key={`${d.time}-${i}`} className="min-w-0 rounded-xl border border-neutral-200 bg-white p-3.5 sm:p-4">
                  <p className="text-lg font-extrabold text-ink sm:text-xl">{d.time}</p>
                  <p className="mt-0.5 break-words text-xs text-neutral-500">{d.label}</p>
                </div>
              ))}
            </div>
          )}
          {location.nearby.length > 0 && (
            <>
              <h3 className="mt-6 text-sm font-extrabold text-ink">Nearby</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {location.nearby.map((n) => (
                  <li key={n} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">{n}</li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div className="flex min-h-[220px] items-center justify-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100">
          {mapSrc ? (
            <iframe
              title={`${society.name} on Google Maps`}
              src={mapSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="block aspect-[4/3] w-full border-0 lg:aspect-auto lg:h-full lg:min-h-[400px]"
            />
          ) : (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-bold text-neutral-500">Map coming soon</p>
              <p className="mt-1 text-xs text-neutral-400">Ask us on WhatsApp for exact location & directions.</p>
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
  return (
    <Section id="masterplan" index={index} eyebrow="Master plan" title={mp.title || `${society.name} Master Plan`}>
      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <div className="flex min-h-[220px] items-center justify-center overflow-hidden rounded-2xl border border-dashed border-neutral-300 bg-white">
          {mp.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mp.image} alt={`${society.name} master plan`} loading="lazy" className="h-full w-full object-contain" />
          ) : (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-bold text-neutral-500">Official master plan coming soon</p>
              <p className="mt-1 text-xs text-neutral-400">Ask us on WhatsApp for the latest plan file.</p>
            </div>
          )}
        </div>
        <div className="min-w-0">
          {mp.description && <p className="text-sm leading-relaxed text-neutral-600 sm:text-base">{mp.description}</p>}
          {mp.glance.length > 0 && (
            <>
              <h3 className="mb-2 mt-5 text-sm font-extrabold text-ink">At a glance</h3>
              <FactTable rows={mp.glance} />
            </>
          )}
        </div>
      </div>

      {mp.tables && mp.tables.length > 0 && (
        <div className="mt-8 space-y-6">
          {mp.tables.map((t, i) => (
            <DataTable key={`${t.title}-${i}`} caption={t.title} columns={t.columns} rows={t.rows} note={t.note} />
          ))}
        </div>
      )}
      {mp.notes?.map((n) => (
        <p key={n} className="mt-4 text-sm leading-relaxed text-neutral-600">{n}</p>
      ))}

      {mp.blockMaps.length > 0 && (
        <>
          <h3 className="mb-3 mt-9 text-sm font-extrabold text-ink">Block / sector maps</h3>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
            {mp.blockMaps.map((m) => (
              <div key={m} className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-white p-2 text-center">
                <p className="text-xs font-bold text-neutral-500">{m}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </Section>
  );
}

/* ---------- Owner & developer ---------- */

export function DeveloperSection({ society, index }: P) {
  const d = society.developer;
  return (
    <Section id="developer" index={index} eyebrow="Owner & developer" title={d.title || "Owner & Developer"}>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <p className="text-sm leading-relaxed text-neutral-700 sm:text-base">{d.summary}</p>
          {d.statusNote && <div className="mt-4"><Callout>{d.statusNote}</Callout></div>}
        </Card>
        {d.facts.length > 0 && <FactTable rows={d.facts} />}
      </div>

      {d.projects.length > 0 && (
        <div className="mt-7">
          <DataTable caption="Past experience: projects" columns={["Project", "Details"]} rows={d.projects.map((p) => [p.label, p.value])} />
        </div>
      )}

      {d.notes && d.notes.length > 0 && (
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          {d.notes.map((n, i) => (
            <Card key={i} className="!p-4 text-sm leading-relaxed text-neutral-600">{n}</Card>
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
      <div className="mt-5 rounded-xl border border-dashed border-neutral-300 bg-white px-4 py-5 text-center">
        <p className="text-sm font-bold text-neutral-500">Season Marketing site photos, month and year on each</p>
        <p className="mt-1 text-xs text-neutral-400">Dated photos and video are added after every site visit.</p>
      </div>
    </Section>
  );
}

/* ---------- Facilities ---------- */

export function FacilitiesSection({ society, index }: P) {
  return (
    <Section id="facilities" index={index} eyebrow="Facilities" title="Features & Amenities">
      <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
        {society.facilities.map((f, i) => (
          <div key={`${f.title}-${i}`} className="min-w-0 rounded-xl border border-neutral-200 bg-white p-4">
            <h3 className="text-sm font-extrabold text-ink">{f.title}</h3>
            <p className="mt-1 text-[13px] leading-relaxed text-neutral-600">{f.text}</p>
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
      <div className="grid gap-5 lg:grid-cols-2">
        <DataTable columns={["Item", "Detail"]} rows={c.rows.map((r) => [r.label, r.value])} />
        {c.verifySteps.length > 0 && (
          <Card>
            <h3 className="text-base font-extrabold text-ink">How to verify a plot</h3>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-neutral-700">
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