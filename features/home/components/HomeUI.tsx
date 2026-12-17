// FILE PATH: features/home/components/HomeUI.tsx   (REPLACE)
// Home page ke sab sections ka ek jaisa design system:
// - Har section ki spacing barabar (py-14 / 16 / 20), ek hi container width.
// - Rang: black, charcoal, sand (garam off-white), peach aur orange. Saada white section koi nahi.
// - Ek hi heading scale (h2 28 / 34 / 40 px) aur heading ke baad content ka gap barabar (BODY_GAP).
// Fade-in sirf opacity + transform (blur nahi), ek IntersectionObserver, is liye tez.
// NOTE: is file me "use client" NAHI hai, taake BODY_GAP jaisi values server components me bhi chal saken.

import type { ReactNode } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";

export type Tone = "dark" | "charcoal" | "sand" | "peach";

const TONE: Record<Tone, string> = {
  dark: "bg-ink text-white",
  charcoal: "bg-[#141414] text-white",
  sand: "bg-[#f3eee6] text-ink",
  peach: "bg-brand-50 text-ink",
};

/** Heading ke baad content ka gap (sab sections me ek jaisa) */
export const BODY_GAP = "mt-8 lg:mt-10";

export const isDarkTone = (t: Tone) => t === "dark" || t === "charcoal";

export function Section({ id, tone = "sand", children, className = "" }: { id?: string; tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`${TONE[tone]} py-14 sm:py-16 lg:py-20 ${className}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  text,
  action,
  dark,
  center,
}: {
  eyebrow: string;
  title: ReactNode;
  text?: ReactNode;
  action?: { label: string; href: string };
  dark?: boolean;
  center?: boolean;
}) {
  return (
    <div className={`flex flex-col gap-5 ${center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"}`}>
      <div className="max-w-xl">
        <p className={`text-[13px] font-bold uppercase tracking-[0.14em] ${dark ? "text-brand-400" : "text-brand-600"}`}>{eyebrow}</p>
        <h2 className="mt-2.5 font-display text-[1.875rem] font-extrabold leading-[1.1] tracking-[-0.02em] sm:text-[2.125rem] lg:text-[2.5rem]">{title}</h2>
        {text && <p className={`mt-3 text-base leading-relaxed sm:text-[17px] ${dark ? "text-white/80" : "text-neutral-700"}`}>{text}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className={`group inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full px-5 text-sm font-semibold transition-colors md:self-auto ${
            dark ? "bg-white/10 text-white ring-1 ring-white/15 hover:bg-white/20" : "bg-ink text-white hover:bg-neutral-800"
          }`}
        >
          {action.label}
          <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

// FadeIn client component hai (alag file), yahan se bhi import ho sakta hai
export { FadeIn } from "./FadeIn";