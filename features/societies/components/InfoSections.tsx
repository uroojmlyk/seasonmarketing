// FILE PATH: features/societies/components/InfoSections.tsx   (REPLACE)

import type { Society } from "@/lib/constants/societies/types";
import { Callout, Card, DataTable, FactTable, Section } from "./SocietyUI";

type P = { society: Society; index: number };

/* ---------- NOC & approval ---------- */

export function LegalSection({ society, index }: P) {
  const { legal } = society;
  return (
    <Section id="legal" index={index} title="NOC and approval" short={society.nocLabel} open>
      <div className="grid gap-4 lg:grid-cols-2">
        {legal.rows.length > 0 && <FactTable rows={legal.rows} />}
        <Card>
          <p className="text-[15px] leading-relaxed text-night/80">{legal.statement}</p>
          {legal.warning && <div className="mt-3"><Callout>{legal.warning}</Callout></div>}
          <p className="mt-3 text-xs font-medium text-night/50">Verify with the authority before paying.</p>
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
    <Section id="location" index={index} title="Location and map" short={location.driveTimes.slice(0, 3).map((d) => `${d.label}: ${d.time}`).join(", ")}>
      <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
        <div className="min-w-0">
          <p className="text-[15px] leading-relaxed text-night/80">{location.intro}</p>
          {location.driveTimes.length > 0 && (
            <ul className="mt-4 grid gap-x-8 sm:grid-cols-2">
              {location.driveTimes.map((d, i) => (
                <li key={`${d.time}-${i}`} className="flex min-w-0 items-baseline justify-between gap-3 border-b border-night/[0.08] py-2.5 text-[14.5px]">
                  <span className="min-w-0 break-words text-night/75">{d.label}</span>
                  <span className="shrink-0 font-semibold text-night">{d.time}</span>
                </li>
              ))}
            </ul>
          )}
          {location.nearby.length > 0 && (
            <>
              <h3 className="mt-5 text-[15px] font-semibold text-night">Nearby</h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-night/75">{location.nearby.join(", ")}</p>
            </>
          )}
        </div>
        <div className="overflow-hidden rounded-2xl border border-night/10 bg-stone/50">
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
                <p className="text-sm font-semibold text-night/60">Map coming soon</p>
                <p className="mt-1 text-xs text-night/45">Ask us on WhatsApp for exact location & directions.</p>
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
    <Section id="masterplan" index={index} title="Master plan" short={mp.glance.slice(0, 2).map((g) => `${g.label}: ${g.value}`).join(", ") || mp.description}>
      <div className={hasImage ? "grid gap-5 lg:grid-cols-2 lg:gap-6" : ""}>
        {hasImage && (
          <div className="overflow-hidden rounded-2xl border border-night/10 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mp.image} alt={`${society.name} master plan`} loading="lazy" className="h-full w-full object-contain" />
          </div>
        )}
        <div className="min-w-0">
          {mp.description && <p className="max-w-4xl text-[15px] leading-relaxed text-night/80">{mp.description}</p>}
          {mp.glance.length > 0 && (
            <div className="mt-4 max-w-3xl">
              <h3 className="mb-2 text-[15px] font-semibold text-night">At a glance</h3>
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
        <p key={n} className="mt-3 text-sm leading-relaxed text-night/70">{n}</p>
      ))}

      {mp.blockMaps.length > 0 && (
        <p className="mt-5 text-sm font-medium text-night/70">
          <span className="font-semibold text-night">Block / sector maps available: </span>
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
    <Section id="developer" index={index} title="Owner and developer" short={d.facts[0] ? `${d.facts[0].label}: ${d.facts[0].value}` : d.title}>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <p className="text-[15px] leading-relaxed text-night/80">{d.summary}</p>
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
            <Card key={i} className="!p-3.5 text-sm leading-relaxed text-night/80">{n}</Card>
          ))}
        </div>
      )}
    </Section>
  );
}

/* ---------- Development progress ---------- */

export function ProgressSection({ society, index }: P) {
  const last = society.progress.timeline[society.progress.timeline.length - 1];
  return (
    <Section id="progress" index={index} title="Development and news" short={last ? `${last.when}: ${last.update}` : undefined}>
      <DataTable columns={["When / item", "Update"]} rows={society.progress.timeline.map((t) => [t.when, t.update])} />
    </Section>
  );
}

/* ---------- Facilities ---------- */

export function FacilitiesSection({ society, index }: P) {
  return (
    <Section id="facilities" index={index} title="Facilities" short={society.facilities.map((f) => f.title).join(", ")}>
      <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        {society.facilities.map((f, i) => (
          <div key={`${f.title}-${i}`} className="min-w-0 border-l-2 border-brand-400 pl-4">
            <h3 className="text-[15px] font-semibold text-night">{f.title}</h3>
            <p className="mt-0.5 text-sm leading-snug text-night/70">{f.text}</p>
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
    <Section id="costs" index={index} title="Charges, possession and transfer" short={c.rows[0] ? `${c.rows[0].label}: ${c.rows[0].value}` : undefined}>
      <div className="grid gap-4 lg:grid-cols-2">
        <DataTable columns={["Item", "Detail"]} rows={c.rows.map((r) => [r.label, r.value])} />
        {c.verifySteps.length > 0 && (
          <Card>
            <h3 className="text-base font-semibold text-night">How to verify a plot</h3>
            <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm font-medium text-night/80">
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