// FILE PATH: components/layout/Footer.tsx   (REPLACE)
// 1) Rabta: call, WhatsApp, daftar. Khule likhe hue, hover par sirf neeche patli lakeer (koi dabba ya narangi rang nahi).
// 2) Logo + kaam ke links.   3) Neeche ki patti: qanooni links aur copyright.
import Link from "next/link";
import BrandLogo from "@/components/ui/BrandLogo";
import { SITE } from "@/lib/constants/site";
import { whatsappLink } from "@/lib/constants/season";

const COLUMNS = [
  {
    title: "Find property",
    links: [
      { label: "Homes for sale", href: "/properties?intent=buy&category=homes" },
      { label: "Homes for rent", href: "/properties?intent=rent&category=homes" },
      { label: "Plots", href: "/properties?intent=buy&category=plots" },
      { label: "Shops and offices", href: "/properties?intent=buy&category=commercial" },
      { label: "Housing societies", href: "/societies" },
      { label: "Search on map", href: "/map-search" },
    ],
  },
  {
    title: "Cities",
    links: [
      { label: "Lahore", href: "/areas/lahore" },
      { label: "Karachi", href: "/areas/karachi" },
      { label: "Islamabad", href: "/areas/islamabad" },
      { label: "Peshawar", href: "/areas/peshawar" },
      { label: "Quetta", href: "/areas/quetta" },
    ],
  },
  {
    title: "Sell and earn",
    links: [
      { label: "Post a property", href: "/dashboard/listings/new" },
      { label: "Join as an agent", href: "/register" },
      { label: "Advertise with us", href: "/advertise" },
      { label: "Find an agent", href: "/agents" },
    ],
  },
  {
    title: "Season Marketing",
    links: [
      { label: "About us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Help and safety", href: "/help" },
      { label: "Report a listing", href: "/help#report" },
      { label: "Sign in", href: "/sign-in" },
    ],
  },
];

const LEGAL = [
  { label: "Terms", href: "/legal/terms" },
  { label: "Privacy", href: "/legal/privacy" },
  { label: "Cookies", href: "/legal/cookies" },
  { label: "Listing rules", href: "/legal/listing-rules" },
  { label: "Paid promotion", href: "/legal/paid-promotion" },
  { label: "Refunds", href: "/legal/refunds" },
];

// Jis account ka asli link yahan likh dein sirf woh nazar aata hai ("#" wale chhupe rehte hain)
const SOCIALS = [
  { label: "Facebook", href: "#" },
  { label: "Instagram", href: "#" },
  { label: "YouTube", href: "#" },
  { label: "LinkedIn", href: "#" },
];

export default function Footer() {
  const phone = SITE.phone.replace(/^\+92(\d{3})(\d{7})$/, "0$1 $2");
  const socials = SOCIALS.filter((x) => x.href !== "#");
  const contact = [
    { label: "Call us", value: phone, note: SITE.supportHours.replace(" (PKT)", ""), href: SITE.phoneHref },
    { label: "WhatsApp", value: "Send a message", note: "The fastest way to reach us", href: whatsappLink("Hello, I need help."), ext: true },
    { label: "Visit our office", value: "G-15/3, Islamabad", note: "Office 181, Main Double Road", href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.address)}`, ext: true },
  ];
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8 lg:pt-20">
        {/* 1. Rabta */}
        <ul className="grid gap-y-9 border-b border-white/20 pb-12 md:grid-cols-3 md:gap-x-10 lg:pb-16">
          {contact.map((c) => (
            <li key={c.label}>
              <span className="block text-[15px] font-semibold text-white/75">{c.label}</span>
              <a
                href={c.href}
                {...(c.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="mt-1.5 inline-block whitespace-nowrap bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-[position:0_100%] bg-no-repeat pb-1 font-wide text-[1.625rem] leading-tight transition-[background-size,color] duration-300 hover:bg-[length:100%_2px] hover:text-brand-400 focus-visible:bg-[length:100%_2px] md:text-[1.375rem] lg:text-[1.875rem]"
              >
                {c.value}
              </a>
              <span className="mt-1 block text-[15px] text-white/75">{c.note}</span>
            </li>
          ))}
        </ul>

        {/* 2. Logo + links */}
        <div className="grid gap-12 py-14 lg:grid-cols-[1.25fr_3fr] lg:gap-16 lg:py-20">
          <div>
            <Link href="/" aria-label="Season Marketing home" className="inline-block">
              <BrandLogo className="h-[58px] sm:h-[68px] lg:h-[84px]" />
            </Link>
            <p className="mt-6 max-w-[280px] text-[16px] leading-relaxed text-white/75">Buy, rent and sell property across Pakistan.</p>
            <a href={`mailto:${SITE.email}`} className="mt-4 inline-block text-[16px] font-semibold underline decoration-brand-500 decoration-2 underline-offset-[6px] hover:text-brand-400">
              {SITE.email}
            </a>
            {socials.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
                {socials.map((x) => (
                  <li key={x.label}>
                    <a href={x.href} target="_blank" rel="noopener noreferrer" className="text-white/75 hover:text-brand-400">
                      {x.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
            {COLUMNS.map((col) => (
              <div key={col.title} className="min-w-0">
                <h3 className="border-b border-white/20 pb-3 text-[16px] font-bold">{col.title}</h3>
                <ul className="mt-3 text-[15.5px]">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link href={l.href} prefetch={false} className="block py-[7px] text-white/75 transition-[color,transform] duration-300 hover:translate-x-1 hover:text-brand-400">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </div>

      {/* 3. Neeche ki patti */}
      <div className="border-t border-white/20">
        <div className="mx-auto max-w-7xl px-4 py-6 text-[14px] leading-relaxed text-white/70 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {LEGAL.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} prefetch={false} className="hover:text-brand-400">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="shrink-0">&copy; 2027 {SITE.name}</p>
          </div>
          <p className="mt-4">A listing here is not government approval or proof of ownership. Check the original papers before you pay.</p>
        </div>
      </div>
    </footer>
  );
}