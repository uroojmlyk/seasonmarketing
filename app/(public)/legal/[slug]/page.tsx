// FILE PATH: app/(public)/legal/[slug]/page.tsx   (REPLACE)
// Legal pages (Privacy, Terms, Cookies, Listing Rules, ...). Mawad neeche LEGAL_DATA me hai, wahi badlein.
// Design: PageHero header (raasta, heading, kab update hua, parhne ka waqt), baayen sab documents ki list
// (laptop par saath chalti hai), beech me document, us ke neeche "sawal hai?" aur doosre documents.
// Purane links bhi chalte hain: /legal/refunds -> refund-policy (footer isi ko kholta hai).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faBan,
  faClock,
  faCookieBite,
  faCrown,
  faEnvelope,
  faFileContract,
  faFileLines,
  faHeadset,
  faRotateLeft,
  faScaleBalanced,
  faShieldHalved,
} from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import PageHero from "@/components/ui/PageHero";
import { SITE } from "@/lib/constants/site";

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
/** Purane / doosre naam (footer aur purane links) */
const ALIASES: Record<string, string> = { refunds: "refund-policy", "refund-and-cancellation": "refund-policy", "prohibited": "prohibited-content", "privacy-policy": "privacy", "terms-of-service": "terms" };
const docOf = (slug: string) => LEGAL_DATA[slug] ?? LEGAL_DATA[ALIASES[slug] ?? ""];
const keyOf = (slug: string) => (LEGAL_DATA[slug] ? slug : (ALIASES[slug] ?? slug));

export function generateStaticParams() {
  return [...LEGAL_KEYS, ...Object.keys(ALIASES)].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = docOf(slug);
  return {
    title: data ? `${data.title} | Season Marketing` : "Legal | Season Marketing",
    description: data?.intro,
    alternates: data ? { canonical: `/legal/${keyOf(slug)}` } : undefined,
  };
}

function anchorId(heading: string) {
  return heading
    .toLowerCase()
    .replace(/^\d+\.\s*/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
const cleanHeading = (h: string) => h.replace(/^\d+\.\s*/, "");

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = docOf(slug);
  if (!data) notFound();
  const key = keyOf(slug);
  const related = LEGAL_KEYS.filter((k) => k !== key).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#fffaf4] pb-20">
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Legal", href: "/legal/privacy" }, { label: data.shortTitle }]}
        title={data.title}
        text={data.intro}
      >
        <p className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[14.5px] text-white/80">
          <span className="inline-flex items-center gap-2">
            <FontAwesomeIcon icon={faClock} className="h-3.5 w-3.5 text-brand-400" />
            {data.readMinutes} min read
          </span>
          <span className="inline-flex items-center gap-2">
            <FontAwesomeIcon icon={faFileLines} className="h-3.5 w-3.5 text-brand-400" />
            Last updated {data.updated}
          </span>
        </p>
      </PageHero>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 pt-10 sm:px-6 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-10 lg:px-8 lg:pt-14">
        {/* ---------- Sab documents ---------- */}
        <nav aria-label="Legal documents" className="min-w-0 lg:sticky lg:top-28 lg:self-start">
          <p className="mb-3 px-1 text-[14px] font-bold text-night">All legal documents</p>
          <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:flex-col lg:gap-1 lg:overflow-visible">
            {LEGAL_KEYS.map((k) => {
              const d = LEGAL_DATA[k];
              const on = k === key;
              return (
                <li key={k} className="shrink-0">
                  <Link
                    href={`/legal/${k}`}
                    aria-current={on ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14.5px] font-semibold transition-colors ${
                      on ? "bg-night text-white" : "bg-white text-night/80 ring-1 ring-night/10 hover:text-night hover:ring-brand-300 lg:bg-transparent lg:ring-0 lg:hover:bg-white"
                    }`}
                  >
                    <FontAwesomeIcon icon={d.icon} className={`h-3.5 w-3.5 shrink-0 ${on ? "text-brand-400" : "text-brand-600"}`} />
                    <span className="whitespace-nowrap lg:whitespace-normal">{d.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* ---------- Document ---------- */}
        <div className="min-w-0">
          <article className="rounded-3xl bg-white p-6 ring-1 ring-night/10 sm:p-10">
            {data.sections.length > 2 && (
              <div className="mb-8 rounded-2xl bg-[#fffaf4] p-5 ring-1 ring-night/10">
                <p className="text-[14px] font-bold text-night">On this page</p>
                <ol className="mt-2.5 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
                  {data.sections.map((s, i) => (
                    <li key={s.heading}>
                      <a href={`#${anchorId(s.heading)}`} className="flex gap-2 text-[14.5px] text-night/75 underline-offset-4 hover:text-brand-700 hover:underline">
                        <span className="font-semibold text-brand-700">{i + 1}.</span>
                        {cleanHeading(s.heading)}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <div className="space-y-9">
              {data.sections.map((s, i) => (
                <section key={s.heading} id={anchorId(s.heading)} className="scroll-mt-28">
                  <h2 className="flex items-baseline gap-3 text-[1.25rem] font-bold leading-snug text-night sm:text-[1.35rem]">
                    <span className="font-wide text-[1rem] text-brand-600">{String(i + 1).padStart(2, "0")}</span>
                    {cleanHeading(s.heading)}
                  </h2>
                  <p className="mt-3 max-w-3xl text-[16px] leading-[1.75] text-night/80">{s.text}</p>
                </section>
              ))}
            </div>
            <p className="mt-10 rounded-2xl bg-[#dfecf1] p-5 text-[14.5px] leading-relaxed text-night/80">
              This page is a summary written to be clear. If anything here conflicts with the law of Pakistan, the law applies. For advice about a specific property, please talk to a qualified lawyer.
            </p>
          </article>

          {/* Sawal */}
          <div className="mt-6 flex flex-col gap-4 rounded-3xl bg-[linear-gradient(115deg,#241b31_0%,#43284a_50%,#7c3a2c_100%)] p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h2 className="text-[1.25rem] font-bold">Questions about this page?</h2>
              <p className="mt-1 text-[15px] text-white/85">Write to us and our team will reply within 2 working days.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Question about: ${data.title}`)}`}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[14.5px] font-semibold text-night transition-colors hover:bg-brand-500 hover:text-white"
              >
                <FontAwesomeIcon icon={faEnvelope} className="h-3.5 w-3.5" />
                Email us
              </a>
              <Link href="/contact" className="inline-flex h-11 items-center rounded-full px-5 text-[14.5px] font-semibold text-white ring-1 ring-white/40 transition-colors hover:bg-white hover:text-night">
                Contact page
              </Link>
            </div>
          </div>

          {/* Aur parhein */}
          <h2 className="mt-12 font-wide text-[1.4rem] font-semibold text-night">Keep reading</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {related.map((k) => {
              const d = LEGAL_DATA[k];
              return (
                <Link key={k} href={`/legal/${k}`} className="group flex flex-col rounded-2xl bg-white p-5 ring-1 ring-night/10 transition-[box-shadow] hover:shadow-[0_20px_40px_-28px_rgba(15,19,17,0.5)] hover:ring-brand-300">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ffe8d2] text-[#c24d00]">
                    <FontAwesomeIcon icon={d.icon} className="h-4 w-4" />
                  </span>
                  <span className="mt-4 text-[16px] font-bold text-night group-hover:text-brand-700">{d.title}</span>
                  <span className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-night/70">{d.intro}</span>
                  <span className="mt-auto inline-flex items-center gap-2 pt-4 text-[14px] font-semibold text-brand-700">
                    {d.readMinutes} min read
                    <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}