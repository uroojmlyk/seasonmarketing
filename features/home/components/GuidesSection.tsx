// FILE PATH: features/home/components/GuidesSection.tsx   (REPLACE)
// Guides (safety checklist, rent agreement, listing tips). Data: lib/constants/data.ts -> guides.
// Desktop: 3 column. Tablet: 2. Mobile: chhoti list (tasveer baayen).
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { guides } from "@/lib/constants/data";
import { BODY_GAP, Section, SectionHeader } from "./HomeUI";

export default function GuidesSection() {
  if (!guides.length) return null;
  return (
    <Section tone="sky">
      <SectionHeader
        title="Read this before you pay a token"
        text="Short, practical guides for buyers, tenants and owners in Pakistan."
        action={{ label: "Visit the help centre", href: "/help" }}
      />
      <div className={`${BODY_GAP} grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3`}>
        {guides.map((g, i) => (
          <Link key={g.slug} href="/help" style={{ "--i": i * 1.4 } as CSSProperties} className={`rv rv-up group flex gap-4 sm:block ${i === 2 ? "sm:hidden lg:block" : ""}`}>
            <div className="relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl bg-stone sm:aspect-[16/10] sm:w-full sm:rounded-[20px]">
              <Image src={g.image} alt="" fill sizes="(max-width:640px) 96px, 33vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
            </div>
            <div className="min-w-0 py-1 sm:pt-4">
              <p className="text-[13px] text-night/60">
                <span className="font-semibold text-brand-700">{g.category}</span>, {g.readTime}
              </p>
              <h3 className="mt-1.5 text-[17px] font-semibold leading-snug decoration-brand-500 underline-offset-4 group-hover:underline sm:text-lg">{g.title}</h3>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}