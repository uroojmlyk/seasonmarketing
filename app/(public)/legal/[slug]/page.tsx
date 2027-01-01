// FILE PATH: app/(public)/legal/[slug]/page.tsx   (REPLACE)
// Legal pages (Privacy, Terms, Cookies, Listing Rules, ...). Mawad neeche LEGAL_DATA me hai, wahi badlein.
// Design: har shart do dafa likhi hai. Baayen ek seedhi line jo har koi samajh le (SIMPLE), daayen asal qanooni text.
// Upar document ka bara naam aur baaki documents ki patti (scroll par bhi saath), koi tasveer nahi: yeh parhne ka page hai.
// Purane links bhi chalte hain: /legal/refunds -> refund-policy (footer isi ko kholta hai).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE } from "@/lib/constants/site";

interface LegalSection {
  heading: string;
  text: string;
}

interface LegalDoc {
  title: string;
  shortTitle: string;
  updated: string;
  intro: string;
  readMinutes: number;
  sections: LegalSection[];
}

const LEGAL_DATA: Record<string, LegalDoc> = {
  privacy: {
    title: "Privacy Policy",
    shortTitle: "Privacy",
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

/** Har hisse ka saada matlab, usi tarteeb me jis me LEGAL_DATA ke sections hain */
const SIMPLE: Record<string, string[]> = {
  "privacy": [
    "You give us your name, phone, email and property details. We also see basic technical details, like your IP address.",
    "We use them to run the website, connect buyers and sellers, and stop fraud.",
    "We never sell your data. An advertiser sees your details only when you send an enquiry.",
    "We protect your data, but nothing on the internet is 100% safe.",
  ],
  "terms": [
    "If you use this website, you agree to these rules.",
    "Keep your account safe, and write true details in your listing.",
    "No fake listings. Do not break the law or harm the website.",
    "Check everything yourself before you pay: owner, price and papers.",
  ],
  "cookies": [
    "Cookies are small files that help a website remember you.",
    "Some keep you signed in. Some help us make search better.",
    "You can turn them off in your browser, but some parts may stop working.",
  ],
  "listing-rules": [
    "Price, place and photos must be true.",
    "Post each property one time only.",
    "Post only if you are the owner, or the owner allowed you.",
    "No disputed land, and no property with unclear ownership.",
  ],
  "prohibited-content": [
    "A fake listing means your account is closed for good.",
    "No listing may shut people out for their religion, race, gender or disability.",
    "Photos must show the real property. Stock photos must say so.",
    "Posting the same property again and again can close your account.",
  ],
  "paid-promotion": [
    "Every paid listing says Promoted or Featured.",
    "Tell us every 7 days that the property is still available.",
    "Promotion brings more eyes. It does not promise a sale.",
    "Disputed or false listings cannot be promoted, and the money may not come back.",
  ],
  "refund-policy": [
    "Cancel any time. Your plan keeps working until the period you paid for ends.",
    "Cancel before the promotion starts and get all your money back. After it starts, you get back the unused days.",
    "Your refund is sent within 7 working days.",
    "If you break the rules, there is no refund.",
  ],
  "grievance": [
    "Use the Contact page or email us, and send proof if you have it.",
    "We tell you we got it within 2 working hours.",
    "We try to solve it in 3 working days.",
    "Still not happy? Reply to our email and our managers will look at it.",
  ],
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

  const simple = SIMPLE[key] ?? [];

  return (
    <div className="bg-white">
      <header className="mx-auto max-w-7xl px-4 pb-10 pt-[112px] sm:px-6 lg:px-8 lg:pb-16 lg:pt-[168px]">
        <h1 className="max-w-5xl font-wide text-[clamp(2.75rem,8vw,7rem)] leading-[0.94] text-ink">{data.title}</h1>
        <div className="mt-7 grid gap-3 text-[17px] leading-relaxed text-neutral-800 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16 lg:text-[20px]">
          <p className="max-w-2xl">{data.intro}</p>
          <p className="text-[16px] text-neutral-600">
            Updated {data.updated}. {data.readMinutes} minutes to read.
          </p>
        </div>
      </header>

      {/* ---------- Saare documents ---------- */}
      <nav aria-label="Legal documents" className="bg-ink text-white">
        <ul className="mx-auto flex max-w-7xl gap-x-8 overflow-x-auto px-4 [scrollbar-width:none] sm:px-6 lg:justify-between lg:gap-x-5 lg:px-8">
          {LEGAL_KEYS.map((k) => (
            <li key={k} className="shrink-0">
              <Link href={`/legal/${k}`} prefetch={false} aria-current={k === key ? "page" : undefined} className={`block border-b-4 pb-4 pt-5 text-[16px] font-bold transition-colors ${k === key ? "border-brand-500" : "border-transparent text-white/80 hover:text-white"}`}>
                {LEGAL_DATA[k].shortTitle}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* ---------- Shartein: baayen saada, daayen poora ---------- */}
      <article className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div aria-hidden="true" className="hidden grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-20 border-b-2 border-ink pb-3 pt-16 text-[16px] font-bold text-ink lg:grid">
          <p>In simple words</p>
          <p>The full text</p>
        </div>
        {data.sections.map((s, i) => (
          <section key={s.heading} id={anchorId(s.heading)} className="grid scroll-mt-24 gap-6 border-b border-neutral-300 py-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20 lg:py-16">
            <p className="font-wide text-[1.625rem] leading-[1.18] text-ink lg:text-[2.5rem] lg:leading-[1.12]">{simple[i] ?? cleanHeading(s.heading)}</p>
            <div>
              <h2 className="text-[18px] font-bold text-ink">{cleanHeading(s.heading)}</h2>
              <p className="mt-2.5 text-[16.5px] leading-[1.75] text-neutral-700">{s.text}</p>
            </div>
          </section>
        ))}
        <p className="max-w-3xl py-10 text-[16px] leading-relaxed text-neutral-700 lg:py-14">
          The simple words are there to help you. The full text is what counts. If anything here conflicts with the law of Pakistan, the law applies. For advice about a specific property, please talk to a qualified lawyer.
        </p>
      </article>

      {/* ---------- Sawal ---------- */}
      <section className="bg-neutral-100">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:py-24">
          <div>
            <h2 className="font-wide text-[2.25rem] leading-[1.02] text-ink lg:text-[3.5rem]">Something not clear?</h2>
            <p className="mt-3 text-[17px] text-neutral-800 lg:text-[19px]">Write to us. Our team replies within 2 working days.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Question about: ${data.title}`)}`} className="inline-flex h-14 items-center rounded-xl bg-brand-500 px-8 text-[17px] font-bold text-white transition-colors hover:bg-ink">
              Email us
            </a>
            <Link href="/contact" className="inline-flex h-14 items-center rounded-xl border-2 border-ink px-8 text-[17px] font-bold text-ink transition-colors hover:bg-ink hover:text-white">
              Contact page
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}