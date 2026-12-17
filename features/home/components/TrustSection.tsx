// FILE PATH: features/home/components/TrustSection.tsx   (REPLACE)
// "Why you can trust a listing here". Pakistan me sab se bara dar: fake file / fake owner.
// Pehle dar ka naam, phir hum kya check karte hain, phir 3 aasaan steps.
// (Ye sab asli features hain: listing ke saath CNIC + ownership documents lazmi, admin review.)
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faCamera, faFileShield, faFlag, faIdCard } from "@fortawesome/free-solid-svg-icons";
import { BODY_GAP, FadeIn, Section, SectionHeader } from "./HomeUI";

const CHECKS: { icon: IconDefinition; title: string; text: string }[] = [
  { icon: faIdCard, title: "Owner identity", text: "We check the CNIC of whoever posts the listing, front and back." },
  { icon: faFileShield, title: "Ownership papers", text: "Registry, transfer letter or allotment letter, or a signed authority letter from the owner." },
  { icon: faCamera, title: "Real details", text: "Our team reviews photos, price and location before anything goes live." },
  { icon: faFlag, title: "Report anything", text: "See something wrong? Report it and we look into it. Fake listings are removed." },
];

const STEPS: { title: string; text: string }[] = [
  { title: "Search", text: "Use the search box or the map. Only City is needed to start." },
  { title: "Visit", text: "Call or WhatsApp the owner and see the property in person." },
  { title: "Deal safely", text: "Check the papers yourself before you pay anything. Our guides show how." },
];

export default function TrustSection() {
  return (
    <Section tone="peach">
      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
        {/* Left: dar ka naam + 3 steps */}
        <div>
          <SectionHeader
            eyebrow="Your safety first"
            title={
              <>
                Fake files and fake owners stop <span className="text-brand-600">here.</span>
              </>
            }
            text="Property fraud is a real risk in Pakistan. No listing goes live on Season Marketing until our team has checked it."
          />
          <ol className={`${BODY_GAP} space-y-4`}>
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-white">{i + 1}</span>
                <span>
                  <span className="block text-[15px] font-semibold text-ink">{s.title}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-neutral-700">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
          <Link href="/help" className="mt-8 inline-flex h-10 items-center rounded-full bg-ink px-5 text-sm font-semibold text-white hover:bg-neutral-800">
            Read the buyer safety guide
          </Link>
        </div>

        {/* Right: hum kya check karte hain */}
        <div className="grid content-start grid-cols-2 gap-3 sm:gap-4">
          {CHECKS.map((c, i) => (
            <FadeIn key={c.title} delay={i * 60} className="h-full">
              <div className="h-full rounded-2xl bg-white p-4 ring-1 ring-brand-200/60 sm:p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white sm:h-10 sm:w-10">
                  <FontAwesomeIcon icon={c.icon} className="h-4 w-4" />
                </span>
                <h3 className="mt-3 text-[15px] font-semibold text-ink sm:mt-4 sm:text-base">{c.title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-neutral-700 sm:mt-1.5 sm:text-sm">{c.text}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </Section>
  );
}