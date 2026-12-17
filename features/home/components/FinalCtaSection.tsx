// FILE PATH: features/home/components/FinalCtaSection.tsx   (NEW)
// Page ka aakhri qadam: wapas search par ya map par.
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass, faMapLocationDot } from "@fortawesome/free-solid-svg-icons";

export default function FinalCtaSection() {
  return (
    <section className="bg-white pb-20 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[28px] bg-brand-500 px-6 py-14 text-white sm:px-12 sm:py-16 lg:px-16">
        <div aria-hidden="true" className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-white/10" />
        <div aria-hidden="true" className="absolute -bottom-32 right-32 h-72 w-72 rounded-full bg-black/10" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-[2rem] font-extrabold leading-[1.05] tracking-[-0.025em] sm:text-[2.75rem]">Ready to find your place?</h2>
            <p className="mt-3 text-[17px] leading-relaxed text-white/85">Start with your city. It takes less than a minute.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="#hero-search" className="inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-semibold text-white hover:bg-neutral-800">
              <FontAwesomeIcon icon={faMagnifyingGlass} className="h-4 w-4" />
              Start searching
            </Link>
            <Link href="/map-search" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-ink hover:bg-neutral-100">
              <FontAwesomeIcon icon={faMapLocationDot} className="h-4 w-4 text-brand-500" />
              Search on map
            </Link>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}