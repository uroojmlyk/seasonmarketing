// FILE PATH: features/home/components/GuidesSection.tsx   (REPLACE)
// Mobile: chhoti list (photo left). Tablet: 2, desktop: 3 cards.
// Guides (safety checklist, rent agreement, listing tips). Data: lib/constants/data.ts -> guides.
import Image from "next/image";
import Link from "next/link";
import { guides } from "@/lib/constants/data";
import { BODY_GAP, FadeIn, Section, SectionHeader } from "./HomeUI";

export default function GuidesSection() {
  if (!guides.length) return null;
  return (
    <Section tone="sand">
      <SectionHeader eyebrow="Guides" title="Know before you pay" text="Short, practical guides written for buyers, tenants and owners in Pakistan." action={{ label: "Help centre", href: "/help" }} />
      <div className={`${BODY_GAP} grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5`}>
        {guides.map((g, i) => (
          <FadeIn key={g.slug} delay={i * 60} className={i === 2 ? "sm:hidden lg:block" : ""}>
            <Link href="/help" className="group flex h-full gap-4 rounded-2xl bg-white p-3 ring-1 ring-black/[0.06] transition hover:ring-black/15 sm:block sm:p-0 sm:overflow-hidden">
              <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:aspect-[16/9] sm:w-full sm:rounded-none">
                <Image src={g.image} alt="" fill sizes="(max-width:640px) 96px, 33vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
              </div>
              <div className="min-w-0 py-1 sm:p-5">
              <p className="text-xs font-semibold text-brand-600">
                {g.category} · <span className="text-neutral-600">{g.readTime}</span>
              </p>
              <h3 className="mt-1 text-[15px] font-semibold leading-snug text-ink group-hover:underline group-hover:decoration-brand-500 group-hover:underline-offset-4 sm:text-base">{g.title}</h3>
              </div>
            </Link>
          </FadeIn>
        ))}
      </div>
    </Section>
  );
}