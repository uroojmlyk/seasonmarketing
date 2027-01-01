// FILE PATH: app/(public)/about/page.tsx   (REPLACE)
// About page.
// 1) Hum kaun hain + team ki tasveer   2) Kya check karte hain aur kya nahi (do saaf listen)
// 3) 4 usool   4) Daftar: tasveer, pata, phone (lib/constants/site.ts se)
// Asal team ki photos aur naam mil jayen to "Office" wale hisse me daal sakte hain.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { btnMain, chipGlass, h2, h3, pageBg, panel, PhotoTop, text, wrap } from "@/components/ui/PageKit";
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
    <div className={pageBg}>
      <PhotoTop image="/images/hero/hero-margalla.jpg" position="50% 45%" title="A property marketplace Pakistan can trust" text="No fake prices. No hidden contact details. Just clear listings and direct contact with real owners and agents.">
        <div className="mt-5 flex flex-wrap gap-2 lg:mt-7">
          <Link href="/properties" className={btnMain}>
            Browse properties
          </Link>
          <Link href="/contact" className={chipGlass(false).replace("h-11", "h-12")}>
            Talk to our team
          </Link>
        </div>
      </PhotoTop>

        {/* ---------- Kahani ---------- */}
        <section className={`${wrap} grid gap-7 py-10 lg:grid-cols-2 lg:items-center lg:gap-14 lg:py-16`}>
          <div className="relative aspect-[16/11] overflow-hidden rounded-2xl bg-neutral-200">
            <Image src="/images/office-team.jpg" alt="Season Marketing team in a meeting" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-[50%_60%]" />
          </div>
          <div>
            <h2 className={h2}>Why we started</h2>
            <div className={`mt-3 space-y-3.5 ${text}`}>
              <p>Finding property in Pakistan often feels like a gamble. Duplicate listings, prices that are not real, and agents who will not share the exact location were normal.</p>
              <p>So we built a marketplace with identity checks for advertisers, moderated listings and public contact details. You see who you are dealing with before you call.</p>
              <p className="border-l-4 border-brand-500 pl-4 text-[18px] font-bold leading-snug text-ink lg:text-[20px]">We do not want to be the biggest. We want to be the one people actually trust.</p>
            </div>
          </div>
        </section>

        {/* ---------- Kya check hota hai: do aadhe ---------- */}
        <section aria-label="What we check, and what we do not" className="lg:grid lg:grid-cols-2">
          {[
            { title: "We check", list: WE_CHECK, box: "bg-brand-50 text-ink lg:pl-[max(2rem,calc((100vw/var(--z)-80rem)/2+2rem))] lg:pr-16", line: "border-brand-200" },
            { title: "We do not check", list: WE_DONT, box: "bg-ink text-white lg:pr-[max(2rem,calc((100vw/var(--z)-80rem)/2+2rem))] lg:pl-16", line: "border-white/30" },
          ].map((b) => (
            <div key={b.title} className={`px-4 py-10 sm:px-6 lg:py-16 ${b.box}`}>
              <h2 className="font-wide text-[1.5rem] leading-[1.15] sm:text-[1.875rem] lg:text-[2.25rem]">{b.title}</h2>
              <ul className="mt-4 lg:mt-6">
                {b.list.map((x) => (
                  <li key={x} className={`border-t py-3.5 text-[16px] font-semibold leading-snug first:border-0 lg:text-[18px] ${b.line}`}>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
        <p className="mx-auto max-w-7xl px-4 pt-7 text-[16px] leading-relaxed text-neutral-800 sm:px-6 lg:px-8 lg:text-[17px]">Always visit the property and check the papers with a qualified lawyer before you pay anything.</p>

        {/* ---------- Usool ---------- */}
        <section className={`${wrap} py-12 lg:py-16`}>
          <h2 className={h2}>What we stand for</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:mt-5 lg:gap-5">
            {PRINCIPLES.map((p) => (
              <li key={p.title} className={`${panel} p-5 sm:p-7`}>
                <h3 className={h3}>{p.title}</h3>
                <p className={`mt-1.5 ${text}`}>{p.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Daftar ---------- */}
        <section className="relative isolate overflow-hidden bg-ink text-white">
          <Image src="/images/office-desk.jpg" alt="Season Marketing office" fill sizes="100vw" className="-z-20 object-cover object-[50%_45%]" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(8,9,13,0.95)_0%,rgba(8,9,13,0.84)_50%,rgba(8,9,13,0.3)_100%)]" />
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
            <h2 className="font-wide text-[1.5rem] leading-[1.15] sm:text-[1.875rem] lg:text-[2.25rem]">Visit or call our office</h2>
            <p className="mt-2 max-w-xl text-[16px] leading-relaxed text-white/90">{SEASON.legalName}. Our team answers on phone and WhatsApp during working hours.</p>
            <dl className="mt-6 grid max-w-3xl gap-x-12 gap-y-5 sm:grid-cols-2 lg:mt-8">
              {[
                { label: "Office", value: SITE.address },
                { label: "Phone and WhatsApp", value: phone, href: SITE.phoneHref },
                { label: "Email", value: SITE.email, href: `mailto:${SITE.email}` },
                { label: "Working hours", value: SITE.supportHours },
              ].map((r) => (
                <div key={r.label}>
                  <dt className="text-[16px] text-white/80">{r.label}</dt>
                  <dd className="mt-1 text-[17px] font-bold leading-snug">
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
    </div>
  );
}