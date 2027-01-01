// FILE PATH: features/home/components/TrustSection.tsx   (REPLACE)
// Dar se itminan: pehle kharidar ka asli dar (farzi file), phir hum kya karte hain.
// Laptop: baayen tasveer khari rehti hai, daayen baatein scroll hoti hain. Mobile: tasveer upar, baatein neeche.
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import InView from "./InView";
import { BTN_ORANGE, TITLE } from "./HomeUI";

const CHECKS = [
  { title: "We check the person", text: "The CNIC must match whoever posts the property. An agent must bring a signed letter from the owner." },
  { title: "We check the papers", text: "Registry, transfer letter or allotment letter. No papers, no Verified badge." },
  { title: "We keep checking", text: "If anyone reports a listing, we look at it again. Fake ones are removed." },
];

export default function TrustSection() {
  return (
    <section className="bg-ink text-white">
      <InView className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-24 lg:px-8 lg:py-24">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="rv rv-open relative aspect-[4/3] overflow-hidden rounded-lg sm:aspect-[16/10] lg:aspect-[4/5]">
            <Image src="/images/guide-1.jpg" alt="Checking the papers in front of the house" fill sizes="(max-width:1024px) 100vw, 45vw" className="drift object-cover" />
          </div>
        </div>

        <div className="lg:py-10">
          <h2 className={`rv rv-mask ${TITLE}`}>
            Worried about a <span className="text-brand-500">fake file?</span>
          </h2>
          <p className="rv mt-5 max-w-lg text-[18px] leading-relaxed text-white/80 lg:text-[20px]">You should be. That is why we look at every property before you do.</p>

          <dl className="mt-12 lg:mt-24">
            {CHECKS.map((c, i) => (
              <div key={c.title} className="py-8 lg:py-12" style={{ "--i": i } as CSSProperties}>
                <div aria-hidden="true" className="rv rv-draw -mt-8 mb-8 h-px bg-white/35 lg:-mt-12 lg:mb-12" />
                <dt className="rv font-wide text-[1.375rem] leading-tight lg:text-[1.75rem]">{c.title}</dt>
                <dd className="rv mt-3 max-w-lg text-[17px] leading-relaxed text-white/80 lg:text-[19px]">{c.text}</dd>
              </div>
            ))}
          </dl>

          <div className="rv flex flex-col items-start gap-5 border-t border-white/35 pt-8 sm:flex-row sm:items-center sm:justify-between lg:pt-12">
            <p className="max-w-xs text-[17px] leading-relaxed text-white/80">Still, always see the original papers yourself before you pay.</p>
            <Link href="/help" className={`${BTN_ORANGE} shrink-0`}>
              How to stay safe
            </Link>
          </div>
        </div>
      </InView>
    </section>
  );
}