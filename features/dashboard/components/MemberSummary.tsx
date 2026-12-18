// FILE PATH: features/dashboard/components/MemberSummary.tsx   (NEW)
// Dashboard home (Buyer, Owner, Agent, Partner) ke upar: sign up ki nayi info ke hisab se
// - member card (photo, naam, category, profile %)
// - profile me kya baqi hai (seedha us section par link)
// - "Picked for you": Future Business Interests (city, societies, interest type) se seedhe search links
// - jin Season Marketing services me interest dikhaya
// Purane users (jin ke paas naye form ki details nahi) ke liye kuch nahi dikhata.
"use client";

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCircleCheck, faLocationDot, faMagnifyingGlass, faUserPen, faWallet } from "@fortawesome/free-solid-svg-icons";
import { isPublicRoleId } from "@/lib/auth/role-config";
import { INTERESTS, labelOf } from "@/lib/auth/role-fields";
import EnrolPreview from "@/features/auth/components/enrolment/EnrolPreview";
import { draftFromProfile, interestTypesOf } from "@/features/auth/components/enrolment/mapping";
import { profileCompleteness, useAccountProfile } from "./BusinessProfile";

/** Property type -> search page ke params */
const TYPE_PARAMS: Record<string, { category: string; type?: string }> = {
  House: { category: "homes", type: "house" },
  "Flat / Apartment": { category: "homes", type: "flat" },
  "Upper portion": { category: "homes", type: "upper-portion" },
  "Lower portion": { category: "homes", type: "lower-portion" },
  Penthouse: { category: "homes", type: "penthouse" },
  "Farm house": { category: "homes", type: "farm-house" },
  Room: { category: "homes", type: "room" },
  "Residential plot": { category: "plots", type: "residential-plot" },
  "Commercial plot": { category: "plots", type: "commercial-plot" },
  "Plot file": { category: "plots" },
  "Agricultural land": { category: "plots" },
  Shop: { category: "commercial", type: "shop" },
  Office: { category: "commercial", type: "office" },
  Building: { category: "commercial" },
  Warehouse: { category: "commercial" },
  Factory: { category: "commercial" },
  // Enrollment form ke "Business interest type"
  Houses: { category: "homes", type: "house" },
  "Apartments / flats": { category: "homes", type: "flat" },
  "Farm houses": { category: "homes", type: "farm-house" },
  "Residential plots": { category: "plots", type: "residential-plot" },
  "Commercial plots": { category: "plots", type: "commercial-plot" },
  "Commercial files": { category: "plots" },
  "Shops and offices": { category: "commercial" },
  "Plaza / mall": { category: "commercial" },
};

const citySlug = (c: string) => c.toLowerCase().trim().replace(/\s+/g, "-");

function searchHref(intent: string, city?: string, type?: string) {
  const p = new URLSearchParams({ intent });
  if (city) p.set("city", citySlug(city));
  const t = type ? TYPE_PARAMS[type] : undefined;
  if (t) {
    p.set("category", t.category);
    if (t.type) p.set("type", t.type);
  }
  return `/properties?${p.toString()}`;
}

export default function MemberSummary() {
  const { profile, loading } = useAccountProfile();

  if (loading) return <div className="h-48 animate-pulse rounded-2xl bg-neutral-200/60" />;
  if (!profile || !profile.business.enrolment || !isPublicRoleId(profile.role)) return null;

  const e = profile.business.enrolment;
  const { pct, missing } = profileCompleteness(profile);
  const cities = e.interest?.cities ?? [];
  const allTypes = interestTypesOf(e);
  // Sirf wo types jin ki search ho sakti hai ("Rent" se rent wali search)
  const types = allTypes.filter((t) => TYPE_PARAMS[t]);
  const intent = allTypes.includes("Rent") && !types.length ? "rent" : "buy";
  const services = (profile.business.interests ?? []).map((x) => labelOf(INTERESTS, x));

  // Sab se pehle "type in city" jod, phir sirf cities, phir sirf types
  const picks: { label: string; href: string }[] = [];
  for (const c of cities.slice(0, 3)) for (const t of types.slice(0, 2)) picks.push({ label: `${t} in ${c}`, href: searchHref(intent, c, t) });
  const cityLinks = cities.slice(0, 6).map((c) => ({ label: c, href: searchHref(intent, c) }));
  const typeLinks = types.slice(0, 8).map((t) => ({ label: t, href: searchHref(intent, undefined, t) }));
  if (allTypes.includes("Rent") && intent === "buy") typeLinks.push({ label: "For rent", href: searchHref("rent", cities[0]) });
  const societyLinks = (e.interest?.societies ?? []).slice(0, 6);

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="grid lg:grid-cols-[340px_minmax(0,1fr)]">
        {/* Member card */}
        <div className="bg-ink p-4 sm:p-5">
          <EnrolPreview d={draftFromProfile(profile)} role={profile.role} pct={pct} />
          <Link
            href="/dashboard/profile"
            className="mt-3 flex h-10 items-center justify-center gap-2 rounded-xl bg-white/10 text-[13px] font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-white/20"
          >
            <FontAwesomeIcon icon={faUserPen} className="h-3 w-3" /> Edit my profile
          </Link>
        </div>

        <div className="min-w-0 space-y-5 p-4 sm:p-6">
          {/* Profile strength */}
          <div>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-bold text-ink">{pct === 100 ? "Your profile is complete" : "Finish your profile"}</h2>
              <span className="text-[13px] font-bold text-brand-700">{pct}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-100">
              <div className="h-full rounded-full bg-brand-500 transition-[width] duration-500" style={{ width: `${pct}%` }} />
            </div>
            {missing.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {missing.slice(0, 4).map((m) => (
                  <Link
                    key={m.label}
                    href={`/dashboard/profile#section-${m.section}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-brand-50 px-3 text-[12.5px] font-semibold text-brand-800 ring-1 ring-brand-200 transition-colors hover:bg-brand-100"
                  >
                    + {m.label}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-emerald-700">
                <FontAwesomeIcon icon={faCircleCheck} className="h-3.5 w-3.5" /> Complete profiles get approved faster and get more enquiries.
              </p>
            )}
          </div>

          {/* Picked for you */}
          {(cities.length > 0 || types.length > 0 || societyLinks.length > 0) && (
            <div className="border-t border-neutral-100 pt-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[15px] font-bold text-ink">Picked for you</h2>
                {e.interest?.budget && (
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-neutral-600">
                    <FontAwesomeIcon icon={faWallet} className="h-3 w-3" /> {e.interest.budget}
                  </span>
                )}
              </div>
              <p className="text-[12.5px] text-neutral-500">From the city, housing societies and business interests you chose.</p>

              {picks.length > 0 && (
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {picks.slice(0, 4).map((p) => (
                    <Link
                      key={p.label}
                      href={p.href}
                      className="group flex items-center justify-between gap-3 rounded-xl bg-neutral-50 px-3.5 py-3 ring-1 ring-black/[0.05] transition-all hover:-translate-y-px hover:bg-white hover:ring-brand-300"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink text-brand-400">
                          <FontAwesomeIcon icon={faMagnifyingGlass} className="h-3 w-3" />
                        </span>
                        <span className="truncate text-[13.5px] font-semibold text-ink">{p.label}</span>
                      </span>
                      <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600" />
                    </Link>
                  ))}
                </div>
              )}

              <div className="mt-3 flex flex-wrap gap-1.5">
                {cityLinks.map((l) => (
                  <Link key={l.label} href={l.href} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-ink px-3 text-[12.5px] font-semibold text-white hover:bg-neutral-800">
                    <FontAwesomeIcon icon={faLocationDot} className="h-2.5 w-2.5 text-brand-400" /> {l.label}
                  </Link>
                ))}
                {typeLinks.map((l) => (
                  <Link key={l.label} href={l.href} className="inline-flex h-8 items-center rounded-full bg-white px-3 text-[12.5px] font-semibold text-ink ring-1 ring-black/[0.1] hover:ring-ink">
                    {l.label}
                  </Link>
                ))}
                {societyLinks.map((name) => (
                  <Link
                    key={name}
                    href={`/properties?${new URLSearchParams({ intent, ...(cities[0] ? { city: citySlug(cities[0]) } : {}), q: name }).toString()}`}
                    className="inline-flex h-8 items-center rounded-full bg-brand-50 px-3 text-[12.5px] font-semibold text-brand-800 ring-1 ring-brand-200 hover:bg-brand-100"
                  >
                    {name}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {services.length > 0 && (
            <div className="border-t border-neutral-100 pt-5">
              <h2 className="text-[15px] font-bold text-ink">Services you asked about</h2>
              <p className="text-[12.5px] text-neutral-500">Our team will contact you about these on WhatsApp.</p>
              <ul className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
                {services.map((s) => (
                  <li key={s} className="flex items-center gap-2 text-[13px] font-medium text-neutral-800">
                    <FontAwesomeIcon icon={faCircleCheck} className="h-3.5 w-3.5 text-brand-500" /> {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}