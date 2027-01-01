// FILE PATH: app/(public)/advertise/page.tsx   (REPLACE)
// Advertise page:
// 1) Chhota header aur namoona: search me aap ki listing sab se upar   2) 3 jaghen, har ek me "Ask the price" button
// 3) Developers aur builders   4) 3 qadam aur sawal
// Master Specification: har paid placement par "Promoted" likha hona zaroori hai.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { btnMain, btnSoft, h2, h3, pageBg, panel, text, textLink, wrap } from "@/components/ui/PageKit";
import { SERVICES_NEEDED } from "@/lib/constants/registration-forms";
import { whatsappLink } from "@/lib/constants/season";

export const metadata: Metadata = {
  title: "Advertise on Season Marketing",
  description: "Promote a listing, your agency or a whole project to buyers and tenants across Pakistan.",
};

type Where = "listing" | "agency" | "locality";

const PLACEMENTS: { id: Where; title: string; who: string; text: string; points: string[] }[] = [
  {
    id: "listing",
    title: "Featured listing",
    who: "For owners and agents",
    text: "Your property sits above the normal results when people search, and in the Featured section on the home page.",
    points: ["Top of search results", "Featured section on the home page", "Orange pin on the map"],
  },
  {
    id: "agency",
    title: "Agency spotlight",
    who: "For agents and agencies",
    text: "Your profile comes first in the directory for the cities and property types you work in.",
    points: ["Top of the Agents and Agencies pages", "You choose the city and speciality", "Direct contact button"],
  },
  {
    id: "locality",
    title: "Locality sponsorship",
    who: "For agencies and developers",
    text: "Your name is the first one people see when they browse an area such as DHA, Gulberg or F-10.",
    points: ["Locality cards on the home page", "Highlighted in map search", "One sponsor per locality"],
  },
];

const SERVICE_TEXT: Record<(typeof SERVICES_NEEDED)[number], string> = {
  "Project marketing": "A project page with your unit types, brochure and payment plan.",
  "Dealer network & sales": "Your project shared with registered dealers and agents.",
  "Digital campaigns": "Social media and search ads that lead to your project.",
  "Overseas sales": "Material and follow-up for Pakistanis buying from abroad.",
  "Booking management": "Enquiries and bookings tracked in one place.",
  "Project landing page": "A separate page for one project, with its own enquiry form.",
};

const STEPS = [
  { title: "Choose a placement", text: "Pick a listing, your profile, a locality, or project marketing." },
  { title: "Send us the details", text: "Tell us your city, budget and dates. We reply with a quote." },
  { title: "Your ad goes live", text: "It carries a Promoted label, so buyers know it is paid." },
];

const FAQ = [
  { q: "How much does it cost?", a: "It depends on the placement, city and number of days. Send us those three things and we will share a quote before you pay anything." },
  { q: "Will people know it is an ad?", a: "Yes. Every paid placement carries a Promoted label. We do not mix paid and normal results without saying so." },
  { q: "Do I need an account?", a: "You need one to post a listing. You can register as an owner, agent, agency or developer, and registration is free." },
];

const quote = (what: string) => whatsappLink(`Hi Season Marketing, I want a quote for: ${what}.`);

/** Namoona: search ki list me jagah kaise dikhti hai (asli listings nahi) */
const SAMPLE = [
  { src: "/images/upper-portion-2.jpg", price: "Your property", place: "Your city", top: true },
  { src: "/images/house-7.jpg", price: "Another house", place: "Same area" },
  { src: "/images/house-6.jpg", price: "Another house", place: "Same area" },
];

export default function AdvertisePage() {
  return (
    <div className={pageBg}>
      <header className="bg-ink text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-9 pt-[94px] sm:px-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-16 lg:px-8 lg:pb-14 lg:pt-[130px]">
          <div>
            <h1 className="font-wide text-[2rem] leading-[1.08] sm:text-[2.5rem] lg:text-[3.25rem]">Be the first one they see</h1>
            <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-white/95 lg:text-[18px]">Promote one listing, your agency or a whole project. Tell us your city and budget, and we send you a price.</p>
            <a href={quote("advertising")} target="_blank" rel="noopener noreferrer" className={`${btnMain} mt-6 max-sm:w-full`}>
              Get a price on WhatsApp
            </a>
          </div>
          <figure>
            <ul className="space-y-2.5">
              {SAMPLE.map((x, i) => (
                <li key={i} className={`flex items-center gap-4 rounded-xl ${x.top ? "ad-first bg-white p-3 text-ink sm:p-4 " : "bg-white/[0.07] p-3 text-white/80"}`}>
                  <span className={`relative shrink-0 overflow-hidden rounded-lg ${x.top ? "h-24 w-28 sm:h-28 sm:w-36" : "h-16 w-20 opacity-60"}`}>
                    <Image src={x.src} alt="" fill sizes="180px" className="object-cover" />
                  </span>
                  <span className="min-w-0">
                    {x.top && <span className="mb-2 inline-block rounded-md bg-brand-500 px-2.5 py-1 text-[14px] font-bold text-white">Promoted</span>}
                    <span className={`block leading-tight ${x.top ? "font-wide text-[1.25rem] sm:text-[1.5rem]" : "text-[16px] font-bold"}`}>{x.price}</span>
                    <span className="mt-1 block text-[15px]">{x.place}</span>
                  </span>
                </li>
              ))}
            </ul>
            <figcaption className="mt-3 text-[15px] text-white/80">How your listing looks in search</figcaption>
          </figure>
        </div>
      </header>
      <style>{`
        @keyframes ad-first { from { transform: translateY(112%) scale(.9); } to { transform: none; } }
        @media (prefers-reduced-motion: no-preference) { .ad-first { animation: ad-first 1.1s cubic-bezier(.22,1,.3,1) .7s both; } }
      `}</style>

      <div className={`${wrap} py-10 lg:py-16`}>
        {/* ---------- 3 jaghen ---------- */}
        <h2 className={h2}>Choose where you want to show</h2>
        <div className="mt-4 grid gap-4 lg:mt-5 lg:grid-cols-3 lg:gap-5">
          {PLACEMENTS.map((p) => (
            <article key={p.id} className={`${panel} flex flex-col p-5 sm:p-7`}>
              <h3 className="text-[20px] font-bold leading-tight lg:text-[22px]">{p.title}</h3>
              <p className="mt-1 text-[15px] font-bold text-brand-700">{p.who}</p>
              <p className={`mt-3 ${text}`}>{p.text}</p>
              <ul className="mt-3 border-t border-neutral-200 pt-3 text-[16px] font-medium">
                {p.points.map((x) => (
                  <li key={x} className="py-1">
                    {x}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-5">
                <a href={quote(p.title)} target="_blank" rel="noopener noreferrer" aria-label={`Ask the price of ${p.title}`} className={`${btnSoft} w-full`}>
                  Ask the price
                </a>
              </div>
            </article>
          ))}
        </div>

      </div>

      {/* ---------- Developers ---------- */}
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <Image src="/images/hero/season-day.webp" alt="" fill sizes="100vw" className="-z-20 object-cover object-[70%_50%]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(8,9,13,0.55)_0%,rgba(8,9,13,0.9)_55%,rgba(8,9,13,0.97)_100%)]" />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <h2 className="max-w-3xl font-wide text-[1.5rem] leading-[1.15] sm:text-[1.875rem] lg:text-[2.25rem]">Building a society or a tower? We sell it with you.</h2>
          <dl className="mt-7 grid gap-x-12 gap-y-6 sm:grid-cols-2 lg:mt-9 lg:grid-cols-3">
            {SERVICES_NEEDED.map((x) => (
              <div key={x}>
                <dt className="text-[18px] font-bold leading-snug lg:text-[19px]">{x.replace("&", "and")}</dt>
                <dd className="mt-1 text-[16px] leading-relaxed text-white/90">{SERVICE_TEXT[x]}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-col gap-2 sm:flex-row">
            <a href={quote("project marketing")} target="_blank" rel="noopener noreferrer" className={btnMain}>
              Talk about your project
            </a>
            <Link href={`/register?category=${encodeURIComponent("Property Developer / Housing Society")}`} className="inline-flex h-12 items-center justify-center rounded-xl px-5 text-[16px] ring-1 ring-inset ring-white/70 font-bold transition-colors hover:bg-white hover:text-ink">
              Register as a developer
            </Link>
          </div>
        </div>
      </section>

      <div className={`${wrap} py-10 lg:py-16`}>
        {/* ---------- 3 qadam + sawal ---------- */}
        <div className="grid gap-9 lg:grid-cols-2 lg:gap-12">
          <section>
            <h2 className={h2}>How it works</h2>
            <ol className="mt-4 grid gap-3">
              {STEPS.map((x, i) => (
                <li key={x.title} className={`${panel} flex gap-4 p-5`}>
                  <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-[18px] font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="block">
                    <h3 className={h3}>{x.title}</h3>
                    <p className="mt-0.5 text-[16px] leading-relaxed text-neutral-700">{x.text}</p>
                  </span>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h2 className={h2}>Good to know</h2>
            <dl className={`${panel} mt-4 px-5 sm:px-7`}>
              {FAQ.map((x) => (
                <div key={x.q} className="border-b border-neutral-200 py-4 last:border-0">
                  <dt className={h3}>{x.q}</dt>
                  <dd className="mt-1 text-[16px] leading-relaxed text-neutral-700">{x.a}</dd>
                </div>
              ))}
            </dl>
            <Link href="/legal/paid-promotion" className={`mt-4 inline-block text-[15px] ${textLink}`}>
              Paid promotion terms
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}