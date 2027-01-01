// FILE PATH: features/properties/components/detail/PropertyDetail.tsx   (REPLACE)
// Ek property ka page. Koi dabba ya icon nahi: bara naam aur qeemat, tasveerein, phir har hissa ek saaf line ke neeche.
import Link from "next/link";
import type { DetailProperty } from "@/features/properties/lib/dbToProperty";
import { VIDEO_FILE_RE } from "@/lib/constants/listing-options";
import type { Property } from "@/lib/constants/data";
import {
  buildDescription, cityName, getFeatures, getGallery, localityOf, pricePerUnit,
  refId, typeLabel,
} from "@/features/properties/lib/propertyDetail";
import PropertyCard from "@/features/properties/components/PropertyCard";
import PropertyGallery from "./PropertyGallery";
import PropertyActions from "./PropertyActions";
import SectionNav from "./SectionNav";
import ContactCard from "./ContactCard";
import MobileContactBar from "./MobileContactBar";
import LoanCalculator from "./LoanCalculator";
import LocationMap from "./LocationMap";
import { formatPkr } from "@/lib/formatters/currency";
import { SEASON, whatsappLink } from "@/lib/constants/season";

// Har call / WhatsApp Season Marketing ke apne number par (lib/constants/site.ts).
// Pehle yahan farzi number (+92 300 1234567) laga tha.
const ADVERTISER_PHONE = SEASON.phone;

const AVAIL = {
  confirmed: { label: "Availability confirmed", dot: "bg-emerald-500", text: "text-emerald-700", bg: "bg-emerald-50" },
  stale: { label: "Availability not recently confirmed", dot: "bg-amber-500", text: "text-amber-700", bg: "bg-amber-50" },
  unknown: { label: "Availability unknown", dot: "bg-neutral-400", text: "text-neutral-600", bg: "bg-neutral-100" },
} as const;

const card = "border-t-2 border-ink pt-6 lg:pt-8";
const h2 = "font-wide text-[1.875rem] leading-[1.05] text-ink lg:text-[2.75rem]";

export default function PropertyDetail({
  property: p,
  similar,
}: {
  property: DetailProperty;
  similar: Property[];
}) {
  const gallery = getGallery(p);
  const description = buildDescription(p);
  const features = getFeatures(p);
  const perUnit = pricePerUnit(p);
  const sample = Boolean(p.isDummy);
  const live = !sample && !p.closed; // call / WhatsApp sirf asli aur maujood property par
  const ref = refId(p);
  const locality = localityOf(p);
  const city = cityName(p.city);
  const av = !live
      ? { label: "Sold out", dot: "bg-red-600", text: "text-red-700", bg: "bg-red-50" }
      : AVAIL[p.availability];
  const isSale = p.intent === "buy";

  const facts: { value: string; label: string }[] = [];
  if (p.beds) facts.push({ value: String(p.beds), label: p.beds > 1 ? "Bedrooms" : "Bedroom" });
  if (p.baths) facts.push({ value: String(p.baths), label: p.baths > 1 ? "Bathrooms" : "Bathroom" });
  facts.push({ value: p.area, label: "Area" });
  facts.push({ value: typeLabel(p.type), label: "Property type" });
  if (perUnit) facts.push({ value: perUnit, label: "Price per unit" });
  if (!sample) facts.push({ value: p.updated.replace(/^Updated\s*/i, ""), label: "Last updated" });

  const details: [string, string][] = [
    ["Reference ID", ref],
    ["Purpose", p.purpose],
    ["Property type", typeLabel(p.type)],
    ["City", city],
    ["Location", p.location],
    ["Area", p.area],
    ...(p.beds ? ([["Bedrooms", String(p.beds)]] as [string, string][]) : []),
    ...(p.baths ? ([["Bathrooms", String(p.baths)]] as [string, string][]) : []),
    ["Price", p.price],
    ...(p.extraDetails ?? []),
    ...(perUnit ? ([["Price per unit", perUnit]] as [string, string][]) : []),
    ["Availability", av.label],
    ...(sample ? [] : ([["Last updated", p.updated.replace(/^Updated\s*/i, "")]] as [string, string][])),
  ];

  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "details", label: "Details" },
    ...(p.videoUrl ? [{ id: "video", label: "Video" }] : []),
    ...(features.length ? [{ id: "features", label: "Features" }] : []),
    { id: "location", label: "Location" },
    { id: "finance", label: isSale ? "Loan estimate" : "Rent cost" },
    { id: "safety", label: "Safety" },
  ];

  const ldJson = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.title,
    description: description.join(" "),
    image: gallery.map((g) => g.src),
    offers: { "@type": "Offer", priceCurrency: "PKR", price: p.priceValue },
    address: { "@type": "PostalAddress", addressLocality: city, addressCountry: "PK", streetAddress: locality },
  };

  return (
    <div className="bg-white pb-28 pt-[92px] lg:pb-28 lg:pt-[116px]">
      {live && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ldJson) }} />}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb + actions */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Breadcrumb" className="flex min-w-0 flex-wrap items-center gap-x-2 text-[15px] font-medium text-neutral-700">
            <Link href="/" className="hover:text-brand-600">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/properties?intent=${p.intent}`} className="hover:text-brand-600">
              {isSale ? "For sale" : "For rent"}
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={`/properties?city=${p.city}&intent=${p.intent}`} className="hover:text-brand-600">{city}</Link>
            <span aria-hidden="true">/</span>
            <span className="max-w-[220px] truncate text-ink sm:max-w-xs">{locality}</span>
          </nav>
          <PropertyActions slug={p.slug} title={p.title} />
        </div>

        {/* Naam + qeemat */}
        <header className="mb-7 lg:mb-10">
          <h1 className="max-w-5xl font-wide text-[clamp(2.25rem,5.6vw,5rem)] leading-[0.98] text-ink">{p.title}</h1>
          <div className="mt-5 flex flex-col gap-4 lg:mt-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="text-[17px] text-neutral-800 lg:text-[19px]">
              <p>{p.location}</p>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-5 text-[16px]">
                <span className={`inline-flex items-center gap-2 font-bold ${av.text}`}>
                  <span className={`h-2.5 w-2.5 rounded-full ${av.dot}`} />
                  {av.label}
                </span>
                <span className="text-neutral-700">Ref {ref}</span>
              </p>
            </div>
            <div className="lg:text-right">
              <p className="font-wide text-[2.25rem] leading-none text-brand-700 lg:text-[3.25rem]">{p.price}</p>
              {perUnit && <p className="mt-2 text-[16px] text-neutral-700">{perUnit}</p>}
            </div>
          </div>
        </header>

        <PropertyGallery images={gallery} purpose={p.purpose} promoted={p.promoted && live} soldOut={!live} />

        {/* Body */}
        <div className="mt-6 grid gap-12 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
          <div className="min-w-0 space-y-14 lg:space-y-24">
            <SectionNav items={navItems} />

            {/* Overview */}
            <section id="overview" className={`${card} scroll-mt-44`}>
              <h2 className={h2}>Overview</h2>
              <dl className="mt-7 grid grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-3">
                {facts.map((f) => (
                  <div key={f.label} className="flex flex-col">
                    <dt className="text-[15px] text-neutral-700">{f.label}</dt>
                    <dd className="mt-1 break-words font-wide text-[1.375rem] leading-tight text-ink sm:text-[1.75rem]">{f.value}</dd>
                  </div>
                ))}
              </dl>

              <h3 className="mt-10 text-[20px] font-bold text-ink">About this property</h3>
              <div className="mt-3 max-w-2xl space-y-4 text-[17px] leading-[1.7] text-neutral-800">
                {description.map((d, i) => (
                  <p key={i}>{d}</p>
                ))}
              </div>
            </section>

            {/* Details */}
            <section id="details" className={`${card} scroll-mt-44`}>
              <h2 className={h2}>Property details</h2>
              <dl className="mt-5 grid gap-x-10 sm:grid-cols-2">
                {details.map(([k, v]) => (
                  <div key={`${k}-${v}`} className="flex items-baseline justify-between gap-4 border-b border-neutral-300 py-4 text-[16px]">
                    <dt className="shrink-0 text-neutral-700">{k}</dt>
                    <dd className="min-w-0 text-right font-bold text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Video (asli listings) */}
            {p.videoUrl && (
              <section id="video" className={`${card} scroll-mt-44`}>
                <h2 className={`${h2} mb-5`}>Video</h2>
                {VIDEO_FILE_RE.test(p.videoUrl) ? (
                  <video src={p.videoUrl} controls preload="metadata" className="aspect-video w-full rounded-2xl bg-black" />
                ) : (
                  <a href={p.videoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-14 items-center rounded-xl bg-ink px-8 text-[17px] font-bold text-white transition-colors hover:bg-brand-600">
                    Watch the video
                  </a>
                )}
              </section>
            )}

            {/* Features */}
            {features.length > 0 && (
            <section id="features" className={`${card} scroll-mt-44`}>
              <h2 className={h2}>Features and amenities</h2>
              <p className="mt-3 text-[16px] text-neutral-700">As listed by the advertiser. Ask them to confirm anything important to you.</p>
              <div className="mt-6 space-y-7">
                {features.map((g) => (
                  <div key={g.title}>
                    <h3 className="mb-2 text-[17px] font-bold text-brand-700">{g.title}</h3>
                    <ul className="grid gap-x-10 sm:grid-cols-2">
                      {g.items.map((it) => (
                        <li key={it.text} className="border-b border-neutral-300 py-3 text-[17px] font-semibold text-ink">
                          {it.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
            )}

            {/* Location */}
            <section id="location" className={`${card} scroll-mt-44`}>
              <h2 className={`${h2} mb-5`}>Location</h2>
              <LocationMap lat={p.lat} lng={p.lng} location={p.location} title={p.title} exact={!!p.descriptionText && typeof p.lat === "number"} />
            </section>

            {/* Finance */}
            <section id="finance" className={`${card} scroll-mt-44`}>
              <h2 className={`${h2} mb-5`}>{isSale ? "Home loan estimate" : "What renting will cost"}</h2>
              {isSale ? (
                <LoanCalculator price={p.priceValue} />
              ) : (
                <div>
                  <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-3">
                    {[
                      ["Each month", p.priceValue],
                      ["Over 6 months", p.priceValue * 6],
                      ["Over 12 months", p.priceValue * 12],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-[15px] text-neutral-700">{k}</dt>
                        <dd className="mt-1 font-wide text-[1.625rem] leading-tight text-ink">PKR {formatPkr(Number(v))}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-7 max-w-2xl text-[16px] leading-relaxed text-neutral-700">
                    Based on the listed monthly rent only. Ask the advertiser about the security deposit, yearly rent increase and utility bills, and get everything in a written agreement.
                  </p>
                </div>
              )}
            </section>

            {/* Safety */}
            <section id="safety" className="scroll-mt-44 rounded-xl bg-ink px-5 py-9 text-white sm:px-10 sm:py-12">
              <h2 className="font-wide text-[1.875rem] leading-[1.05] lg:text-[2.75rem]">Stay safe before you pay</h2>
              <ul className="mt-7">
                {[
                  "Visit the property in person before you pay anything.",
                  "Check the ownership papers yourself, or with a lawyer.",
                  "Never send an advance or token to someone you have not met.",
                  "Pay by bank transfer and keep a written receipt.",
                ].map((t) => (
                  <li key={t} className="border-t border-white/25 py-4 text-[17px] font-semibold leading-snug">
                    {t}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[16px] leading-relaxed text-white/85">Season Marketing does not verify ownership or legal title. A listing here is not government approval or a guarantee.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/help" className="inline-flex h-13 items-center rounded-xl bg-white px-6 text-[16px] font-bold text-ink transition-colors hover:bg-brand-500 hover:text-white">
                  Read safety tips
                </Link>
                <Link href={`/contact?category=report-scam&ref=${p.slug}`} className="inline-flex h-13 items-center rounded-xl border-2 border-white px-6 text-[16px] font-bold transition-colors hover:bg-white hover:text-ink">
                  Report this listing
                </Link>
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="min-w-0">
            <div className="lg:sticky lg:top-[104px]">
              {live ? (
                <ContactCard agent={null} phone={ADVERTISER_PHONE} propertyTitle={p.title} propertyRef={ref} slug={p.slug} />
              ) : (
                <div id="contact" className="scroll-mt-32 rounded-xl bg-neutral-100 p-7">
                  <h2 className="font-wide text-[1.875rem] leading-[1.05] text-ink">This property is sold out</h2>
                  <p className="mt-3 text-[17px] leading-relaxed text-neutral-800">
                    It is not available. Tell us what you need and our team will look for one for you.
                  </p>
                  <a
                    href={whatsappLink(`Hello, I am looking for a ${typeLabel(p.type).toLowerCase()} ${isSale ? "to buy" : "to rent"} in ${city}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 flex h-14 items-center justify-center rounded-xl bg-brand-500 text-[17px] font-bold text-white transition-colors hover:bg-brand-600"
                  >
                    Ask on WhatsApp
                  </a>
                  <Link href={`/properties?city=${p.city}&intent=${p.intent}`} className="mt-3 flex h-14 items-center justify-center rounded-xl border-2 border-ink text-[17px] font-bold text-ink transition-colors hover:bg-ink hover:text-white">
                    See more in {city}
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>

        {/* Similar */}
        {similar.length > 0 && (
          <section aria-labelledby="similar-h" className="mt-20 lg:mt-32">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <h2 id="similar-h" className="font-wide text-[2.25rem] leading-[1.02] text-ink lg:text-[4rem]">Similar properties</h2>
              </div>
              <Link href={`/properties?city=${p.city}&intent=${p.intent}`} className="hidden shrink-0 pb-1.5 text-[17px] font-bold text-ink underline decoration-brand-500 decoration-2 underline-offset-[7px] hover:text-brand-700 sm:inline-block">
                View all in {city}
              </Link>
            </div>

            <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-14">
              {similar.map((x) => (
                <PropertyCard key={x.slug} property={x} />
              ))}
            </div>
          </section>
        )}

        {/* Keep exploring */}
        <section aria-labelledby="explore-h" className="mt-20 lg:mt-28">
          <h2 id="explore-h" className="font-wide text-[2.25rem] leading-[1.02] text-ink lg:text-[4rem]">Keep exploring</h2>
          <div className="mt-6 border-t-2 border-ink lg:mt-10">
            {[
              { label: `More in ${locality}`, href: `/properties?city=${p.city}&locality=${encodeURIComponent(locality)}&intent=${p.intent}` },
              { label: `${typeLabel(p.type)}s ${isSale ? "for sale" : "for rent"} in ${city}`, href: `/properties?city=${p.city}&type=${p.type}&intent=${p.intent}` },
              { label: `${isSale ? "Rentals" : "Properties for sale"} in ${city}`, href: `/properties?city=${p.city}&intent=${isSale ? "rent" : "buy"}` },
              { label: `Properties on the map`, href: `/map-search?city=${p.city}` },
              { label: `Agents in ${city}`, href: `/agents?city=${p.city}` },
            ].map((c) => (
              <Link
                key={c.label}
                href={c.href}
                className="block border-b border-neutral-300 py-4 text-[19px] font-bold text-ink transition-[color,padding] duration-300 hover:pl-2 hover:text-brand-700 lg:text-[22px]"
              >
                {c.label}
              </Link>
            ))}
          </div>
        </section>
      </div>

      {live && <MobileContactBar price={p.price} phone={ADVERTISER_PHONE} title={p.title} propertyRef={ref} />}
    </div>
  );
}