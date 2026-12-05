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
        <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
          {b.steps.map((s, i) => (
            <div key={`${s.title}-${i}`} className="min-w-0 rounded-xl border border-neutral-200 bg-white p-4 sm:p-5">
              <p className="text-2xl font-black text-brand-500 sm:text-3xl">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-1.5 text-base font-extrabold text-ink">{s.title}</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-neutral-600">{s.text}</p>
            </div>
          ))}
        </div>
      )}

      <div className={`grid gap-4 ${b.steps.length > 0 ? "mt-5" : ""} ${overseas ? "lg:grid-cols-2" : ""}`}>
        {b.documents.length > 0 && (
          <Card>
            <h3 className="text-base font-extrabold text-ink">Documents</h3>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-neutral-700">
              {b.documents.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </Card>
        )}
        {overseas && (
          <div className="rounded-2xl border border-brand-300 bg-brand-50 p-5 sm:p-6">
            <h3 className="text-base font-extrabold text-ink">Booking from abroad</h3>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-neutral-700">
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
      <div className="max-w-3xl space-y-2.5">
        {society.faq.map((f) => (
          <details key={f.q} className="group rounded-xl border border-neutral-200 bg-white p-4 sm:p-5 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-sm font-bold text-ink sm:text-base">
              <span className="min-w-0 break-words">{f.q}</span>
              <span aria-hidden="true" className="mt-1 shrink-0 text-xs text-neutral-400 transition group-open:rotate-180">▼</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">{f.a}</p>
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
      <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
        {cards.map((c) => (
          <div key={c.title} className="min-w-0 rounded-xl border border-neutral-200 bg-white p-4 sm:p-5">
            <h3 className="text-base font-extrabold text-ink">{c.title}</h3>
            <p className="mt-1 break-words text-[13px] leading-relaxed text-neutral-600">{c.text}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-xl border border-dashed border-neutral-300 bg-white px-4 py-5 text-center text-sm font-semibold text-neutral-500">
        Client reviews from our Google Business Profile will appear here. We only publish real reviews.
        {SEASON.googleReviewsUrl && (
          <>
            {" "}
            <a href={SEASON.googleReviewsUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-700 underline">
              Read on Google
            </a>
          </>
        )}
      </div>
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
    <section id="contact" className="scroll-mt-28 bg-ink py-12 text-white sm:py-16">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:gap-12 lg:px-8">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-400 sm:text-xs">{index} · Free consultation</p>
          <h2 className="mt-2 text-[26px] font-extrabold leading-tight tracking-tight sm:text-4xl">Talk to Season Marketing Services</h2>
          <p className="mt-3 max-w-xl text-sm text-neutral-300 sm:text-base">
            Tell us your budget and we will suggest the right block and plot. No obligation.
          </p>

          <dl className="mt-6 space-y-2.5 text-sm">
            {rows.map((r) => (
              <div key={r.l} className="flex gap-3">
                <dt className="w-14 shrink-0 font-bold text-neutral-400">{r.l}</dt>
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
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-emerald-500 px-6 text-sm font-bold text-white transition hover:bg-emerald-600"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Chat on WhatsApp
          </a>

          <p className="mt-8 max-w-xl text-xs leading-relaxed text-neutral-400">
            <span className="font-bold text-neutral-300">Disclaimer: </span>
            {society.disclaimer}
          </p>
        </div>

        <LeadForm societySlug={society.slug} societyName={society.name} blocks={society.blocks.map((b) => b.name)} />
      </div>
    </section>
  );
}