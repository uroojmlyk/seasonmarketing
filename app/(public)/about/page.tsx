// FILE PATH: app/(public)/about/page.tsx   (REPLACE)
// About page.
// 1) Bari baat (sirf lafz) aur neeche poori chaurai ki tasveer   2) Kahani, aahista bare lafzon me
// 3) Aadha safed, aadha kaala: kya check karte hain aur kya nahi   4) 4 usool   5) Daftar (lib/constants/site.ts se)
// Asal team ki photos aur naam mil jayen to "Office" wale hisse me daal sakte hain.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import InView from "@/features/home/components/InView";
import { SITE } from "@/lib/constants/site";
import { SEASON } from "@/lib/constants/season";

export const metadata: Metadata = {
  title: "About Us | Season Marketing",
  description:
    "A trusted, transparent property marketplace for Pakistan. Learn how we check advertisers, moderate and label listings, and what we do not claim to verify.",
};

const PRINCIPLES = [
  { title: "Identity checks first", text: "Advertisers send identity and authority papers before they publish. We show the check status plainly." },
  { title: "No misleading labels", text: "Suspicious prices, unchecked accounts and paid placements are labelled clearly. No fake badges." },
  { title: "Direct contact, always", text: "You talk to the owner or agent directly. We do not hide contact details behind payments or call centres." },
  { title: "Real data, or none", text: "Area prices and trends appear only where real listings support them. We never make up numbers." },
];

const WE_CHECK = ["The advertiser's CNIC and identity", "Authority letter when an agent posts for an owner", "Listings for clear rule breaks and fake prices", "Every report from users, again and again"];
const WE_DONT = ["Legal ownership or title of the property", "Society NOC on behalf of the authority", "Payments between buyer and seller", "The final price you agree with the owner"];

export default function AboutPage() {
  const phone = SITE.phone.replace(/^\+92(\d{3})(\d{7})$/, "+92 $1 $2");
  return (
    <div className="bg-white">
      {/* ---------- Bari baat ---------- */}
      <header className="mx-auto max-w-7xl px-4 pb-10 pt-[112px] sm:px-6 lg:px-8 lg:pb-16 lg:pt-[168px]">
        <h1 className="font-wide text-[clamp(2.75rem,8.2vw,7.25rem)] leading-[0.94] text-ink">A property marketplace Pakistan can trust</h1>
        <div className="mt-8 flex flex-col gap-7 lg:mt-12 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-2xl text-[18px] leading-relaxed text-neutral-800 lg:text-[21px]">No fake prices. No hidden contact details. No misleading badges. Just clear listings and direct contact with real owners and agents.</p>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/properties" className="inline-flex h-14 items-center rounded-xl bg-brand-500 px-7 text-[17px] font-bold text-white transition-colors hover:bg-ink">
              Browse properties
            </Link>
            <Link href="/contact" className="inline-flex h-14 items-center rounded-xl border-2 border-ink px-7 text-[17px] font-bold text-ink transition-colors hover:bg-ink hover:text-white">
              Talk to our team
            </Link>
          </div>
        </div>
      </header>
      <div className="relative h-[46svh] min-h-[300px] overflow-hidden lg:h-[78svh]">
        <Image src="/images/hero/hero-margalla.jpg" alt="Centaurus towers and the Margalla hills in Islamabad" fill priority sizes="100vw" className="hero-drift object-cover object-[50%_45%]" />
      </div>

      <InView>
        {/* ---------- Kahani ---------- */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-36">
          <p className="rv max-w-6xl font-wide text-[1.75rem] leading-[1.18] text-ink sm:text-[2.5rem] lg:text-[3.5rem] lg:leading-[1.1]">
            Finding property in Pakistan often feels like a gamble. Duplicate listings, prices that are not real, and agents who will not share the exact location were normal.
          </p>
          <div className="mt-12 grid gap-10 lg:mt-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
            <div className="rv rv-open relative aspect-[4/5] overflow-hidden rounded-xl">
              <Image src="/images/office-team.jpg" alt="Season Marketing team in a meeting" fill sizes="(min-width: 1024px) 42vw, 100vw" className="object-cover" />
            </div>
            <div className="flex flex-col justify-between gap-10">
              <div className="space-y-6 text-[18px] leading-[1.7] text-neutral-800 lg:text-[20px]">
                <p>
                  The problem was never a lack of listings. It was a lack of <strong className="font-bold text-ink">trust</strong>.
                </p>
                <p>So we built a marketplace with identity checks for advertisers, moderated listings and public contact details. You see who you are dealing with before you call.</p>
                <p>We do not claim to check legal ownership. We give you the tools to contact people directly, check the papers yourself, and close the deal with confidence.</p>
              </div>
              <blockquote className="font-wide text-[1.875rem] leading-[1.1] text-brand-700 lg:text-[2.75rem]">We do not want to be the biggest. We want to be the one people actually trust.</blockquote>
            </div>
          </div>
        </section>

        {/* ---------- Kya check hota hai: do aadhe ---------- */}
        <section aria-label="What we check, and what we do not" className="lg:grid lg:grid-cols-2">
          {[
            { title: "We check", list: WE_CHECK, box: "bg-neutral-100 text-ink lg:pl-[max(2rem,calc((100vw/var(--z)-80rem)/2+2rem))] lg:pr-16", line: "border-neutral-400" },
            { title: "We do not check", list: WE_DONT, box: "bg-ink text-white lg:pr-[max(2rem,calc((100vw/var(--z)-80rem)/2+2rem))] lg:pl-16", line: "border-white/30" },
          ].map((b) => (
            <div key={b.title} className={`px-4 py-14 sm:px-6 lg:py-32 ${b.box}`}>
              <h2 className="font-wide text-[2.75rem] leading-none lg:text-[4rem]">{b.title}</h2>
              <ul className="mt-9 lg:mt-14">
                {b.list.map((x) => (
                  <li key={x} className={`border-t py-5 text-[18px] font-semibold leading-snug lg:text-[21px] ${b.line}`}>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
        <p className="mx-auto max-w-7xl px-4 pt-10 text-[17px] leading-relaxed text-neutral-800 sm:px-6 lg:px-8 lg:pt-14 lg:text-[19px]">Always visit the property and check the papers with a qualified lawyer before you pay anything.</p>

        {/* ---------- Usool ---------- */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-32">
          <h2 className="rv rv-mask font-wide text-[2.5rem] leading-[1.02] text-ink lg:text-[4.5rem]">What we stand for</h2>
          <ul className="mt-9 border-t-2 border-ink lg:mt-16">
            {PRINCIPLES.map((p) => (
              <li key={p.title} className="rv grid gap-2 border-b border-neutral-300 py-7 lg:grid-cols-2 lg:gap-16 lg:py-10">
                <h3 className="font-wide text-[1.625rem] leading-tight text-ink lg:text-[2.25rem]">{p.title}</h3>
                <p className="text-[17px] leading-relaxed text-neutral-800 lg:text-[19px]">{p.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Daftar ---------- */}
        <section className="relative isolate overflow-hidden bg-ink text-white">
          <Image src="/images/office-desk.jpg" alt="Season Marketing office" fill sizes="100vw" className="-z-20 object-cover object-[50%_45%]" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(8,9,13,0.95)_0%,rgba(8,9,13,0.84)_50%,rgba(8,9,13,0.3)_100%)]" />
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-36">
            <h2 className="max-w-2xl font-wide text-[2.5rem] leading-[1.02] lg:text-[4.5rem]">Visit or call our office</h2>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-white/90">{SEASON.legalName}. Our team answers on phone and WhatsApp during working hours.</p>
            <dl className="mt-10 grid max-w-3xl gap-x-12 gap-y-7 sm:grid-cols-2 lg:mt-14">
              {[
                { label: "Office", value: SITE.address },
                { label: "Phone and WhatsApp", value: phone, href: SITE.phoneHref },
                { label: "Email", value: SITE.email, href: `mailto:${SITE.email}` },
                { label: "Working hours", value: SITE.supportHours },
              ].map((r) => (
                <div key={r.label}>
                  <dt className="text-[16px] text-white/80">{r.label}</dt>
                  <dd className="mt-1 text-[19px] font-bold leading-snug">
                    {r.href ? (
                      <a href={r.href} className="underline decoration-brand-500 decoration-2 underline-offset-[6px] transition-colors hover:text-brand-400">
                        {r.value}
                      </a>
                    ) : (
                      r.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </InView>
    </div>
  );
}