// FILE PATH: features/home/components/FaqSection.tsx   (REPLACE)
// Aam sawal. Jawab na mile to seedha WhatsApp.
// <details> use kiya: koi JavaScript nahi, keyboard friendly.
// (Alag FinalCtaSection ab zaroori nahi.)
import type { CSSProperties } from "react";
import Image from "next/image";
import { SITE } from "@/lib/constants/site";
import { whatsappLink } from "@/lib/constants/season";
import { BTN, BTN_ORANGE, Section, TITLE } from "./HomeUI";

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
    <Section tone="stone">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        {/* Asli insaan se baat: tasveer ke upar */}
        <div className="rv rv-open relative flex min-h-[440px] flex-col justify-end overflow-hidden rounded-lg bg-ink text-white lg:min-h-[640px]">
          <Image src="/images/team-1.jpg" alt="Our team at work" fill sizes="(max-width:1024px) 100vw, 40vw" className="drift object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,10,10,0.94)_10%,rgba(10,10,10,0.5)_50%,rgba(10,10,10,0.05)_85%)]" />
          <div className="relative p-6 lg:p-9">
            <p className="text-balance font-wide text-[2rem] leading-[1.05] lg:text-[2.75rem]">Ask a person, not a robot.</p>
            <p className="mt-3 text-[17px] text-white/85">{SITE.supportHours.replace(" (PKT)", "")}</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <a href={whatsappLink("Hello, I have a question.")} target="_blank" rel="noopener noreferrer" className={BTN_ORANGE}>
                Ask on WhatsApp
              </a>
              <a href={SITE.phoneHref} className={`${BTN} border border-white/60 text-white hover:bg-white hover:text-ink`}>
                Call us
              </a>
            </div>
          </div>
        </div>

        <div className="lg:py-4">
          <h2 className={`rv rv-mask ${TITLE}`}>Before you start</h2>
          <div className="mt-8 lg:mt-12">
            {FAQS.map((f, i) => (
              <details key={f.q} open={i === 0} name="home-faq" style={{ "--i": i } as CSSProperties} className="rv faq group border-t border-neutral-400 last:border-b [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-[18px] font-bold leading-snug transition-colors hover:text-brand-700 lg:py-6 lg:text-[21px]">
                  {f.q}
                  <span aria-hidden="true" className="relative h-4 w-4 shrink-0">
                    <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-ink" />
                    <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rotate-90 bg-ink transition-transform duration-300 group-open:rotate-0" />
                  </span>
                </summary>
                <p className="max-w-xl pb-7 pr-10 text-[17px] leading-relaxed text-neutral-700">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}