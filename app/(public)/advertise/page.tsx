// FILE PATH: app/(public)/advertise/page.tsx   (REPLACE)
// Advertise page:
// 1) Header: kya milega + asli namoona ke "Promoted" listing kaisi dikhti hai
// 2) 3 placements, har ek ke saath chhota naqsha ke ad page par kahan aata hai
// 3) Developers aur builders ke liye marketing services (registration form wali hi list)
// 4) Booking ke 3 qadam   5) Sawal jawab   6) Rabta
// Master Specification: har paid placement par "Promoted" likha hona zaroori hai.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faLocationDot } from "@fortawesome/free-solid-svg-icons";
import { WhatsAppIcon } from "@/features/societies/components/SocietyUI";
import { SERVICES_NEEDED } from "@/lib/constants/registration-forms";
import { whatsappLink } from "@/lib/constants/season";
import { SITE } from "@/lib/constants/site";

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
const primary = "inline-flex h-12 items-center justify-center gap-2.5 rounded-lg bg-brand-500 px-6 text-[15px] font-bold text-white transition-colors hover:bg-brand-600";

/** Chhota naqsha: ad page par kahan aata hai (narangi = aap ka ad) */
function Sketch({ where }: { where: Where }) {
  const line = "rounded-sm bg-night/15";
  if (where === "locality")
    return (
      <div className="relative h-full overflow-hidden bg-[#e4e9e2]">
        <span className="absolute inset-y-0 left-[30%] w-2 bg-white" />
        <span className="absolute inset-y-0 left-[72%] w-2 bg-white" />
        <span className="absolute inset-x-0 top-[34%] h-2 bg-white" />
        <span className="absolute inset-x-0 top-[74%] h-2 bg-white" />
        <span className="absolute bottom-[26%] left-[30%] right-[28%] top-[34%] ml-2 mt-2 flex items-center justify-center bg-brand-500 text-[13px] font-bold text-white">Your name</span>
      </div>
    );
  return (
    <div className="flex h-full flex-col gap-2 bg-white p-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className={`flex flex-1 items-center gap-3 rounded-md px-2.5 ${i === 0 ? "bg-brand-500" : "border border-night/10"}`}>
          <span className={`${where === "agency" ? "h-7 w-7 rounded-full" : "h-8 w-11 rounded-sm"} shrink-0 ${i === 0 ? "bg-white/40" : "bg-night/15"}`} />
          {i === 0 ? (
            <span className="text-[13px] font-bold text-white">{where === "agency" ? "Your profile" : "Your listing"}</span>
          ) : (
            <span className="flex-1 space-y-1.5">
              <span className={`block h-1.5 w-3/4 ${line}`} />
              <span className={`block h-1.5 w-1/2 ${line}`} />
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

export default function AdvertisePage() {
  return (
    <div className="bg-white text-night">
      {/* ---------- 1. Header ---------- */}
      <section className="border-b border-night/10 bg-brand-50">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-14 pt-28 sm:px-6 sm:pt-32 lg:grid-cols-[minmax(0,1fr)_460px] lg:gap-16 lg:px-8 lg:pb-16">
          <div>
            <h1 className="text-balance font-wide text-[2.1rem] font-semibold leading-[1.05] sm:text-[3rem]">Get your property seen first</h1>
            <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-night/80">
              Promote one listing, your agency, or a full housing project. Tell us your city and budget on WhatsApp and we will send you a quote.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={quote("advertising")} target="_blank" rel="noopener noreferrer" className={primary}>
                <WhatsAppIcon className="h-4 w-4" />
                Get a quote
              </a>
              <Link href="/dashboard/listings/new" className="inline-flex h-12 items-center justify-center rounded-lg border border-night/30 bg-white px-6 text-[15px] font-bold transition-colors hover:border-brand-500 hover:text-brand-700">
                Post a property
              </Link>
            </div>
          </div>

          {/* Namoona: Promoted listing */}
          <figure>
            <div className="overflow-hidden rounded-xl border border-night/15 bg-white shadow-[0_18px_40px_-24px_rgba(15,19,17,0.45)]">
              <div className="relative h-52 sm:h-60">
                <Image src="/images/house-2.jpg" alt="Modern two-storey house" fill priority sizes="(min-width: 1024px) 460px, 100vw" className="object-cover object-[50%_35%]" />
                <span className="absolute left-3 top-3 rounded-md bg-brand-500 px-2.5 py-1 text-[13px] font-bold text-white">Promoted</span>
              </div>
              <div className="flex items-center justify-between gap-4 p-4">
                <div>
                  <p className="text-[17px] font-bold">Your listing title</p>
                  <p className="mt-1 flex items-center gap-2 text-[14.5px] text-night/75">
                    <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3 text-brand-600" />
                    Your area and city
                  </p>
                </div>
                <p className="text-[17px] font-bold text-brand-700">Your price</p>
              </div>
            </div>
            <figcaption className="mt-3 text-[14px] text-night/70">Example of a promoted listing in search results.</figcaption>
          </figure>
        </div>
      </section>

      {/* ---------- 2. Placements ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <h2 className="font-wide text-[1.8rem] font-semibold leading-tight sm:text-[2.3rem]">Where your ad can appear</h2>
        <p className="mt-3 text-[16px] text-night/75">The orange part in each picture is your ad.</p>
        <div className="mt-8 border-b border-night/15">
          {PLACEMENTS.map((p) => (
            <article key={p.id} className="grid gap-6 border-t border-night/15 py-8 md:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1.2fr)_minmax(0,1fr)_auto] lg:items-center lg:gap-10">
              <div aria-hidden="true" className="h-40 overflow-hidden rounded-lg border border-night/15">
                <Sketch where={p.id} />
              </div>
              <div>
                <h3 className="text-[1.35rem] font-bold">{p.title}</h3>
                <p className="mt-0.5 text-[14.5px] font-semibold text-brand-700">{p.who}</p>
                <p className="mt-2.5 text-[15.5px] leading-relaxed text-night/80">{p.text}</p>
              </div>
              <ul className="space-y-2.5 md:col-start-2 lg:col-start-auto">
                {p.points.map((x) => (
                  <li key={x} className="flex items-start gap-3 text-[15px]">
                    <FontAwesomeIcon icon={faCheck} className="mt-1 h-3.5 w-3.5 shrink-0 text-brand-600" />
                    {x}
                  </li>
                ))}
              </ul>
              <a
                href={quote(p.title)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Get a quote for ${p.title}`}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-brand-500 px-5 text-[14.5px] font-bold text-brand-700 transition-colors hover:bg-brand-500 hover:text-white md:col-start-2 md:justify-self-start lg:col-start-auto"
              >
                Get a quote
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* ---------- 3. Developers ---------- */}
      <section className="bg-night text-white">
        <div className="mx-auto grid max-w-7xl lg:grid-cols-[400px_minmax(0,1fr)]">
          <div className="relative min-h-[260px] lg:min-h-full">
            <Image src="/images/project-1.jpg" alt="High-rise apartment project" fill sizes="(min-width: 1024px) 400px, 100vw" className="object-cover" />
          </div>
          <div className="px-4 py-14 sm:px-6 lg:px-14 lg:py-16">
            <h2 className="font-wide text-[1.8rem] font-semibold leading-tight sm:text-[2.3rem]">Marketing for builders and developers</h2>
            <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-white/80">Have a housing society, tower or commercial project? Choose the services you need and leave the rest.</p>
            <dl className="mt-8 grid gap-x-10 sm:grid-cols-2">
              {SERVICES_NEEDED.map((s) => (
                <div key={s} className="border-t border-white/20 py-4">
                  <dt className="text-[16.5px] font-bold">{s}</dt>
                  <dd className="mt-1 text-[15px] leading-relaxed text-white/75">{SERVICE_TEXT[s]}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={quote("project marketing")} target="_blank" rel="noopener noreferrer" className={primary}>
                <WhatsAppIcon className="h-4 w-4" />
                Discuss your project
              </a>
              <Link
                href={`/register?category=${encodeURIComponent("Property Developer / Housing Society")}`}
                className="inline-flex h-12 items-center justify-center rounded-lg border border-white/40 px-6 text-[15px] font-bold transition-colors hover:border-white hover:bg-white hover:text-night"
              >
                Register as a developer
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 4 + 5. Steps, FAQ ---------- */}
      <section className="mx-auto grid max-w-7xl gap-14 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8 lg:py-20">
        <div>
          <h2 className="font-wide text-[1.6rem] font-semibold leading-tight sm:text-[2rem]">How to book</h2>
          <ol className="mt-7 space-y-7">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-5">
                <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-500 text-[17px] font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[17px] font-bold">{s.title}</h3>
                  <p className="mt-1 text-[15.5px] leading-relaxed text-night/75">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h2 className="font-wide text-[1.6rem] font-semibold leading-tight sm:text-[2rem]">Common questions</h2>
          <div className="mt-5 border-b border-night/15">
            {FAQ.map((f) => (
              <details key={f.q} className="group border-t border-night/15">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[16.5px] font-bold transition-colors hover:text-brand-700 [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden="true" className="text-2xl font-normal leading-none text-brand-600 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="pb-5 text-[15.5px] leading-relaxed text-night/75">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-4 text-[14.5px] text-night/70">
            Read the{" "}
            <Link href="/legal/paid-promotion" className="font-semibold text-brand-700 underline underline-offset-4">
              Paid Promotion Terms
            </Link>{" "}
            before you book.
          </p>
        </div>
      </section>

      {/* ---------- 6. Contact ---------- */}
      <section className="bg-brand-500 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <h2 className="text-[1.6rem] font-bold leading-tight">Talk to our advertising team</h2>
            <p className="mt-1.5 text-[16px]">{SITE.supportHours}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={SITE.phoneHref} className="inline-flex h-12 items-center rounded-lg bg-night px-6 text-[15px] font-bold transition-colors hover:bg-white hover:text-night">
              Call {SITE.phone}
            </a>
            <a href={`mailto:${SITE.email}?subject=${encodeURIComponent("Advertising enquiry")}`} className="inline-flex h-12 items-center rounded-lg border border-white px-6 text-[15px] font-bold transition-colors hover:bg-white hover:text-night">
              Send an email
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}