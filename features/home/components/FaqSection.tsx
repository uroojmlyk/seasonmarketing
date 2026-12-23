// FILE PATH: features/home/components/FaqSection.tsx   (REPLACE)
// Aam sawal + page ka aakhri qadam (search / map / contact), stone background par.
// <details> use kiya: koi JavaScript nahi, keyboard friendly.
// (Alag FinalCtaSection ab zaroori nahi.)
import type { CSSProperties } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faMapLocationDot, faPlus } from "@fortawesome/free-solid-svg-icons";
import { Section, TITLE } from "./HomeUI";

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
    <Section tone="plum">
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className={`rv rv-title ${TITLE}`}>Questions people ask us</h2>
          <p className="rv rv-up mt-2.5 max-w-md text-base leading-relaxed text-night/75 sm:text-[17px]">Still not sure? Our team answers on WhatsApp and phone during working hours.</p>

          {/* Aakhri qadam */}
          <div className="rv rv-up mt-6 rounded-[20px] bg-[linear-gradient(115deg,#2a1f38,#5a3048_60%,#8a3f2e)] p-6 text-white">
            <p className="font-wide text-2xl font-semibold leading-tight">Ready to look?</p>
            <p className="mt-2 text-[15px] text-white/85">Start with your city. It takes less than a minute.</p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link href="#hero-search" className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-600">
                <FontAwesomeIcon icon={faMagnifyingGlass} className="h-3.5 w-3.5" />
                Start searching
              </Link>
              <Link href="/map-search" className="inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-white ring-1 ring-white/30 transition-colors hover:bg-white hover:text-night">
                <FontAwesomeIcon icon={faMapLocationDot} className="h-3.5 w-3.5" />
                Search on map
              </Link>
              <Link href="/contact" className="px-2 text-sm font-semibold text-white underline decoration-white/30 underline-offset-4 hover:decoration-brand-400">
                Contact us
              </Link>
            </div>
          </div>
        </div>

        <div className="border-b border-night/15">
          {FAQS.map((f, i) => (
            <details key={f.q} style={{ "--i": i } as CSSProperties} className="rv rv-right faq group border-t border-night/15 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-left text-[17px] font-semibold sm:text-lg">
                {f.q}
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-1 ring-night/20 transition-[transform,background-color,color] group-open:rotate-45 group-open:bg-night group-open:text-white group-open:ring-night">
                  <FontAwesomeIcon icon={faPlus} className="h-3 w-3" />
                </span>
              </summary>
              <p className="-mt-1 max-w-xl pb-5 pr-12 text-[15px] leading-relaxed text-night/70">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}