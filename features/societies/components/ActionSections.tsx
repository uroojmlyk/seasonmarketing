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
    <Section id="booking" index={index} eyebrow="How to book" title={b.title || "How to Book"} subtitle={b.intro}>
      {b.steps.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {b.steps.map((s, i) => (
            <div key={`${s.title}-${i}`} className="min-w-0 rounded-lg border border-neutral-300 bg-white px-3.5 py-3">
              <p className="text-2xl font-black leading-none text-brand-500">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-1.5 text-base font-extrabold text-ink">{s.title}</h3>
              <p className="mt-0.5 text-sm font-medium leading-snug text-neutral-700">{s.text}</p>
            </div>
          ))}
        </div>
      )}

      <div className={`grid gap-3 ${b.steps.length > 0 ? "mt-3" : ""} ${overseas ? "lg:grid-cols-2" : ""}`}>
        {b.documents.length > 0 && (
          <Card>
            <h3 className="text-base font-extrabold text-ink">Documents</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm font-medium text-neutral-800">
              {b.documents.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </Card>
        )}
        {overseas && (
          <div className="rounded-xl border border-brand-300 bg-brand-50 p-4 sm:p-5">
            <h3 className="text-base font-extrabold text-ink">Booking from abroad</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm font-medium text-neutral-800">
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
    <Section id="faq" index={index} eyebrow="FAQ" title={society.faqTitle}>
      <div className="max-w-3xl space-y-2">
        {society.faq.map((f) => (
          <details key={f.q} className="group rounded-lg border border-neutral-300 bg-white px-4 py-3 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-[15px] font-bold text-ink">
              <span className="min-w-0 break-words">{f.q}</span>
              <span aria-hidden="true" className="mt-1 shrink-0 text-xs text-neutral-400 transition group-open:rotate-180">▼</span>
            </summary>
            <p className="mt-2 text-sm font-medium leading-relaxed text-neutral-700">{f.a}</p>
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
    .join(" · ");
  const cards = [
    { title: "Registered agent", text: reg || "Registration details are published here once issued." },
    { title: "Real office", text: `${SEASON.office} · ${SEASON.hours}` },
    { title: "Free site visit", text: "We take you to the plot, or show it on a video call." },
    { title: "Plot verification", text: "We check ownership, dues and approval before you pay." },
    { title: "Overseas support", text: "NICOP booking, payments from abroad, regular updates." },
    { title: "Honest advice", text: "Approval status and all charges up front." },
  ];
  return (
    <Section id="why" index={index} eyebrow="Why Season Marketing" title="Why Book Through Season Marketing">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div key={c.title} className="min-w-0 rounded-lg border border-neutral-300 bg-white px-3.5 py-3">
            <h3 className="text-base font-extrabold text-ink">{c.title}</h3>
            <p className="mt-0.5 break-words text-sm font-medium leading-snug text-neutral-700">{c.text}</p>
          </div>
        ))}
      </div>
      {SEASON.googleReviewsUrl && (
        <p className="mt-3 text-sm font-semibold text-neutral-700">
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
    <section id="contact" className="scroll-mt-24 bg-ink py-9 text-white sm:py-12">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:gap-10 lg:px-8">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-400">{index}. Free consultation</p>
          <h2 className="mt-0.5 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">Talk to Season Marketing Services</h2>
          <p className="mt-2 max-w-xl text-[15px] font-medium text-neutral-200">
            Tell us your budget and we will suggest the right block and plot. No obligation.
          </p>

          <dl className="mt-4 space-y-2 text-sm">
            {rows.map((r) => (
              <div key={r.l} className="flex gap-3">
                <dt className="w-14 shrink-0 font-bold text-neutral-300">{r.l}</dt>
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

          <p className="mt-6 max-w-xl text-xs font-medium leading-relaxed text-neutral-300">
            <span className="font-bold text-neutral-300">Disclaimer: </span>
            {society.disclaimer}
          </p>
        </div>

        <LeadForm societySlug={society.slug} societyName={society.name} blocks={society.blocks.map((b) => b.name)} />
      </div>
    </section>
  );
}