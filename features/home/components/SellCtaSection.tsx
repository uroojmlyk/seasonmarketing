// FILE PATH: features/home/components/SellCtaSection.tsx   (REPLACE)
// Owners aur agents ke liye: orange band. Left text + 2 buttons, right photo.
// Mobile par photo upar chhoti, text neeche.
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faPlus, faUserTie } from "@fortawesome/free-solid-svg-icons";
import { FadeIn } from "./HomeUI";

const POINTS = ["Free to post your property", "Buyers contact you on WhatsApp", "Verified badge gets more calls", "Track views and enquiries"];

export default function SellCtaSection() {
  return (
    <section className="relative overflow-hidden bg-brand-500 text-white">
      <div aria-hidden="true" className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-20">
        <FadeIn>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/80">For owners and agents</p>
          <h2 className="mt-2.5 font-display text-[1.75rem] font-bold leading-[1.12] tracking-[-0.02em] sm:text-[2.125rem] lg:text-[2.5rem]">
            Sell or rent out, faster.
          </h2>
          <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/85 sm:text-base">
            Post in about 5 minutes. Our team checks your papers once, and buyers see you as Verified.
          </p>
          <ul className="mt-6 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-2.5 text-sm font-medium">
                <FontAwesomeIcon icon={faCircleCheck} className="h-4 w-4 shrink-0 text-ink" />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/dashboard/listings/new" className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-white hover:bg-neutral-800">
              <FontAwesomeIcon icon={faPlus} className="h-3.5 w-3.5" />
              Post a property
            </Link>
            <Link href="/register?role=agent" className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-ink hover:bg-neutral-100">
              <FontAwesomeIcon icon={faUserTie} className="h-3.5 w-3.5 text-brand-500" />
              Join as an agent
            </Link>
          </div>
        </FadeIn>
        <div className="relative order-first aspect-[16/9] overflow-hidden rounded-2xl ring-1 ring-black/10 lg:order-last lg:aspect-[5/4]">
          <Image src="/images/office-team.jpg" alt="Property owner meeting a buyer" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
        </div>
      </div>
    </section>
  );
}