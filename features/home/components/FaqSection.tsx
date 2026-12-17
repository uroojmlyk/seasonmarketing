// FILE PATH: features/home/components/FaqSection.tsx   (REPLACE)
// Aam sawal + page ka aakhri qadam (search / map / contact) ek hi dark section me.
// <details> use kiya: koi JavaScript nahi, keyboard friendly.
// (Alag FinalCtaSection ab zaroori nahi.)
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faMapLocationDot, faPlus } from "@fortawesome/free-solid-svg-icons";
import { BODY_GAP, Section, SectionHeader } from "./HomeUI";

const FAQS = [
  { q: "Is it free to search for property?", a: "Yes. Searching, saving properties and contacting owners is completely free." },
  {
    q: "What does the Verified badge mean?",
    a: "Our team has checked the CNIC of the person who posted the listing and their ownership papers, or a signed authority letter from the owner.",
  },
  { q: "How do I contact the owner?", a: "Open any listing and use the Call or WhatsApp button. You talk to the owner or their agent directly." },
  {
    q: "How can I avoid property fraud?",
    a: "Always visit the property, check the original papers yourself and never pay a token before you have done both. Our buyer safety guide explains each step.",
  },
  { q: "Can I post my own property?", a: "Yes. Create a free account, choose Owner and press Post a property. Your listing goes live after our team checks it." },
  { q: "I am an agent. Can I join?", a: "Yes. Sign up as an agent or agency, add your details and documents, and you get a dashboard for listings and leads." },
];

export default function FaqSection() {
  return (
    <Section tone="dark">
      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
        <div>
          <SectionHeader dark eyebrow="Questions" title="Good to know" text="Still not sure? Our team answers on WhatsApp and phone during working hours." />

          {/* Aakhri qadam */}
          <div className={`${BODY_GAP} rounded-2xl bg-brand-500 p-6 sm:p-7`}>
            <p className="font-display text-xl font-bold leading-snug sm:text-2xl">Ready to find your place?</p>
            <p className="mt-1.5 text-sm text-white/85">Start with your city. It takes less than a minute.</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link href="#hero-search" className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white hover:bg-neutral-800">
                <FontAwesomeIcon icon={faMagnifyingGlass} className="h-3.5 w-3.5" />
                Start searching
              </Link>
              <Link href="/map-search" className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-ink hover:bg-neutral-100">
                <FontAwesomeIcon icon={faMapLocationDot} className="h-3.5 w-3.5 text-brand-500" />
                Search on map
              </Link>
              <Link href="/contact" className="inline-flex h-10 items-center rounded-full px-3 text-sm font-semibold text-white underline-offset-4 hover:underline">
                Contact us
              </Link>
            </div>
          </div>
        </div>

        <div className="divide-y divide-white/10 rounded-2xl bg-white/[0.04] px-5 ring-1 ring-white/10 sm:px-6">
          {FAQS.map((f) => (
            <details key={f.q} className="group py-4 sm:py-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-[15px] font-semibold text-white sm:text-base">
                {f.q}
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition-transform group-open:rotate-45 group-open:bg-brand-500">
                  <FontAwesomeIcon icon={faPlus} className="h-3 w-3" />
                </span>
              </summary>
              <p className="mt-2.5 pr-10 text-sm leading-relaxed text-white/80">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}