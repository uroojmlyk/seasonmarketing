// FILE PATH: features/home/components/SellCtaSection.tsx   (REPLACE)
// Owners aur agents ke liye. Poori chaurai ki asli tasveer (Season Marketing ka office),
// upar baayen text aur 2 buttons. Pehle wala saada orange patta hata diya.
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faPlus } from "@fortawesome/free-solid-svg-icons";

import InView from "./InView";
import { TITLE } from "./HomeUI";

const POINTS = ["Free to post your property", "Buyers reach you on WhatsApp", "Verified badge gets more calls", "See views and enquiries in your dashboard"];

export default function SellCtaSection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#8f3600] text-white">
      <Image src="/images/about-hero.jpg" alt="" fill sizes="100vw" className="sell-pan -z-20 object-cover object-[70%_40%]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(143,54,0,0.98)_0%,rgba(160,62,0,0.93)_36%,rgba(180,72,0,0.45)_68%,rgba(180,72,0,0.12)_100%)]" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#8f3600]/70 lg:hidden" />

      <InView className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
        <div className="max-w-xl">
          <h2 className={`rv rv-title ${TITLE}`}>Selling or renting out?</h2>
          <p className="rv rv-up mt-2.5 text-base leading-relaxed text-white/90 sm:text-[17px]">
            Post your property in about five minutes. Once our team has checked your papers, buyers see a Verified badge on your listing.
          </p>
          <ul className="mt-5 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {POINTS.map((p, i) => (
              <li key={p} style={{ "--i": i + 1 } as CSSProperties} className="rv rv-left flex items-start gap-2.5 text-[15px]">
                <FontAwesomeIcon icon={faCircleCheck} className="mt-1 h-3.5 w-3.5 shrink-0 text-[#ffd3ad]" />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href="/dashboard/listings/new" className="inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-6 text-[15px] font-semibold text-[#8f3600] transition-colors hover:bg-night hover:text-white">
              <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" />
              Post a property
            </Link>
            <Link href="/register?role=agent" className="inline-flex h-12 items-center rounded-full px-6 text-[15px] font-semibold text-white ring-1 ring-white/60 transition-colors hover:bg-white hover:text-night">
              Join as an agent
            </Link>
          </div>
        </div>
      </InView>
    </section>
  );
}