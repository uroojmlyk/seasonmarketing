// FILE PATH: app/(public)/advertise/page.tsx   (REPLACE)
// Advertise page:
// 1) Baayen baat, daayen asal namoona: search me aap ki listing sab se upar "Promoted" ke sath
// 2) 3 jaghen, har ek bare naam ke sath   3) Developers aur builders   4) 3 qadam aur sawal
// Master Specification: har paid placement par "Promoted" likha hona zaroori hai.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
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
const primary = "inline-flex h-14 items-center justify-center rounded-xl bg-brand-500 px-8 text-[17px] font-bold text-white transition-colors hover:bg-white hover:text-ink";

/** Namoona: search ki list me jagah kaise dikhti hai (asli listings nahi) */
const SAMPLE = [
  { src: "/images/upper-portion-2.jpg", price: "Your property", place: "Your city", top: true },
  { src: "/images/house-7.jpg", price: "Another house", place: "Same area" },
  { src: "/images/house-6.jpg", price: "Another house", place: "Same area" },
];

export default function AdvertisePage() {
  return (
    <div className="bg-white text-ink">
      <header className="bg-ink text-white">
        <div className="mx-auto grid max-w-7xl gap-14 px-4 pb-16 pt-[112px] sm:px-6 lg:min-h-[calc(92svh/var(--z))] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-16 lg:px-8 lg:pb-20 lg:pt-[130px]">
          <div>
            <h1 className="font-wide text-[clamp(3rem,6.8vw,6.25rem)] leading-[0.92]">Be the first one they see</h1>
            <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-white/90 lg:text-[21px]">Promote one listing, your agency or a whole project. Tell us your city and budget, and we send you a price.</p>
            <a href={quote("advertising")} target="_blank" rel="noopener noreferrer" className={`${primary} mt-9`}>
              Get a price on WhatsApp
            </a>
          </div>
          <figure>
            <ul className="space-y-2.5">
              {SAMPLE.map((x, i) => (
                <li key={i} className={`flex items-center gap-4 rounded-xl ${x.top ? "ad-first bg-white p-3 text-ink sm:p-4 lg:-ml-10" : "bg-white/[0.07] p-3 text-white/80"}`}>
                  <span className={`relative shrink-0 overflow-hidden rounded-lg ${x.top ? "h-28 w-32 sm:h-36 sm:w-44" : "h-20 w-24 opacity-60"}`}>
                    <Image src={x.src} alt="" fill sizes="180px" className="object-cover" />
                  </span>
                  <span className="min-w-0">
                    {x.top && <span className="mb-2 inline-block rounded-md bg-brand-500 px-2.5 py-1 text-[14px] font-bold text-white">Promoted</span>}
                    <span className={`block leading-tight ${x.top ? "font-wide text-[1.375rem] sm:text-[1.75rem]" : "text-[16px] font-bold"}`}>{x.price}</span>
                    <span className="mt-1 block text-[15px]">{x.place}</span>
                  </span>
                </li>
              ))}
            </ul>
            <figcaption className="mt-5 text-[16px] text-white/80">How your listing looks in search</figcaption>
          </figure>
        </div>
      </header>
      <style>{`
        @keyframes ad-first { from { transform: translateY(112%) scale(.9); } to { transform: none; } }
        @media (prefers-reduced-motion: no-preference) { .ad-first { animation: ad-first 1.1s cubic-bezier(.22,1,.3,1) .7s both; } }
      `}</style>

      {/* ---------- 3 jaghen ---------- */}
      <section aria-label="Where your ad can show" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-20">
        {PLACEMENTS.map((p) => (
          <article key={p.id} className="grid gap-6 border-b border-neutral-300 py-12 last:border-0 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20 lg:py-20">
            <div>
              <h2 className="font-wide text-[2.5rem] leading-[0.98] sm:text-[3.5rem] lg:text-[5rem]">{p.title}</h2>
              <p className="mt-3 text-[18px] font-bold text-brand-700 lg:mt-5 lg:text-[20px]">{p.who}</p>
            </div>
            <div>
              <p className="text-[18px] leading-relaxed text-neutral-800 lg:text-[20px]">{p.text}</p>
              <ul className="mt-5 text-[17px] font-bold lg:text-[18px]">
                {p.points.map((x) => (
                  <li key={x} className="py-1.5">
                    {x}
                  </li>
                ))}
              </ul>
              <a href={quote(p.title)} target="_blank" rel="noopener noreferrer" aria-label={`Ask the price of ${p.title}`} className="mt-6 inline-flex h-13 items-center rounded-xl border-2 border-ink px-7 text-[17px] font-bold transition-colors hover:bg-ink hover:text-white">
                Ask the price
              </a>
            </div>
          </article>
        ))}
      </section>

      {/* ---------- Developers ---------- */}
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <Image src="/images/hero/season-day.webp" alt="" fill sizes="100vw" className="-z-20 object-cover object-[70%_50%]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(8,9,13,0.55)_0%,rgba(8,9,13,0.9)_55%,rgba(8,9,13,0.97)_100%)]" />
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-24 sm:px-6 lg:px-8 lg:pb-28 lg:pt-44">
          <h2 className="max-w-5xl font-wide text-[2.75rem] leading-[0.98] sm:text-[4rem] lg:text-[5.5rem]">Building a society or a tower? We sell it with you.</h2>
          <dl className="mt-14 grid gap-x-14 gap-y-10 sm:grid-cols-2 lg:mt-24 lg:grid-cols-3">
            {SERVICES_NEEDED.map((x) => (
              <div key={x}>
                <dt className="font-wide text-[1.5rem] leading-tight">{x.replace("&", "and")}</dt>
                <dd className="mt-2 text-[17px] leading-relaxed text-white/85">{SERVICE_TEXT[x]}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-14 flex flex-col gap-3 sm:flex-row">
            <a href={quote("project marketing")} target="_blank" rel="noopener noreferrer" className={primary}>
              Talk about your project
            </a>
            <Link href={`/register?category=${encodeURIComponent("Property Developer / Housing Society")}`} className="inline-flex h-14 items-center justify-center rounded-xl border-2 border-white px-8 text-[17px] font-bold transition-colors hover:bg-white hover:text-ink">
              Register as a developer
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- 3 qadam ---------- */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8 lg:pt-32">
        <h2 className="font-wide text-[2.5rem] leading-[1.02] lg:text-[4.5rem]">How it works</h2>
        <ol className="mt-10 grid gap-10 lg:mt-16 lg:grid-cols-3 lg:gap-14">
          {STEPS.map((x, i) => (
            <li key={x.title} className="max-lg:grid max-lg:grid-cols-[56px_minmax(0,1fr)]">
              <span aria-hidden="true" className="block font-wide text-[3rem] leading-[0.85] text-brand-500 lg:text-[6rem]">
                {i + 1}
              </span>
              <span className="block lg:mt-6">
                <h3 className="font-wide text-[1.5rem] leading-tight lg:text-[1.75rem]">{x.title}</h3>
                <p className="mt-2 text-[17px] leading-relaxed text-neutral-800">{x.text}</p>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Sawal ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-32">
        <h2 className="sr-only">Questions</h2>
        <dl className="border-t-2 border-ink">
          {FAQ.map((x) => (
            <div key={x.q} className="grid gap-2 border-b border-neutral-300 py-7 lg:grid-cols-2 lg:gap-16 lg:py-10">
              <dt className="font-wide text-[1.5rem] leading-tight lg:text-[2rem]">{x.q}</dt>
              <dd className="text-[17px] leading-relaxed text-neutral-800 lg:text-[19px]">{x.a}</dd>
            </div>
          ))}
        </dl>
        <Link href="/legal/paid-promotion" className="mt-8 inline-block text-[17px] font-bold underline decoration-brand-500 decoration-2 underline-offset-[6px] hover:text-brand-700">
          Paid promotion terms
        </Link>
      </section>
    </div>
  );
}