// FILE PATH: app/(public)/help/page.tsx   (REPLACE)
// Help centre.
// - Upar talash ka khana aur topic ke button. Likhte hi sawal chhant jate hain.
// - Sawal dabao to jawab usi ke neeche khulta hai. Daayen: kisi insaan se baat. Neeche: paisa dene se pehle 4 usool.
// - Neeche "Report a fake listing" (id="report", footer ka link yahan aata hai).
"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { btnMain, btnSoft, chipGlass, h2, pageBg, panel, PhotoTop, text, wrap } from "@/components/ui/PageKit";
import { SITE } from "@/lib/constants/site";
import { whatsappLink } from "@/lib/constants/season";

type Category = "all" | "safety" | "payments" | "listings" | "account" | "verification";

interface FAQ {
  q: string;
  a: string;
  category: Exclude<Category, "all">;
}

const CATEGORIES: { key: Category; label: string }[] = [
  { key: "all", label: "All topics" },
  { key: "safety", label: "Safety" },
  { key: "listings", label: "Listings" },
  { key: "payments", label: "Payments" },
  { key: "account", label: "Account" },
  { key: "verification", label: "ID checks" },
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
  "Never send money to someone you have not met in person.",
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
    <div className={pageBg}>
      <PhotoTop image="/images/hero/hero-interior.jpg" position="50% 60%" title="How can we help?" text="Type your question, or choose a topic.">
        <label className="mt-4 block max-w-2xl">
          <span className="sr-only">Search the help centre</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="For example, payment" className="block h-14 w-full rounded-xl bg-white/15 px-5 text-[17px] font-semibold text-white outline-none ring-1 ring-inset ring-white/40 backdrop-blur-md placeholder:text-white/85 focus:ring-2 focus:ring-brand-500" />
        </label>
        <div role="group" aria-label="Topics" className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {CATEGORIES.map((c) => (
            <button key={c.key} type="button" aria-pressed={category === c.key} onClick={() => setCategory(c.key)} className={chipGlass(category === c.key)}>
              {c.label}
            </button>
          ))}
        </div>
      </PhotoTop>

      <div className={`${wrap} grid gap-5 py-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-stretch lg:py-14`}>
        {/* ---------- Sawal ---------- */}
        <section aria-label="Questions" className={`${panel} px-5 sm:px-7`}>
          {shown.length ? (
            shown.map((f) => {
              const on = open === f.q;
              return (
                <div key={f.q} className="border-b border-neutral-200 last:border-0">
                  <h2>
                    <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : f.q)} className={`flex w-full items-center justify-between gap-5 py-4 text-left text-[17px] font-bold leading-snug transition-colors hover:text-brand-700 lg:py-5 lg:text-[18px] ${on ? "text-brand-700" : "text-ink"}`}>
                      {f.q}
                      <span aria-hidden="true" className="relative h-3.5 w-3.5 shrink-0">
                        <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-brand-500" />
                        <span className={`absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-brand-500 transition-transform duration-300 ${on ? "" : "rotate-90"}`} />
                      </span>
                    </button>
                  </h2>
                  <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <p className={`max-w-2xl pb-5 ${text}`}>{f.a}</p>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-10">
              <p className="text-[19px] font-bold">Nothing found for &ldquo;{query}&rdquo;</p>
              <p className="mt-1.5 text-[16px] text-neutral-700">Try another word, or ask our team on WhatsApp.</p>
            </div>
          )}
        </section>

        {/* ---------- Koi insaan ---------- */}
        <section className="relative isolate flex min-h-[300px] flex-col justify-end overflow-hidden rounded-2xl bg-ink p-5 text-white sm:p-7">
          <Image src="/images/team-1.jpg" alt="Season Marketing team at work" fill sizes="(min-width:1024px) 35vw, 100vw" className="-z-20 object-cover" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(8,9,13,0.92)_0%,rgba(8,9,13,0.55)_55%,rgba(8,9,13,0.15)_100%)]" />
          <h2 className={h2}>Talk to someone</h2>
          <p className="mt-1 text-[16px] text-white/95">{SITE.supportHours.replace(" (PKT)", "")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={whatsappLink("Hi Season Marketing, I need help.")} target="_blank" rel="noopener noreferrer" className={btnMain}>
              Ask on WhatsApp
            </a>
            <a href={SITE.phoneHref} className={chipGlass(false).replace("h-11", "h-12")}>
              Call us
            </a>
          </div>
        </section>
      </div>

      {/* ---------- Paisa dene se pehle ---------- */}
      <section className="bg-ink text-white lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="relative h-[200px] lg:h-auto">
          <Image src="/images/guide-1.jpg" alt="Checking property papers in front of a house" fill sizes="(min-width:1024px) 42vw, 100vw" className="object-cover" />
        </div>
        <div className="px-4 py-10 sm:px-6 lg:py-16 lg:pl-16 lg:pr-[max(2rem,calc((100vw/var(--z)-80rem)/2+2rem))]">
          <h2 className="font-wide text-[1.5rem] leading-[1.15] sm:text-[1.875rem] lg:text-[2.25rem]">Before you pay anyone</h2>
          <ul className="mt-4 lg:mt-5">
            {RULES.map((r) => (
              <li key={r} className="border-t border-white/25 py-3.5 text-[16px] font-semibold leading-snug first:border-0 lg:text-[18px]">
                {r}
              </li>
            ))}
          </ul>
          <Link href="/legal/listing-rules" className="mt-4 inline-block text-[16px] font-bold underline decoration-brand-500 decoration-2 underline-offset-[7px] hover:text-brand-400">
            Read our listing rules
          </Link>
        </div>
      </section>

      {/* ---------- Report ---------- */}
      <section id="report" className="scroll-mt-24 bg-brand-500 text-white">
        <div className={`${wrap} flex flex-col gap-4 py-8 md:flex-row md:items-center md:justify-between lg:py-10`}>
          <div>
            <h2 className={h2}>Seen a fake listing?</h2>
            <p className="mt-1 text-[16px] font-medium lg:text-[17px]">Our team checks every report within 24 hours.</p>
          </div>
          <Link href="/contact?category=report-scam" className={btnSoft}>
            Report it now
          </Link>
        </div>
      </section>
    </div>
  );
}