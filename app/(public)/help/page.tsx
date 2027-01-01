// FILE PATH: app/(public)/help/page.tsx   (REPLACE)
// Help centre.
// - Upar ek hi bara khana: jo masla hai wo likho (likhte hi sawal chhant jate hain).
// - Laptop: baayen sawal, daayen bara jawab (kitab ki tarah). Mobile: sawal dabao to jawab usi ke neeche.
// - Kaala hissa: paisa dene se pehle 4 usool, tasveer ke saath. Neeche "Report a fake listing" (id="report", footer ka link).
"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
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

  const current = shown.find((f) => f.q === open) ?? shown[0];

  return (
    <div className="bg-white">
      {/* ---------- Talash: bara khana hi heading hai ---------- */}
      <header className="bg-ink text-white">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-[116px] sm:px-6 lg:px-8 lg:pb-20 lg:pt-[176px]">
          <h1 className="text-[20px] font-bold lg:text-[24px]">How can we help?</h1>
          <label className="mt-4 block">
            <span className="sr-only">Search the help centre</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type your question"
              className="w-full border-0 border-b-4 border-brand-500 bg-transparent pb-3 font-wide text-[clamp(1.875rem,6.6vw,6rem)] leading-tight text-white caret-brand-500 outline-none transition-colors placeholder:text-white/55 focus:border-white [&::-webkit-search-cancel-button]:hidden"
            />
          </label>
          <div role="group" aria-label="Topics" className="-mx-4 mt-8 flex gap-x-7 overflow-x-auto px-4 text-[18px] font-bold [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 lg:mt-10 lg:gap-x-10 lg:text-[20px]">
            {CATEGORIES.map((c) => (
              <button key={c.key} type="button" aria-pressed={category === c.key} onClick={() => setCategory(c.key)} className={`shrink-0 transition-colors ${category === c.key ? "text-brand-500" : "text-white/85 hover:text-white"}`}>
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* ---------- Sawal (baayen) + jawab (daayen) ---------- */}
      <section aria-label="Questions" className="mx-auto max-w-7xl px-4 sm:px-6 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20 lg:px-8 lg:py-20">
        {shown.length ? (
          <>
            <ul className="max-lg:pb-10 max-lg:pt-4">
              {shown.map((f) => {
                const on = open === f.q;
                const lit = current?.q === f.q;
                return (
                  <li key={f.q} className="border-b border-neutral-300">
                    <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : f.q)} className={`block w-full py-5 text-left text-[18px] font-bold leading-snug transition-colors lg:text-[20px] ${lit ? "lg:text-brand-700" : "hover:text-brand-700"} ${on ? "max-lg:text-brand-700" : ""}`}>
                      {f.q}
                    </button>
                    <div className={`grid transition-[grid-template-rows] duration-500 ease-out lg:hidden ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <p className="overflow-hidden text-[17px] leading-[1.7] text-neutral-800">
                        <span className="block pb-6">{f.a}</span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="hidden lg:block">
              <div key={current.q} aria-live="polite" className="sticky top-28 rounded-xl bg-neutral-100 p-12">
                <h2 className="font-wide text-[2.25rem] leading-[1.08] text-ink xl:text-[2.625rem]">{current.q}</h2>
                <p className="mt-6 text-[19px] leading-[1.7] text-neutral-800">{current.a}</p>
              </div>
            </div>
          </>
        ) : (
          <div className="py-16 lg:col-span-2">
            <p className="font-wide text-[2rem] leading-tight text-ink">Nothing found for &ldquo;{query}&rdquo;</p>
            <p className="mt-2 text-[17px] text-neutral-800">Try another word, or ask our team on WhatsApp.</p>
          </div>
        )}
      </section>

      {/* ---------- Koi insaan ---------- */}
      <section className="bg-neutral-100">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <h2 className="font-wide text-[1.875rem] leading-tight text-ink lg:text-[2.5rem]">Rather talk to someone?</h2>
            <p className="mt-1.5 text-[17px] text-neutral-800">{SITE.supportHours.replace(" (PKT)", "")}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={whatsappLink("Hi Season Marketing, I need help.")} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-brand-500 px-7 text-[17px] font-bold text-white transition-colors hover:bg-ink">
              Ask on WhatsApp
            </a>
            <a href={SITE.phoneHref} className="inline-flex h-14 flex-1 items-center justify-center whitespace-nowrap rounded-xl border-2 border-ink px-7 text-[17px] font-bold text-ink transition-colors hover:bg-ink hover:text-white">
              Call us
            </a>
          </div>
        </div>
      </section>

      {/* ---------- Paisa dene se pehle ---------- */}
      <section className="bg-ink text-white lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="relative h-[300px] lg:h-auto">
          <Image src="/images/guide-1.jpg" alt="Checking property papers in front of a house" fill sizes="(min-width:1024px) 42vw, 100vw" className="object-cover" />
        </div>
        <div className="px-4 py-14 sm:px-6 lg:py-28 lg:pl-16 lg:pr-[max(2rem,calc((100vw/var(--z)-80rem)/2+2rem))]">
          <h2 className="font-wide text-[2.5rem] leading-[1.02] lg:text-[4rem]">Before you pay anyone</h2>
          <ul className="mt-8 lg:mt-12">
            {RULES.map((r) => (
              <li key={r} className="border-t border-white/25 py-5 text-[18px] font-semibold leading-snug lg:py-6 lg:text-[21px]">
                {r}
              </li>
            ))}
          </ul>
          <Link href="/legal/listing-rules" className="mt-5 inline-block text-[17px] font-bold underline decoration-brand-500 decoration-2 underline-offset-[7px] hover:text-brand-400">
            Read our listing rules
          </Link>
        </div>
      </section>

      {/* ---------- Report ---------- */}
      <section id="report" className="scroll-mt-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:py-28">
          <div>
            <h2 className="font-wide text-[2.5rem] leading-[1.02] text-ink lg:text-[4.5rem]">Seen a fake listing?</h2>
            <p className="mt-4 text-[18px] text-neutral-800 lg:text-[20px]">Our team checks every report within 24 hours.</p>
          </div>
          <Link href="/contact?category=report-scam" className="inline-flex h-14 shrink-0 items-center justify-center rounded-xl bg-brand-500 px-9 text-[17px] font-bold text-white transition-colors hover:bg-ink">
            Report it now
          </Link>
        </div>
      </section>
    </div>
  );
}