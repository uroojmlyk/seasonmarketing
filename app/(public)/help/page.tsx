// FILE PATH: app/(public)/help/page.tsx   (REPLACE)
// Help centre.
// - Header me search (likhte hi sawal chhant jate hain) aur 3 tez buttons.
// - Topic ke buttons (ginti ke sath), phir sawal jawab (ek waqt me ek khulta hai).
// - Daayen: rabta, aur "Report a fake listing" (id="report", footer ka "Report a Listing" link yahan aata hai).
// - Neeche: paisa dene se pehle 4 hifazati usool.
"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faChevronDown,
  faCreditCard,
  faEnvelope,
  faFileShield,
  faHouse,
  faLayerGroup,
  faMagnifyingGlass,
  faPhone,
  faShieldHalved,
  faTriangleExclamation,
  faUser,
  faXmark,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import PageHero from "@/components/ui/PageHero";
import InView from "@/features/home/components/InView";
import { WhatsAppIcon } from "@/features/societies/components/SocietyUI";
import { SITE } from "@/lib/constants/site";
import { whatsappLink } from "@/lib/constants/season";

type Category = "all" | "safety" | "payments" | "listings" | "account" | "verification";

interface FAQ {
  q: string;
  a: string;
  category: Exclude<Category, "all">;
}

const CATEGORIES: { key: Category; label: string; icon: IconDefinition }[] = [
  { key: "all", label: "All topics", icon: faLayerGroup },
  { key: "safety", label: "Safety", icon: faShieldHalved },
  { key: "listings", label: "Listings", icon: faHouse },
  { key: "payments", label: "Payments", icon: faCreditCard },
  { key: "account", label: "Account", icon: faUser },
  { key: "verification", label: "ID checks", icon: faFileShield },
];

const FAQS: FAQ[] = [
  {
    q: "How do I know if a listing is real?",
    a: "Look at the availability label on the listing (for example \"Availability confirmed\") and when it was last updated. Always meet the owner or agent at the property and check the papers yourself before you pay anything. Never pay an advance without seeing the property and its papers in person.",
    category: "listings",
  },
  {
    q: "Does Season Marketing check property titles?",
    a: "No. A listing here is not government approval or proof of ownership. We check the identity and authority of agents and label listings clearly, but you and your lawyer must check the legal title.",
    category: "safety",
  },
  {
    q: "How do I report a suspicious listing?",
    a: `Press the Report button on the listing page. Our team checks every report within 24 hours. You can also send us the listing link on WhatsApp or email ${SITE.email}.`,
    category: "safety",
  },
  {
    q: "Is my contact information safe?",
    a: "Yes. The advertiser sees your details only when you choose to send an enquiry. We do not sell your data, and you can delete your account at any time.",
    category: "account",
  },
  {
    q: "How do I pay for a property?",
    a: "Season Marketing does not take property payments. Pay the checked owner or agent directly through a bank transfer that leaves a record. Never pay cash without a signed receipt.",
    category: "payments",
  },
  {
    q: "How do I post a property for sale or rent?",
    a: "Create a free account, open your dashboard and press Post property. Add photos, the price and the location. Agents get an ID checked badge after their CNIC and authority papers are checked.",
    category: "listings",
  },
  {
    q: "Can I edit or delete my listing later?",
    a: "Yes. Open the listing from your dashboard and choose Edit or Delete. A deleted listing leaves search within a few minutes. If you change the price a lot, the listing is checked again.",
    category: "account",
  },
  {
    q: "What does the ID checked badge mean?",
    a: "The agent has sent their CNIC and authority papers to Season Marketing and our team checked them. The badge confirms who they are. It does not promise that their listings are correct or legally clear, so always check the property papers yourself.",
    category: "verification",
  },
  {
    q: "How do I make a formal complaint?",
    a: "Open the Contact page and choose Formal complaint, or email us. We reply during working hours and aim to resolve complaints within 3 working days. The Grievance Process page explains every step.",
    category: "account",
  },
];

const RULES = [
  "Always visit the property yourself before you pay any token money.",
  "Get the ownership papers (Fard, Registry) checked by a qualified lawyer.",
  "Never send money to an agent who is not ID checked.",
  "If a deal looks too good to be true, stop and ask us first.",
];

export default function HelpPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("all");
  const [open, setOpen] = useState<string | null>(FAQS[0].q);

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found = useMemo(() => FAQS.filter((f) => words.every((w) => `${f.q} ${f.a}`.toLowerCase().includes(w))), [words.join(" ")]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = found.filter((f) => category === "all" || f.category === category);

  return (
    <div className="min-h-screen bg-[#fffaf4] pb-20">
      <PageHero crumbs={[{ label: "Home", href: "/" }, { label: "Help centre" }]} title="How can we help you?" text="Answers to common questions, safety rules before you pay, and direct contact with our team.">
        <div className="mt-7 max-w-2xl">
          <label className="relative block">
            <span className="sr-only">Search the help centre</span>
            <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-night/50" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type your question, for example: report"
              className="h-14 w-full rounded-full bg-white pl-12 pr-12 text-[16px] text-night shadow-[0_20px_40px_-24px_rgba(0,0,0,0.6)] outline-none placeholder:text-night/45 focus:ring-4 focus:ring-brand-500/40 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-night/60 hover:bg-stone">
                <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
              </button>
            )}
          </label>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-[14px] text-white/80">
            Popular:
            {["report", "payment", "badge", "delete"].map((w) => (
              <button key={w} type="button" onClick={() => setQuery(w)} className="rounded-full bg-white/10 px-3 py-1 font-semibold text-white ring-1 ring-white/25 transition-colors hover:bg-white hover:text-night">
                {w}
              </button>
            ))}
          </p>
        </div>
      </PageHero>

      <InView className="mx-auto grid max-w-7xl gap-6 px-4 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8 lg:px-8 lg:pt-14">
        {/* ---------- Sawal jawab ---------- */}
        <section aria-labelledby="faq-title" className="min-w-0">
          <h2 id="faq-title" className="rv rv-title font-wide text-[1.6rem] font-semibold text-night sm:text-[1.9rem]">
            Common questions
          </h2>
          <div role="group" aria-label="Topics" className="rv rv-up mt-5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" style={{ "--i": 1 } as CSSProperties}>
            {CATEGORIES.map((c) => {
              const n = c.key === "all" ? found.length : found.filter((f) => f.category === c.key).length;
              const on = category === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setCategory(c.key)}
                  className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[14.5px] font-semibold transition-colors ${
                    on ? "bg-night text-white" : "bg-white text-night ring-1 ring-night/15 hover:ring-brand-500"
                  }`}
                >
                  <FontAwesomeIcon icon={c.icon} className={`h-3.5 w-3.5 ${on ? "text-brand-400" : "text-brand-600"}`} />
                  {c.label}
                  <span className={on ? "text-white/65" : "text-night/45"}>{n}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 overflow-hidden rounded-3xl bg-white ring-1 ring-night/10">
            {shown.length ? (
              shown.map((f, i) => {
                const isOpen = open === f.q;
                return (
                  <div key={f.q} className="rv rv-up border-b border-night/10 last:border-b-0" style={{ "--i": Math.min(i, 6) } as CSSProperties}>
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpen(isOpen ? null : f.q)}
                        className="flex w-full items-start justify-between gap-5 px-5 py-5 text-left transition-colors hover:bg-[#fffaf4] sm:px-7"
                      >
                        <span>
                          <span className="block text-[13px] font-semibold text-brand-700">{CATEGORIES.find((c) => c.key === f.category)?.label}</span>
                          <span className="mt-1 block text-[16.5px] font-bold leading-snug text-night">{f.q}</span>
                        </span>
                        <span
                          className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-[transform,background-color,color] ${
                            isOpen ? "rotate-180 bg-brand-500 text-white" : "bg-stone text-night"
                          }`}
                        >
                          <FontAwesomeIcon icon={faChevronDown} className="h-3 w-3" />
                        </span>
                      </button>
                    </h3>
                    <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <div className="overflow-hidden">
                        <p className="max-w-2xl px-5 pb-6 text-[15.5px] leading-relaxed text-night/80 sm:px-7">{f.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="px-6 py-12 text-center">
                <p className="text-lg font-bold text-night">No answer found for &ldquo;{query}&rdquo;</p>
                <p className="mt-1 text-[15px] text-night/70">Try another word, or ask our team directly.</p>
                <Link href="/contact" className="mt-5 inline-flex h-11 items-center rounded-full bg-brand-500 px-6 text-[15px] font-bold text-white hover:bg-brand-600">
                  Ask our team
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* ---------- Daayen ---------- */}
        <aside className="space-y-5 lg:pt-[58px]">
          <div className="rv rv-up rounded-3xl bg-white p-6 ring-1 ring-night/10" style={{ "--i": 1 } as CSSProperties}>
            <h2 className="text-[1.1rem] font-bold text-night">Still need help?</h2>
            <p className="mt-1.5 text-[15px] text-night/70">{SITE.supportHours}</p>
            <div className="mt-4 space-y-2.5">
              <a
                href={whatsappLink("Hi Season Marketing, I need help.")}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 items-center justify-center gap-2.5 rounded-full bg-brand-500 text-[15px] font-bold text-white transition-colors hover:bg-brand-600"
              >
                <WhatsAppIcon className="h-5 w-5" />
                Ask on WhatsApp
              </a>
              <a href={SITE.phoneHref} className="flex h-12 items-center justify-center gap-2.5 rounded-full text-[15px] font-semibold text-night ring-1 ring-night/20 transition-colors hover:ring-brand-500">
                <FontAwesomeIcon icon={faPhone} className="h-3.5 w-3.5 text-brand-600" />
                Call us
              </a>
              <a href={`mailto:${SITE.email}`} className="flex h-12 items-center justify-center gap-2.5 rounded-full text-[15px] font-semibold text-night ring-1 ring-night/20 transition-colors hover:ring-brand-500">
                <FontAwesomeIcon icon={faEnvelope} className="h-3.5 w-3.5 text-brand-600" />
                Email us
              </a>
            </div>
          </div>

          <div id="report" className="rv rv-up scroll-mt-28 rounded-3xl bg-[#fff1e5] p-6 ring-1 ring-brand-200" style={{ "--i": 2 } as CSSProperties}>
            <h2 className="flex items-center gap-2.5 text-[1.1rem] font-bold text-night">
              <FontAwesomeIcon icon={faTriangleExclamation} className="h-4 w-4 text-brand-600" />
              Report a fake listing
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-night/80">Our team checks every report within 24 hours. Help us keep the website clean.</p>
            <Link href="/contact?category=report-scam" className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-night px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-brand-600">
              Report now
              <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
            </Link>
          </div>
        </aside>

        {/* ---------- Hifazat ---------- */}
        <section aria-labelledby="safety-title" className="rounded-3xl bg-[#0f3b2f] p-6 text-white sm:p-8 lg:col-span-2">
          <h2 id="safety-title" className="rv rv-title flex items-center gap-3 font-wide text-[1.5rem] font-semibold sm:text-[1.8rem]">
            <FontAwesomeIcon icon={faShieldHalved} className="h-6 w-6 text-emerald-300" />
            Before you pay anything
          </h2>
          <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {RULES.map((r, i) => (
              <li key={r} className="rv rv-up flex gap-3.5 rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/15" style={{ "--i": i + 1 } as CSSProperties}>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[14px] font-bold text-[#0f3b2f]">{i + 1}</span>
                <span className="text-[15px] leading-relaxed text-white/90">{r}</span>
              </li>
            ))}
          </ol>
          <Link href="/legal/listing-rules" className="rv rv-up mt-6 inline-flex items-center gap-2 text-[15px] font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white" style={{ "--i": 5 } as CSSProperties}>
            Read our listing rules
            <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
          </Link>
        </section>
      </InView>
    </div>
  );
}