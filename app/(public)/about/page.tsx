// FILE PATH: app/(public)/about/page.tsx   (FINAL)
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShieldHalved,
  faEye,
  faHandshake,
  faChartLine,
  faQuoteLeft,
  faArrowRight,
  faEnvelope,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";

export const metadata: Metadata = {
  title: "About Us | Season Marketing",
  description:
    "A trusted, transparent property marketplace for Pakistan. Learn how we verify, moderate, and label listings — and what we don't claim to verify.",
};

const PRINCIPLES = [
  {
    icon: faShieldHalved,
    title: "Identity checks first",
    desc: "Advertisers submit identity and authority evidence before publishing. Verification status is shown plainly.",
  },
  {
    icon: faEye,
    title: "No misleading labels",
    desc: "Suspicious prices, unverified accounts and paid placements are labelled clearly. No fake badges.",
  },
  {
    icon: faHandshake,
    title: "Direct contact, always",
    desc: "Contact details are part of the public listing. We don't hide them behind paywalls or call centers.",
  },
  {
    icon: faChartLine,
    title: "Real data, or none",
    desc: "Area pages and price trends are only shown where listing data supports them. No fabricated stats.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F8F7F5]">
      
      <main className="mx-auto max-w-[1400px] px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          
          {/* =========================================
              LEFT COLUMN (8/12)
              ========================================= */}
          <div className="flex flex-col gap-6 lg:col-span-8">
            
            {/* --- HERO SECTION --- */}
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-neutral-900 sm:aspect-[16/9] lg:aspect-[2/1]">
              <Image
                src="/images/about-hero.jpg" // ✅ Slash added back (required by Next.js)
                alt="Season Marketing Office"
                fill
                priority
                className="object-cover opacity-90"
                sizes="(max-width: 1024px) 100vw, 66vw"
              />
              
              <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />
              
              <div className="absolute inset-0 flex flex-col justify-center p-8 sm:p-12 lg:p-16">
                <div className="mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                  About Us
                </div>
                
                <h1 className="max-w-lg text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
                  We Build Your <br className="hidden sm:block" />
                  Dream Property.
                </h1>
                
                <p className="mt-6 max-w-md text-sm leading-relaxed text-neutral-300 sm:text-base">
                  A trusted, transparent property marketplace for Pakistan. No fake prices. No hidden contact details. No misleading badges.
                </p>
              </div>
            </div>

            {/* --- OUR STORY SECTION --- */}
            <div className="rounded-3xl bg-white p-8 sm:p-10 lg:p-12">
              <div className="flex items-center gap-3 mb-8">
                <span className="h-[2px] w-12 bg-brand-500" />
                <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">
                  Our Story
                </h2>
              </div>
              
              <h3 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl lg:text-4xl">
                We noticed the market was broken. <br className="hidden sm:block"/> So we fixed it.
              </h3>
              
              <div className="mt-8 grid gap-8 sm:grid-cols-2">
                <div className="space-y-4 text-[15px] leading-relaxed text-neutral-600">
                  <p>
                    Finding a property in Pakistan often feels like a gamble. Duplicate listings, fake prices, and agents who refuse to share exact locations were the norm. 
                  </p>
                  <p>
                    We realized the problem wasn't a lack of listings — it was a lack of <strong className="font-semibold text-ink">trust and transparency</strong>. 
                  </p>
                </div>
                <div className="space-y-4 text-[15px] leading-relaxed text-neutral-600">
                  <p>
                    So we built a platform with strict identity checks, moderated listings, and public contact details. 
                  </p>
                  <p>
                    We don't claim to verify legal ownership. We give you the tools to connect directly, verify documents yourself, and close the deal with confidence.
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* =========================================
              RIGHT COLUMN (4/12) - Masonry Grid
              ========================================= */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-4 content-start">
            
            {/* Wide Landscape Image */}
            <div className="relative col-span-2 aspect-[16/10] overflow-hidden rounded-3xl bg-neutral-200">
              <Image
                src="/images/office-desk.jpg" // ✅ Slash added back
                alt="Team working"
                fill
                className="object-cover grayscale hover:grayscale-0 transition-all duration-700"
                sizes="(max-width: 1024px) 100vw, 33vw"
              />
            </div>

            {/* Portrait Image 1 */}
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-neutral-200 group">
              <Image
                src="/images/team-1.jpg" // ✅ Slash added back
                alt="Team Member"
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 1024px) 50vw, 16vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="absolute bottom-4 left-4 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <p className="text-sm font-bold">Ahmed Raza</p>
                <p className="text-[11px] text-neutral-300 uppercase tracking-wider">CEO</p>
              </div>
            </div>

            {/* Portrait Image 2 */}
            <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-neutral-200 group">
              <Image
                src="/images/team-2.jpg" // ✅ Slash added back
                alt="Team Member"
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="(max-width: 1024px) 50vw, 16vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              <div className="absolute bottom-4 left-4 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <p className="text-sm font-bold">Sara Malik</p>
                <p className="text-[11px] text-neutral-300 uppercase tracking-wider">CTO</p>
              </div>
            </div>

            {/* Wide Image 2 */}
            <div className="relative col-span-2 aspect-[4/3] overflow-hidden rounded-3xl bg-neutral-200">
              <Image
                src="/images/office-team.jpg" // ✅ Slash added back
                alt="Season Marketing Team"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 33vw"
              />
            </div>

            {/* Quote Block */}
            <div className="col-span-2 rounded-3xl bg-ink p-8 text-white flex flex-col justify-center relative overflow-hidden">
               <div className="absolute -right-4 -top-4 text-white/5">
                  <FontAwesomeIcon icon={faQuoteLeft} className="h-32 w-32" />
               </div>
               <FontAwesomeIcon icon={faQuoteLeft} className="h-6 w-6 text-brand-500 mb-4 relative z-10" />
               <p className="text-base font-bold leading-relaxed relative z-10">
                 "We don't want to be the biggest. We want to be the one people actually trust."
               </p>
               <p className="mt-4 text-xs text-neutral-400 relative z-10">
                 — The Season Marketing Team
               </p>
            </div>

          </div>

        </div>

        {/* =========================================
            DISCLAIMER (Full Width)
            ========================================= */}
        <div className="mt-8 rounded-3xl border border-neutral-200 bg-white p-8 sm:p-10">
          <div className="flex items-start gap-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-neutral-100 text-ink">
              <FontAwesomeIcon icon={faTriangleExclamation} className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-ink">What we check — and what we don't</h2>
              <p className="mt-3 max-w-5xl text-[15px] leading-relaxed text-neutral-600">
                We verify advertiser identity and authority, review listings for obvious violations, and label suspicious content clearly. We do <strong className="font-semibold text-ink">not verify property titles or legal ownership</strong>. Always inspect the property in person and check the documents with a qualified lawyer before any payment.
              </p>
            </div>
          </div>
        </div>

        {/* =========================================
            PRINCIPLES GRID
            ========================================= */}
        <div className="mt-20">
          <div className="flex items-center gap-3 mb-10">
            <span className="h-[2px] w-12 bg-brand-500" />
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">
              What we stand for
            </h2>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="rounded-3xl border border-neutral-200 bg-white p-8 transition-colors duration-300 hover:border-brand-300">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                  <FontAwesomeIcon icon={p.icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-6 text-lg font-bold text-ink">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* =========================================
            FINAL CTA
            ========================================= */}
        <div className="mt-20 rounded-[2rem] bg-ink px-6 py-16 text-center sm:px-12 sm:py-20 relative overflow-hidden">
           <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-brand-500/10 blur-[100px] rounded-full pointer-events-none" />
          
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl relative z-10">
            Ready to find your next home?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-neutral-400 relative z-10">
            Browse listings across Pakistan, or reach out if you have a question about verification, safety, or the platform.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4 relative z-10">
            <Link
              href="/properties"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-8 text-sm font-bold text-white transition hover:bg-brand-600"
            >
              Browse Properties
              <FontAwesomeIcon icon={faArrowRight} className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/20 bg-transparent px-8 text-sm font-bold text-white transition hover:bg-white/10"
            >
              <FontAwesomeIcon icon={faEnvelope} className="h-4 w-4" />
              Contact Team
            </Link>
          </div>
        </div>

      </main>
    </div>
  );
}