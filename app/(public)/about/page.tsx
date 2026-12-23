// FILE PATH: app/(public)/about/page.tsx   (REPLACE)
// About page. Header (PageHero) ke daayen daftar ki tasveer.
// 1) Hamari kahani   2) Hum kya check karte hain aur kya nahi (do saaf listen)
// 3) Hamare 4 usool   4) Daftar: pata, phone, waqt (lib/constants/site.ts se)   5) Aakhri qadam
// Pehle yahan do naam (CEO / CTO) stock photos ke sath the jo kisi asal shakhs ke nahi lagte the, is liye hata diye.
// Asal team ki photos aur naam mil jayen to "Office" wale hisse me daal sakte hain.
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faChartLine,
  faCircleCheck,
  faCircleXmark,
  faClock,
  faEnvelope,
  faEye,
  faHandshake,
  faLocationDot,
  faPhone,
  faShieldHalved,
} from "@fortawesome/free-solid-svg-icons";
import PageHero from "@/components/ui/PageHero";
import InView from "@/features/home/components/InView";
import { SITE } from "@/lib/constants/site";
import { SEASON } from "@/lib/constants/season";

export const metadata: Metadata = {
  title: "About Us | Season Marketing",
  description:
    "A trusted, transparent property marketplace for Pakistan. Learn how we check advertisers, moderate and label listings, and what we do not claim to verify.",
};

const PRINCIPLES = [
  { icon: faShieldHalved, title: "Identity checks first", text: "Advertisers send identity and authority papers before they publish. We show the check status plainly." },
  { icon: faEye, title: "No misleading labels", text: "Suspicious prices, unchecked accounts and paid placements are labelled clearly. No fake badges." },
  { icon: faHandshake, title: "Direct contact, always", text: "You talk to the owner or agent directly. We do not hide contact details behind payments or call centres." },
  { icon: faChartLine, title: "Real data, or none", text: "Area prices and trends appear only where real listings support them. We never make up numbers." },
];

const WE_CHECK = ["The advertiser's CNIC and identity", "Authority letter when an agent posts for an owner", "Listings for clear rule breaks and fake prices", "Every report from users, again and again"];
const WE_DONT = ["Legal ownership or title of the property", "Society NOC on behalf of the authority", "Payments between buyer and seller", "The final price you agree with the owner"];

const SUB = "font-wide text-[1.75rem] font-semibold leading-[1.08] sm:text-[2.2rem]";

export default function AboutPage() {
  const phone = SITE.phone.replace(/^\+92(\d{3})(\d{7})$/, "+92 $1 $2");
  return (
    <div className="min-h-screen bg-[#fffaf4]">
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "About us" }]}
        title="A property marketplace Pakistan can trust"
        text="No fake prices. No hidden contact details. No misleading badges. Just clear listings and direct contact with real owners and agents."
        aside={
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-white/20">
            <Image src="/images/about-hero.jpg" alt="Season Marketing office reception" fill priority sizes="420px" className="object-cover" />
          </div>
        }
      >
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/properties" className="inline-flex h-12 items-center gap-2 rounded-full bg-brand-500 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-brand-600">
            Browse properties
            <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
          </Link>
          <Link href="/contact" className="inline-flex h-12 items-center rounded-full px-6 text-[15px] font-semibold text-white ring-1 ring-white/40 transition-colors hover:bg-white hover:text-night">
            Talk to our team
          </Link>
        </div>
      </PageHero>

      <InView>
        {/* ---------- Kahani ---------- */}
        <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.1fr] lg:gap-16 lg:px-8 lg:py-20">
          <div>
            <h2 className={`rv rv-title ${SUB} text-night`}>We saw what was broken, and built something better</h2>
            <div className="rv rv-up relative mt-7 hidden aspect-[16/10] overflow-hidden rounded-2xl lg:block" style={{ "--i": 2 } as CSSProperties}>
              <Image src="/images/office-team.jpg" alt="Season Marketing team in a meeting" fill sizes="45vw" className="object-cover" />
            </div>
          </div>
          <div className="space-y-5 text-[16.5px] leading-relaxed text-night/80">
            <p className="rv rv-up" style={{ "--i": 1 } as CSSProperties}>
              Finding property in Pakistan often feels like a gamble. Duplicate listings, prices that are not real, and agents who will not share the exact location were normal.
            </p>
            <p className="rv rv-up" style={{ "--i": 2 } as CSSProperties}>
              The problem was never a lack of listings. It was a lack of <strong className="font-semibold text-night">trust</strong>.
            </p>
            <p className="rv rv-up" style={{ "--i": 3 } as CSSProperties}>
              So we built a marketplace with identity checks for advertisers, moderated listings and public contact details. You see who you are dealing with before you call.
            </p>
            <p className="rv rv-up" style={{ "--i": 4 } as CSSProperties}>
              We do not claim to check legal ownership. We give you the tools to contact people directly, check the papers yourself, and close the deal with confidence.
            </p>
            <blockquote className="rv rv-left border-l-4 border-brand-500 pl-5 font-wide text-[1.25rem] font-semibold leading-snug text-night" style={{ "--i": 5 } as CSSProperties}>
              We do not want to be the biggest. We want to be the one people actually trust.
            </blockquote>
          </div>
        </section>

        {/* ---------- Kya check hota hai ---------- */}
        <section className="bg-[#0f3b2f] text-white">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
            <h2 className={`rv rv-title ${SUB} max-w-2xl`}>What we check, and what we do not</h2>
            <p className="rv rv-up mt-3 max-w-2xl text-[16.5px] text-white/85" style={{ "--i": 1 } as CSSProperties}>
              Always visit the property and check the papers with a qualified lawyer before you pay anything.
            </p>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {[
                { title: "We check", list: WE_CHECK, icon: faCircleCheck, tone: "text-emerald-300" },
                { title: "We do not check", list: WE_DONT, icon: faCircleXmark, tone: "text-[#ffb38a]" },
              ].map((b, k) => (
                <div key={b.title} className="rv rv-up rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/15 sm:p-7" style={{ "--i": 2 + k } as CSSProperties}>
                  <h3 className="text-[1.15rem] font-bold">{b.title}</h3>
                  <ul className="mt-4 space-y-3">
                    {b.list.map((x) => (
                      <li key={x} className="flex items-start gap-3 text-[15.5px] text-white/90">
                        <FontAwesomeIcon icon={b.icon} className={`mt-1 h-4 w-4 shrink-0 ${b.tone}`} />
                        {x}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Usool ---------- */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <h2 className={`rv rv-title ${SUB} text-night`}>What we stand for</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((p, i) => (
              <div key={p.title} className="rv rv-up rounded-2xl bg-white p-6 ring-1 ring-night/10" style={{ "--i": i + 1 } as CSSProperties}>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#ffe8d2] text-[#c24d00]">
                  <FontAwesomeIcon icon={p.icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-[1.1rem] font-bold text-night">{p.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-night/75">{p.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Daftar ---------- */}
        <section className="bg-[#dfecf1]">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-14 lg:px-8 lg:py-20">
            <div className="rv rv-unveil relative aspect-[16/10] overflow-hidden rounded-2xl">
              <Image src="/images/office-desk.jpg" alt="Season Marketing office" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            </div>
            <div>
              <h2 className={`rv rv-title ${SUB} text-night`}>Visit or call our office</h2>
              <p className="rv rv-up mt-3 text-[16.5px] text-night/80" style={{ "--i": 1 } as CSSProperties}>
                {SEASON.legalName}. Our team answers on phone and WhatsApp during working hours.
              </p>
              <ul className="mt-6 space-y-4">
                {[
                  { icon: faLocationDot, label: "Office", value: SITE.address },
                  { icon: faPhone, label: "Phone and WhatsApp", value: phone, href: SITE.phoneHref },
                  { icon: faEnvelope, label: "Email", value: SITE.email, href: `mailto:${SITE.email}` },
                  { icon: faClock, label: "Working hours", value: SITE.supportHours },
                ].map((r, i) => (
                  <li key={r.label} className="rv rv-left flex items-start gap-4" style={{ "--i": i + 2 } as CSSProperties}>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-brand-600">
                      <FontAwesomeIcon icon={r.icon} className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-[13.5px] text-night/65">{r.label}</span>
                      {r.href ? (
                        <a href={r.href} className="text-[16px] font-semibold text-night underline decoration-night/25 underline-offset-4 hover:decoration-brand-500">
                          {r.value}
                        </a>
                      ) : (
                        <span className="text-[16px] font-semibold text-night">{r.value}</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ---------- Aakhri qadam ---------- */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <div className="rv rv-up flex flex-col gap-6 rounded-3xl bg-[linear-gradient(115deg,#241b31_0%,#43284a_50%,#7c3a2c_100%)] p-7 text-white sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="font-wide text-[1.6rem] font-semibold leading-tight sm:text-[2rem]">Ready to find your next home?</h2>
              <p className="mt-2 text-[16px] text-white/85">Browse listings across Pakistan, or ask us anything about checks, safety or the website.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/properties" className="inline-flex h-12 items-center gap-2 rounded-full bg-brand-500 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-brand-600">
                Browse properties
                <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
              </Link>
              <Link href="/contact" className="inline-flex h-12 items-center rounded-full px-6 text-[15px] font-semibold text-white ring-1 ring-white/40 transition-colors hover:bg-white hover:text-night">
                Contact us
              </Link>
            </div>
          </div>
        </section>
      </InView>
    </div>
  );
}