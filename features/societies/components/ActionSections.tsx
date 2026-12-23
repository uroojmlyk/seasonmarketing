// FILE PATH: features/societies/components/ActionSections.tsx   (REPLACE)

import type { Society } from "@/lib/constants/societies/types";
import { SEASON, whatsappLink } from "@/lib/constants/season";
import { Card, Section, WhatsAppIcon } from "./SocietyUI";
import { LeadForm } from "./LeadForm";

type P = { society: Society; index: number };

/* ---------- Booking ---------- */

export function BookingSection({ society, index, overseas = false }: P & { overseas?: boolean }) {
  const b = society.booking;
  return (
    <Section id="booking" index={index} title="How to book" short={b.steps.map((x) => x.title).join(", ") || b.intro} subtitle={b.intro}>
      {b.steps.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {b.steps.map((s, i) => (
            <div key={`${s.title}-${i}`} className="min-w-0 rounded-2xl border border-night/10 bg-white px-5 py-4">
              <p className="flex h-8 w-8 items-center justify-center rounded-full bg-night text-sm font-semibold text-white">{i + 1}</p>
              <h3 className="mt-1.5 text-base font-semibold text-night">{s.title}</h3>
              <p className="mt-0.5 text-sm leading-snug text-night/70">{s.text}</p>
            </div>
          ))}
        </div>
      )}

      <div className={`grid gap-3 ${b.steps.length > 0 ? "mt-3" : ""} ${overseas ? "lg:grid-cols-2" : ""}`}>
        {b.documents.length > 0 && (
          <Card>
            <h3 className="text-base font-semibold text-night">Documents</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm font-medium text-night/80">
              {b.documents.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </Card>
        )}
        {overseas && (
          <div className="rounded-xl border border-brand-300 bg-brand-50 p-4 sm:p-5">
            <h3 className="text-base font-semibold text-night">Booking from abroad</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm font-medium text-night/80">
              <li>NICOP (or passport with CNIC) instead of local CNIC.</li>
              <li>We confirm the developer&apos;s official payment channel in writing before you pay.</li>
              <li>If you cannot travel, a power of attorney can be arranged. Ask for the exact process.</li>
              <li>Video-call site visit available. Call hours cover GCC, UK and US time zones.</li>
            </ul>
          </div>
        )}
      </div>
    </Section>
  );
}

/* ---------- FAQ ---------- */

export function FaqSection({ society, index }: P) {
  return (
    <Section id="faq" index={index} title="Common questions" short={`${society.faq.length} answers about ${society.name}`}>
      <div className="max-w-3xl">
        {society.faq.map((f) => (
          <details key={f.q} className="group border-t border-night/10 last:border-b [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[16px] font-semibold text-night">
              <span className="min-w-0 break-words">{f.q}</span>
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg leading-none ring-1 ring-night/20 transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="pb-5 pr-12 text-[15px] leading-relaxed text-night/70">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Why Season ---------- */

export function WhySection({ index }: { index: number }) {
  const reg = [SEASON.agentRegNo && `Agent registration ${SEASON.agentRegNo}`, SEASON.secpNo && `SECP company ${SEASON.secpNo}`]
    .filter(Boolean)
    .join(", ");
  const cards = [
    { title: "Registered agent", text: reg || "Registration details are published here once issued." },
    { title: "Real office", text: `${SEASON.office}. ${SEASON.hours}` },
    { title: "Free site visit", text: "We take you to the plot, or show it on a video call." },
    { title: "Plot verification", text: "We check ownership, dues and approval before you pay." },
    { title: "Overseas support", text: "NICOP booking, payments from abroad, regular updates." },
    { title: "Honest advice", text: "Approval status and all charges up front." },
  ];
  return (
    <Section id="why" index={index} title="Why book through Season Marketing" short="Free site visit, plot verification, honest advice">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div key={c.title} className="min-w-0 rounded-2xl border border-night/10 bg-white px-5 py-4">
            <h3 className="text-base font-semibold text-night">{c.title}</h3>
            <p className="mt-0.5 break-words text-sm leading-snug text-night/70">{c.text}</p>
          </div>
        ))}
      </div>
      {SEASON.googleReviewsUrl && (
        <p className="mt-3 text-sm font-semibold text-night/70">
          <a href={SEASON.googleReviewsUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-700 underline">
            Read our client reviews on Google
          </a>
        </p>
      )}
    </Section>
  );
}

/* ---------- Contact ---------- */

export function ContactSection({ society, index }: P) {
  const wa = whatsappLink(`Hi Season Marketing, I want to book a site visit for ${society.name}.`);
  const rows = [
    { l: "Phone", v: SEASON.phone, href: SEASON.phoneHref },
    { l: "Email", v: SEASON.email, href: `mailto:${SEASON.email}` },
    { l: "Office", v: SEASON.office },
    { l: "Hours", v: SEASON.hours },
  ];
  return (
    <section id="contact" className="scroll-mt-40 bg-night py-14 text-white sm:py-20">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:px-8">
        <div className="min-w-0">
          <h2 className="font-wide text-[1.7rem] font-semibold leading-[1.08] sm:text-[2.2rem]" data-section={index}>Talk to Season Marketing</h2>
          <p className="mt-2 max-w-xl text-[15px] text-white/75">
            Tell us your budget and we will suggest the right block and plot. No obligation.
          </p>

          <dl className="mt-4 space-y-2 text-sm">
            {rows.map((r) => (
              <div key={r.l} className="flex gap-3">
                <dt className="w-14 shrink-0 font-semibold text-white/55">{r.l}</dt>
                <dd className="min-w-0 break-words font-semibold">
                  {r.href ? <a href={r.href} className="hover:text-brand-300">{r.v}</a> : r.v}
                </dd>
              </div>
            ))}
          </dl>

          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-emerald-500 px-6 text-sm font-bold text-white hover:bg-emerald-600"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Chat on WhatsApp
          </a>

          <p className="mt-6 max-w-xl text-xs leading-relaxed text-white/50">
            <span className="font-semibold text-white/55">Disclaimer: </span>
            {society.disclaimer}
          </p>
        </div>

        <LeadForm societySlug={society.slug} societyName={society.name} blocks={society.blocks.map((b) => b.name)} />
      </div>
    </section>
  );
}