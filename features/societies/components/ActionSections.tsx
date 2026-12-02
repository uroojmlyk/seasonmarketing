// FILE PATH: features/societies/components/ActionSections.tsx   (NEW)
//
// Booking, FAQ, Why Season aur Contact sections.

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronDown,
  faClipboardCheck,
  faEnvelope,
  faHandshake,
  faLocationDot,
  faPhone,
  faShieldHalved,
  faStar,
  faUserCheck,
  faVideo,
  faGlobe,
  faCommentDots,
} from "@fortawesome/free-solid-svg-icons";
import type { Society } from "@/lib/constants/societies/types";
import { SEASON, whatsappLink } from "@/lib/constants/season";
import { Section } from "./SocietyUI";
// import { LeadForm } from "./LeadForm";
import { LeadForm } from "./LeadForm";

type P = { society: Society; index: number };

/* ---------- Booking ---------- */

export function BookingSection({ society, index, overseas = false }: P & { overseas?: boolean }) {
  const { booking } = society;
  return (
    <Section id="booking" index={index} eyebrow="How to book" title="How to Book">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {booking.steps.map((s, i) => (
          <div key={s.title} className="rounded-xl border border-neutral-200 bg-white p-5">
            <p className="text-3xl font-black text-brand-500">{String(i + 1).padStart(2, "0")}</p>
            <h3 className="mt-2 text-base font-black text-ink">{s.title}</h3>
            <p className="mt-1 text-sm text-neutral-600">{s.text}</p>
          </div>
        ))}
      </div>

      <div className={`mt-6 grid gap-6 ${overseas ? "lg:grid-cols-2" : ""}`}>
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <h3 className="text-base font-black text-ink">Documents</h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-neutral-700">
            {booking.documents.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>

        {/* Overseas steps alag dikhte hain (guideline section 8/9) */}
        <div
          className={`rounded-xl border p-6 ${
            overseas ? "border-brand-300 bg-brand-50" : "border-neutral-200 bg-white"
          }`}
        >
          <h3 className="flex items-center gap-2 text-base font-black text-ink">
            <FontAwesomeIcon icon={faGlobe} className="h-4 w-4 text-brand-600" />
            Booking from abroad
          </h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-neutral-700">
            <li>NICOP (or passport with CNIC) instead of local CNIC.</li>
            <li>Ask us how to pay from abroad. We confirm the developer&apos;s official payment channel in writing.</li>
            <li>If you cannot travel, a power of attorney can be arranged. Ask for the exact process.</li>
            <li>Video-call site visit available. Call hours cover GCC, UK and US time zones.</li>
          </ul>
        </div>
      </div>
    </Section>
  );
}

/* ---------- FAQ (native <details>, JSON-LD alag component me) ---------- */

export function FaqSection({ society, index }: P) {
  return (
    <Section id="faq" index={index} eyebrow="FAQ" title={society.faqTitle} tone="muted">
      <div className="max-w-3xl space-y-3">
        {society.faq.map((f) => (
          <details
            key={f.q}
            className="group rounded-xl border border-neutral-200 bg-white p-5 open:shadow-sm [&_summary::-webkit-details-marker]:hidden"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-ink">
              {f.q}
              <FontAwesomeIcon
                icon={faChevronDown}
                className="h-3.5 w-3.5 shrink-0 text-neutral-400 transition group-open:rotate-180"
              />
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Why Season ---------- */

export function WhySection({ index }: { index: number }) {
  const cards = [
    {
      icon: faShieldHalved,
      title: "Registered agent",
      text:
        SEASON.agentRegNo || SEASON.secpNo
          ? [SEASON.agentRegNo && `Agent registration ${SEASON.agentRegNo}`, SEASON.secpNo && `SECP company ${SEASON.secpNo}`]
              .filter(Boolean)
              .join(" · ")
          : "Registration details are published here once issued.",
    },
    { icon: faLocationDot, title: "Real office", text: `${SEASON.office} · ${SEASON.hours}` },
    { icon: faUserCheck, title: "Free site visit", text: "We take you to the plot, or show it on a video call." },
    { icon: faClipboardCheck, title: "Plot verification", text: "We check ownership, dues and approval before you pay." },
    { icon: faGlobe, title: "Overseas support", text: "NICOP booking, payments from abroad, regular updates." },
    { icon: faHandshake, title: "Honest advice", text: "Approval status and all charges up front." },
  ];

  return (
    <Section id="why" index={index} eyebrow="Why Season Marketing" title="Why Book Through Season Marketing">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div key={c.title} className="rounded-xl border border-neutral-200 bg-white p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <FontAwesomeIcon icon={c.icon} className="h-4 w-4" />
            </span>
            <h3 className="mt-3 text-base font-black text-ink">{c.title}</h3>
            <p className="mt-1 text-sm text-neutral-600">{c.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center gap-3 rounded-xl border border-dashed border-neutral-300 bg-white px-5 py-6">
        <FontAwesomeIcon icon={faStar} className="h-5 w-5 text-neutral-300" />
        <p className="text-sm font-semibold text-neutral-500">
          Client reviews from our Google Business Profile will appear here. We only publish real reviews.
          {SEASON.googleReviewsUrl && (
            <>
              {" "}
              <a href={SEASON.googleReviewsUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-600 underline">
                Read on Google
              </a>
            </>
          )}
        </p>
      </div>
    </Section>
  );
}

/* ---------- Contact (dark) ---------- */

export function ContactSection({ society, index }: P) {
  const wa = whatsappLink(`Hi Season Marketing, I want to book a site visit for ${society.name}.`);

  return (
    <section id="contact" className="scroll-mt-40 bg-ink py-14 text-white sm:py-20">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-brand-300">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            {index} · Free consultation
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Talk to Season Marketing Services</h2>
          <p className="mt-3 max-w-xl text-neutral-300">
            Tell us your budget and we will suggest the right block and plot. No obligation.
          </p>

          <ul className="mt-7 space-y-3 text-sm">
            <li className="flex items-center gap-3">
              <FontAwesomeIcon icon={faPhone} className="h-4 w-4 text-brand-400" />
              <a href={SEASON.phoneHref} className="font-bold hover:text-brand-300">{SEASON.phone}</a>
            </li>
            <li className="flex items-center gap-3">
              <FontAwesomeIcon icon={faCommentDots} className="h-4 w-4 text-brand-400" />
              <a href={wa} target="_blank" rel="noopener noreferrer" className="font-bold hover:text-brand-300">
                WhatsApp us
              </a>
            </li>
            <li className="flex items-center gap-3">
              <FontAwesomeIcon icon={faEnvelope} className="h-4 w-4 text-brand-400" />
              <a href={`mailto:${SEASON.email}`} className="font-bold hover:text-brand-300">{SEASON.email}</a>
            </li>
            <li className="flex items-center gap-3">
              <FontAwesomeIcon icon={faLocationDot} className="h-4 w-4 text-brand-400" />
              <span className="font-bold">{SEASON.office}</span>
            </li>
            <li className="flex items-center gap-3">
              <FontAwesomeIcon icon={faVideo} className="h-4 w-4 text-brand-400" />
              <span className="font-bold">{SEASON.hours} · video site visit available</span>
            </li>
          </ul>

          <p className="mt-8 max-w-xl text-xs leading-relaxed text-neutral-400">
            <span className="font-bold text-neutral-300">Disclaimer: </span>
            {society.disclaimer}
          </p>
        </div>

        <LeadForm
          societySlug={society.slug}
          societyName={society.name}
          blocks={society.blocks.map((b) => b.name)}
        />
      </div>
    </section>
  );
}