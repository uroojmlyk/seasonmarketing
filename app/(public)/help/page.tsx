"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass, faEnvelope, faPhone, faLocationDot,
  faChevronDown, faShieldHalved, faCreditCard, faHouse, faUser,
  faClock, faCircleCheck, faArrowRight, faHeadset, faTriangleExclamation,
  faFileShield,
} from "@fortawesome/free-solid-svg-icons";

type Category = "all" | "safety" | "payments" | "listings" | "account" | "verification";

interface FAQ { q: string; a: string; category: Exclude<Category, "all"> }

const CATEGORIES: { key: Category; label: string; icon: any }[] = [
  { key: "all", label: "All Topics", icon: faCircleCheck },
  { key: "safety", label: "Safety", icon: faShieldHalved },
  { key: "payments", label: "Payments", icon: faCreditCard },
  { key: "listings", label: "Listings", icon: faHouse },
  { key: "account", label: "Account", icon: faUser },
  { key: "verification", label: "Verification", icon: faFileShield },
];

const FAQS: FAQ[] = [
  { q: "How do I know if a listing is real?", a: "Look for the 'Availability Confirmed' tag and check the 'Last Updated' date. We also recommend meeting the owner or agent at the property and verifying documents independently before making any payment. Never pay an advance without seeing the property and paperwork in person.", category: "listings" },
  { q: "Does Season Marketing verify property titles?", a: "No. A listing on our platform is not government approval or proof of ownership. We perform identity and authority checks on agents, and we label listings clearly, but legal title verification must be done by you and your lawyer.", category: "safety" },
  { q: "How do I report a suspicious listing?", a: "Click the 'Report Listing' button on any property detail page. Our moderation team reviews every report within 24 hours. You can also email us directly at ceo@seasonmarketing.com.pk with the listing URL.", category: "safety" },
  { q: "Is my contact information safe?", a: "Yes. Your contact details are only revealed to the advertiser when you explicitly choose to send an enquiry. We do not sell your data to third parties, and you can delete your account at any time.", category: "account" },
  { q: "What payment methods are accepted?", a: "Season Marketing does not process property payments. Any payment for a property should be made directly to the verified owner or agent through documented bank transfer. Never pay in cash without a receipt.", category: "payments" },
  { q: "How do I post a property for sale or rent?", a: "Create a free account, go to your dashboard, and click 'Post Property'. You'll need to add photos, a price, and a location. Verified agents get a 'Verified' badge after CNIC and authority checks.", category: "listings" },
  { q: "Can I edit or delete my listing later?", a: "Yes. From your dashboard, open the listing and choose 'Edit' or 'Delete'. Deleted listings are removed from search within a few minutes. Editing requires re-approval if you change the price significantly.", category: "account" },
  { q: "What does the 'Verified Agent' badge mean?", a: "A verified agent has submitted their CNIC and authority documents to Season Marketing. This badge confirms identity only — it does not guarantee the agent's listings are accurate or legally valid. Always verify property documents independently.", category: "verification" },
  { q: "How do I file a formal complaint?", a: "Visit our Contact page and select 'Formal complaint'. Our support team acknowledges complaints within 2 business hours and aims to resolve them within 3 business days. You can track your complaint status from your account dashboard.", category: "account" },
];

export default function HelpPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category>("all");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.filter((f) => {
      const matchesCat = category === "all" || f.category === category;
      const matchesQuery = !q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [query, category]);

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* HERO — tight, clean */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-brand-600">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            Support Centre
          </div>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            How can we help you today?
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600">
            Answers to common questions, safety guidelines, and direct access to our support team.
          </p>

          {/* Search */}
          <div className="mt-4 max-w-xl">
            <div className="relative flex items-center rounded-lg border border-neutral-200 bg-white transition focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/15">
              <FontAwesomeIcon icon={faMagnifyingGlass} className="ml-3 h-4 w-4 shrink-0 text-neutral-400" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for answers..." className="w-full border-none bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-neutral-400" />
            </div>
            <p className="mt-1.5 text-xs text-neutral-500">
              Try{" "}
              <button onClick={() => setQuery("payment")} className="font-semibold text-brand-600 hover:underline">payment</button>
              {", "}
              <button onClick={() => setQuery("safety")} className="font-semibold text-brand-600 hover:underline">safety</button>
              {" or "}
              <button onClick={() => setQuery("report")} className="font-semibold text-brand-600 hover:underline">report</button>
            </p>
          </div>
        </div>
      </section>

      {/* MAIN — tight spacing, 2 cols */}
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* LEFT: FAQ */}
          <div className="lg:col-span-2">
            <div className="rounded-xl border border-neutral-200 bg-white">
              <div className="border-b border-neutral-100 px-5 py-4">
                <h2 className="text-lg font-extrabold text-ink">Frequently Asked Questions</h2>
                <p className="mt-0.5 text-xs text-neutral-500">{filtered.length} article{filtered.length === 1 ? "" : "s"}{category !== "all" && ` in ${CATEGORIES.find((c) => c.key === category)?.label}`}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {CATEGORIES.map((c) => {
                    const active = category === c.key;
                    return (
                      <button key={c.key} onClick={() => setCategory(c.key)} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${active ? "border-brand-500 bg-brand-500 text-white" : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:bg-neutral-50"}`}>
                        <FontAwesomeIcon icon={c.icon} className="h-2.5 w-2.5" />
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="divide-y divide-neutral-100">
                {filtered.length === 0 ? (
                  <div className="flex flex-col items-center px-5 py-12 text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-400"><FontAwesomeIcon icon={faMagnifyingGlass} className="h-5 w-5" /></span>
                    <p className="mt-3 text-sm font-bold text-ink">No results found</p>
                    <p className="mt-1 text-xs text-neutral-500">Try a different keyword or <button onClick={() => { setQuery(""); setCategory("all"); }} className="font-semibold text-brand-600 hover:underline">reset filters</button>.</p>
                  </div>
                ) : (
                  filtered.map((faq, i) => {
                    const isOpen = openIndex === i;
                    return (
                      <div key={faq.q}>
                        <button onClick={() => setOpenIndex(isOpen ? null : i)} aria-expanded={isOpen} className="flex w-full items-start justify-between gap-3 px-5 py-4 text-left transition hover:bg-neutral-50">
                          <div className="flex-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600">{faq.category}</span>
                            <h3 className="mt-0.5 text-sm font-bold text-ink">{faq.q}</h3>
                          </div>
                          <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-transform ${isOpen ? "rotate-180 bg-brand-500 text-white" : "bg-neutral-100 text-neutral-500"}`}>
                            <FontAwesomeIcon icon={faChevronDown} className="h-3 w-3" />
                          </span>
                        </button>
                        <div className={`grid overflow-hidden transition-all duration-300 ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                          <div className="overflow-hidden">
                            <p className="px-5 pb-4 text-sm leading-relaxed text-neutral-600">{faq.a}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Safety rules */}
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/60">
              <div className="border-b border-amber-200 px-5 py-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-amber-100 text-amber-700"><FontAwesomeIcon icon={faTriangleExclamation} className="h-4 w-4" /></span>
                  <div>
                    <h2 className="text-base font-extrabold text-amber-950">Safety & Scam Prevention</h2>
                    <p className="text-xs text-amber-900/70">Follow these rules to protect yourself from fraud.</p>
                  </div>
                </div>
              </div>
              <ul className="grid gap-2 p-4 sm:grid-cols-2">
                {[
                  "Always visit the property in person before paying any token money.",
                  "Verify ownership documents (Fard, Registry) through a qualified lawyer.",
                  "Never transfer money to an unverified agent.",
                  "If a deal looks too good to be true, be cautious.",
                ].map((rule, i) => (
                  <li key={i} className="flex items-start gap-2 rounded-lg border border-amber-200/60 bg-white p-3">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-100 text-[10px] font-extrabold text-amber-800">{i + 1}</span>
                    <p className="text-xs font-medium leading-relaxed text-amber-950">{rule}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* RIGHT: Sidebar */}
          <aside className="space-y-4">
            {/* Contact */}
            <div className="rounded-xl border border-neutral-200 bg-white p-5">
              <h3 className="text-sm font-bold text-ink">Still need help?</h3>
              <p className="mt-1 text-xs text-neutral-500">Our support team is available during business hours.</p>
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                Replies within 24 hours
              </div>
              <div className="mt-3 space-y-2">
                <a href="mailto:ceo@seasonmarketing.com.pk" className="group flex items-start gap-3 rounded-lg p-2 transition hover:bg-neutral-50">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-neutral-500 group-hover:bg-brand-50 group-hover:text-brand-600"><FontAwesomeIcon icon={faEnvelope} className="h-3.5 w-3.5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-ink">Email</p>
                    <p className="truncate text-xs text-neutral-500">ceo@seasonmarketing.com.pk</p>
                  </div>
                </a>
                <a href="tel:+923405728128" className="group flex items-start gap-3 rounded-lg p-2 transition hover:bg-neutral-50">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-neutral-500 group-hover:bg-brand-50 group-hover:text-brand-600"><FontAwesomeIcon icon={faPhone} className="h-3.5 w-3.5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-ink">Phone</p>
                    <p className="text-xs text-neutral-500">+92 340 5728128</p>
                  </div>
                </a>
                <div className="flex items-start gap-3 rounded-lg p-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-neutral-500"><FontAwesomeIcon icon={faLocationDot} className="h-3.5 w-3.5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-ink">Office</p>
                    <p className="text-xs text-neutral-500">G-15/3, Islamabad</p>
                  </div>
                </div>
              </div>
              <Link href="/contact" className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-500 py-2 text-xs font-bold text-white transition hover:bg-brand-600">
                <FontAwesomeIcon icon={faHeadset} className="h-3 w-3" />
                Contact Support
              </Link>
            </div>

            {/* Report */}
            <div className="rounded-xl border border-neutral-200 bg-white p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><FontAwesomeIcon icon={faFileShield} className="h-4 w-4" /></span>
              <h3 className="mt-3 text-sm font-bold text-ink">Spotted a fake listing?</h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600">Our moderation team reviews every report within 24 hours. Help us keep the platform clean.</p>
              <Link href="/contact?category=report-scam" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700">
                Report a listing
                <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}