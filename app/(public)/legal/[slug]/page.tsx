// FILE PATH: app/(public)/legal/[slug]/page.tsx   (FINAL)
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShieldHalved,
  faScaleBalanced,
  faCookieBite,
  faFileContract,
  faArrowRight,
  faChevronRight,
  faClock,
  faFileLines,
  faEnvelope,
  faCircleInfo,
  faArrowUpRightFromSquare,
  faPrint,
  faBan,
  faCrown,
  faRotateLeft,
  faHeadset,
} from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

interface LegalSection {
  heading: string;
  text: string;
}

interface LegalDoc {
  title: string;
  shortTitle: string;
  icon: IconDefinition;
  updated: string;
  intro: string;
  readMinutes: number;
  sections: LegalSection[];
}

const LEGAL_DATA: Record<string, LegalDoc> = {
  privacy: {
    title: "Privacy Policy",
    shortTitle: "Privacy",
    icon: faShieldHalved,
    updated: "October 2026",
    readMinutes: 4,
    intro: "How Season Marketing collects, uses, and protects the personal information you share with us.",
    sections: [
      { heading: "1. Information We Collect", text: "We collect information you provide directly to us, such as when you create an account, post a property listing, or contact us. This includes your name, email address, phone number, and property details. We also automatically collect certain technical information when you use our platform, such as IP address and browser type." },
      { heading: "2. How We Use Your Information", text: "We use the information we collect to operate, maintain, and improve our marketplace. This includes facilitating communication between buyers, sellers, and agents, moderating listings to prevent fraud, and sending you technical notices and support messages." },
      { heading: "3. Sharing of Information", text: "We do not sell your personal information. We may share your information with other users when you explicitly choose to enquire about a property. We may also share information with third-party service providers who perform services on our behalf, such as hosting and analytics." },
      { heading: "4. Data Security", text: "We implement appropriate technical and organisational measures to protect your personal information against unauthorised access, alteration, or destruction. However, no method of transmission over the internet is 100% secure." },
    ],
  },
  terms: {
    title: "Terms of Service",
    shortTitle: "Terms",
    icon: faScaleBalanced,
    updated: "October 2026",
    readMinutes: 5,
    intro: "The agreement between you and Season Marketing governing the use of our website, listings, and services.",
    sections: [
      { heading: "1. Acceptance of Terms", text: "By accessing or using the Season Marketing website, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services." },
      { heading: "2. User Responsibilities", text: "You are responsible for maintaining the confidentiality of your account and for all activities that occur under your account. You agree to provide accurate, current, and complete information when creating a listing." },
      { heading: "3. Prohibited Conduct", text: "You may not use our platform to post false, misleading, or fraudulent listings. You may not violate any laws, infringe on the rights of others, or attempt to interfere with the proper functioning of our website." },
      { heading: "4. Listing Accuracy Disclaimer", text: "Season Marketing does not guarantee the accuracy of any listing. Users are solely responsible for verifying all information, including property ownership, pricing, and legal status, before making any financial commitments." },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    shortTitle: "Cookies",
    icon: faCookieBite,
    updated: "October 2026",
    readMinutes: 3,
    intro: "What cookies we use, why we use them, and how you can control them in your browser.",
    sections: [
      { heading: "1. What Are Cookies", text: "Cookies are small text files that are stored on your device when you visit a website. They help us remember your preferences and understand how you use our platform." },
      { heading: "2. How We Use Cookies", text: "We use essential cookies to keep you logged in and secure. We also use analytics cookies to improve our search functionality and user experience." },
      { heading: "3. Managing Cookies", text: "You can control or delete cookies through your browser settings. However, disabling essential cookies may affect the functionality of our website." },
    ],
  },
  "listing-rules": {
    title: "Listing Rules & Guidelines",
    shortTitle: "Listing Rules",
    icon: faFileContract,
    updated: "October 2026",
    readMinutes: 4,
    intro: "The rules every advertiser must follow so the marketplace stays accurate, fair, and safe for everyone.",
    sections: [
      { heading: "1. Accuracy is Mandatory", text: "All listings must be accurate and up-to-date. The price, location, and features must reflect the actual property. Misleading photos or false prices will result in immediate removal." },
      { heading: "2. No Duplicate Listings", text: "You may not post the same property multiple times. Duplicate listings will be removed to ensure a fair marketplace for all users." },
      { heading: "3. Right to Advertise", text: "By posting a listing, you confirm that you are the owner of the property, an authorised agent, or have explicit permission to advertise the property." },
      { heading: "4. Prohibited Properties", text: "We do not allow the listing of properties that are legally disputed, have unclear ownership, or are under government acquisition." },
    ],
  },
  "prohibited-content": {
    title: "Prohibited Content Policy",
    shortTitle: "Prohibited Content",
    icon: faBan,
    updated: "October 2026",
    readMinutes: 3,
    intro: "Content that is not allowed on Season Marketing and will be removed immediately.",
    sections: [
      { heading: "1. Illegal or Fraudulent Listings", text: "We do not allow listings for properties that are legally disputed, have unclear ownership, are under government acquisition, or are being advertised without the owner's consent. Fraudulent listings will result in permanent account suspension." },
      { heading: "2. Discriminatory Content", text: "We do not allow content that discriminates based on race, religion, ethnicity, gender, or disability. Listings targeting specific groups with exclusionary language will be removed." },
      { heading: "3. Offensive or Misleading Media", text: "Images or videos that are offensive, misleading, or do not accurately represent the property are not allowed. Stock photos must be clearly labeled as such." },
      { heading: "4. Spam and Duplicate Listings", text: "Posting the same property multiple times, or using listing services for spam, is prohibited. Duplicate listings will be removed and repeated violations may lead to account suspension." },
    ],
  },
  "paid-promotion": {
    title: "Paid Promotion Terms",
    shortTitle: "Paid Promotions",
    icon: faCrown,
    updated: "October 2026",
    readMinutes: 4,
    intro: "Terms covering featured listings, promoted placements, and paid marketing products on Season Marketing.",
    sections: [
      { heading: "1. Clearly Labelled Promotions", text: "All paid promotions are clearly labelled as 'Promoted' or 'Featured'. Users can distinguish paid placements from organic search results at all times." },
      { heading: "2. Promotion Duration and Freshness", text: "Promoted listings must be reconfirmed for availability at least every 7 days. If a listing becomes stale, we will pause the promotion and notify the advertiser." },
      { heading: "3. No Guarantee of Results", text: "Paid promotions increase visibility but do not guarantee views, enquiries, or sales. Results depend on listing quality, price, and market conditions." },
      { heading: "4. Prohibited Promotions", text: "Properties with unresolved legal disputes, false claims, or prohibited content cannot be promoted. Violations may result in promotion cancellation without refund." },
    ],
  },
  "refund-policy": {
    title: "Refund & Cancellation Policy",
    shortTitle: "Refunds",
    icon: faRotateLeft,
    updated: "October 2026",
    readMinutes: 3,
    intro: "How refunds and cancellations are handled for subscriptions, promotions, and other paid services.",
    sections: [
      { heading: "1. Subscription Cancellation", text: "You may cancel your subscription at any time from your dashboard. Cancellation takes effect at the end of the current billing cycle. No partial refunds are issued for unused days." },
      { heading: "2. Promotion Cancellation", text: "If you cancel a paid promotion before it goes live, you are eligible for a full refund. Once a promotion has started, refunds are issued on a pro-rata basis for unused days." },
      { heading: "3. Refund Processing", text: "Approved refunds are processed within 7 business days to the original payment method. Please allow additional time for your bank to reflect the refund." },
      { heading: "4. Exceptions", text: "Refunds are not issued for violations of our Terms of Service or Prohibited Content Policy. If your account is suspended for policy violations, no refund will be provided." },
    ],
  },
  grievance: {
    title: "Grievance Process",
    shortTitle: "Grievance",
    icon: faHeadset,
    updated: "October 2026",
    readMinutes: 3,
    intro: "How to raise a formal complaint or grievance with Season Marketing, and how we resolve it.",
    sections: [
      { heading: "1. How to Submit a Grievance", text: "You can submit a grievance through our Contact page by selecting 'Formal complaint', or by emailing ceo@seasonmarketing.com.pk. Include your account email, the nature of the issue, and any relevant screenshots or URLs." },
      { heading: "2. Acknowledgment Timeline", text: "We acknowledge every formal grievance within 2 business hours during support hours. If received outside business hours, acknowledgment is sent by the next business day." },
      { heading: "3. Resolution Timeline", text: "We aim to resolve all grievances within 3 business days. If your case requires more time, we will provide a clear reason and the next update date." },
      { heading: "4. Escalation", text: "If you are not satisfied with the resolution, you may escalate to our management team by replying to the resolution email. Escalations are reviewed within 2 business days." },
    ],
  },
};

const LEGAL_KEYS = Object.keys(LEGAL_DATA);

export function generateStaticParams() {
  return LEGAL_KEYS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = LEGAL_DATA[slug];
  return {
    title: data ? `${data.title} | Season Marketing` : "Legal | Season Marketing",
    description: data?.intro,
  };
}

function anchorId(heading: string) {
  return heading
    .toLowerCase()
    .replace(/^\d+\.\s*/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function LegalContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = LEGAL_DATA[slug];
  if (!data) notFound();

  const related = LEGAL_KEYS.filter((k) => k !== slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-neutral-50 pb-20">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-neutral-500 sm:text-sm">
            <Link href="/" className="transition hover:text-ink">Home</Link>
            <FontAwesomeIcon icon={faChevronRight} className="h-2.5 w-2.5 text-neutral-300" />
            <Link href="/legal/privacy" className="transition hover:text-ink">Legal Centre</Link>
            <FontAwesomeIcon icon={faChevronRight} className="h-2.5 w-2.5 text-neutral-300" />
            <span className="text-ink">{data.shortTitle}</span>
          </nav>

          <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <FontAwesomeIcon icon={data.icon} className="h-4 w-4" />
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Legal Document</span>
              </div>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl lg:text-4xl">{data.title}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600">{data.intro}</p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-neutral-500 sm:text-xs">
                <span className="inline-flex items-center gap-1.5">
                  <FontAwesomeIcon icon={faClock} className="h-3 w-3 text-neutral-400" />
                  {data.readMinutes} min read
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FontAwesomeIcon icon={faCircleInfo} className="h-3 w-3 text-neutral-400" />
                  Last updated: {data.updated}
                </span>
              </div>
            </div>

            <div className="hidden shrink-0 sm:block">
              <Link href="/contact" className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-300 bg-white px-3.5 text-xs font-bold text-ink transition hover:border-ink hover:bg-neutral-50">
                <FontAwesomeIcon icon={faEnvelope} className="h-3 w-3" />
                Ask a question
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* LEFT: Sidebar */}
          <aside className="lg:col-span-4 xl:col-span-3">
            <div className="space-y-4 lg:sticky lg:top-24">
              <div className="rounded-xl border border-neutral-200 bg-white">
                <div className="border-b border-neutral-100 px-4 py-2.5">
                  <h2 className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Legal documents</h2>
                </div>
                <nav className="p-1.5">
                  {LEGAL_KEYS.map((key) => {
                    const item = LEGAL_DATA[key];
                    const active = key === slug;
                    return (
                      <Link key={key} href={`/legal/${key}`} aria-current={active ? "page" : undefined} className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition ${active ? "bg-brand-50 text-brand-700" : "text-neutral-600 hover:bg-neutral-50 hover:text-ink"}`}>
                        <FontAwesomeIcon icon={item.icon} className={`h-3 w-3 shrink-0 ${active ? "text-brand-500" : "text-neutral-400"}`} />
                        <span className="truncate">{item.title}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="rounded-xl border border-neutral-200 bg-white">
                <div className="border-b border-neutral-100 px-4 py-2.5">
                  <h2 className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">On this page</h2>
                </div>
                <nav className="p-1.5">
                  <ol className="space-y-0.5">
                    {data.sections.map((s, i) => (
                      <li key={i}>
                        <a href={`#${anchorId(s.heading)}`} className="block rounded-md px-2.5 py-1.5 text-[12px] leading-snug text-neutral-600 transition hover:bg-neutral-50 hover:text-ink">
                          <span className="mr-1.5 font-semibold text-neutral-400">{String(i + 1).padStart(2, "0")}</span>
                          {s.heading.replace(/^\d+\.\s*/, "")}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </div>
            </div>
          </aside>

          {/* RIGHT: Content */}
          <article className="lg:col-span-8 xl:col-span-9">
            <div className="rounded-xl border border-neutral-200 bg-white">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 px-5 py-3">
                <div className="flex items-center gap-2 text-[11px] font-medium text-neutral-500">
                  <FontAwesomeIcon icon={faFileLines} className="h-3 w-3 text-neutral-400" />
                  <span>{data.sections.length} {data.sections.length === 1 ? "section" : "sections"}</span>
                  <span className="text-neutral-300">·</span>
                  <span>Last updated {data.updated}</span>
                </div>
                <a href="mailto:ceo@seasonmarketing.com.pk" className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-600 transition hover:text-brand-700">
                  <FontAwesomeIcon icon={faEnvelope} className="h-3 w-3" />
                  ceo@seasonmarketing.com.pk
                </a>
              </div>

              <div className="px-5 sm:px-6">
                {data.sections.map((section, idx) => {
                  const id = anchorId(section.heading);
                  const num = String(idx + 1).padStart(2, "0");
                  const cleanHeading = section.heading.replace(/^\d+\.\s*/, "");
                  return (
                    <section key={idx} id={id} className={`scroll-mt-28 py-5 ${idx !== data.sections.length - 1 ? "border-b border-neutral-100" : ""}`}>
                      <div className="flex items-start gap-2.5">
                        <span className="mt-0.5 shrink-0 font-mono text-[11px] font-bold text-brand-500">{num}</span>
                        <div className="min-w-0 flex-1">
                          <h2 className="text-base font-bold tracking-tight text-ink sm:text-lg">{cleanHeading}</h2>
                          <p className="mt-2 text-sm leading-relaxed text-neutral-700">{section.text}</p>
                        </div>
                      </div>
                    </section>
                  );
                })}
              </div>

              <div className="border-t border-neutral-100 bg-neutral-50/60 px-5 py-4 sm:px-6">
                <div className="flex flex-col items-start justify-between gap-2.5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-bold text-ink">Have questions about this policy?</p>
                    <p className="mt-0.5 text-[11px] text-neutral-500">Our legal team responds to written enquiries within 2 business days.</p>
                  </div>
                  <Link href="/contact" className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-300 bg-white px-3.5 text-[11px] font-bold text-ink transition hover:border-ink hover:bg-white">
                    <FontAwesomeIcon icon={faEnvelope} className="h-3 w-3" />
                    Contact Legal
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-neutral-200 bg-white p-3.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-neutral-500">
                <FontAwesomeIcon icon={faCircleInfo} className="h-3 w-3" />
              </span>
              <p className="text-[11px] leading-relaxed text-neutral-600">
                <span className="font-semibold text-ink">Note:</span> This document is a summary for clarity. If anything here conflicts with applicable Pakistani law, the law prevails. For legal advice about a specific property, consult a qualified lawyer.
              </p>
            </div>
          </article>
        </div>

        {/* RELATED DOCUMENTS */}
        <section className="mt-10 sm:mt-14">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="text-[10px] font-bold uppercase tracking-widest text-neutral-500">Other legal documents</h2>
              <p className="mt-1 text-base font-bold text-ink sm:text-lg">Continue reading</p>
            </div>
            <Link href="/legal/privacy" className="hidden items-center gap-1.5 text-[11px] font-semibold text-brand-600 transition hover:text-brand-700 sm:inline-flex">
              View all
              <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" />
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((key) => {
              const item = LEGAL_DATA[key];
              return (
                <Link key={key} href={`/legal/${key}`} className="group flex flex-col rounded-xl border border-neutral-200 bg-white p-4 transition hover:border-neutral-300">
                  <div className="flex items-start justify-between">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-100 text-neutral-500 transition group-hover:bg-brand-50 group-hover:text-brand-600">
                      <FontAwesomeIcon icon={item.icon} className="h-3 w-3" />
                    </span>
                    <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="h-3 w-3 text-neutral-300 transition group-hover:text-brand-500" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-ink">{item.title}</h3>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-neutral-500">{item.intro}</p>
                  <p className="mt-2 text-[10px] font-medium text-neutral-400">{item.readMinutes} min read</p>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-neutral-50 pt-24"><p className="text-sm font-medium text-neutral-500">Loading...</p></div>}>
      <LegalContent params={params} />
    </Suspense>
  );
}