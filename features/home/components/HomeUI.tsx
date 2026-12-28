// FILE PATH: features/home/components/HomeUI.tsx   (REPLACE)
// Home page ka design system (naya):
// - Rang: safed, halka grey aur kaala. Orange sirf buttons, links aur nishano par.
// - Animation: "rv" class wali cheez screen par aate hi halki si saaf hoti hai (InView.tsx + globals.css).
// - Headings: poori site wala ek hi font, mota. Upar chhote ALL CAPS label nahi.
// - Har section ki spacing aur container ek jaisa.
// Purane tones (dark, charcoal, sand, peach) bhi chalte hain, taake purani files na tootein.
// NOTE: is file me "use client" NAHI hai, taake ye server components me bhi chale.

import type { ReactNode } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import InView from "./InView";

export type Tone = "ivory" | "apricot" | "dusk" | "sky" | "forest" | "plum" | "night" | "marble" | "stone" | "dark" | "charcoal" | "sand" | "peach";

// Poori site ke sirf 3 background: safed, halka grey, kaala. Orange sirf buttons aur nishano par.
// Purane naam rakhe hain taake koi section na toote.
const WHITE = "bg-white text-ink";
const GREY = "bg-[#f5f5f4] text-ink";
const BLACK = "bg-ink text-white";
const TONE: Record<Tone, string> = {
  ivory: WHITE,
  sky: WHITE,
  apricot: GREY,
  plum: GREY,
  marble: GREY,
  stone: GREY,
  sand: GREY,
  peach: GREY,
  dusk: BLACK,
  forest: BLACK,
  night: BLACK,
  dark: BLACK,
  charcoal: BLACK,
};

/** Section ki bari heading (sab jagah ek hi size) */
export const TITLE = "font-wide text-[1.625rem] leading-[1.18] sm:text-[2rem] lg:text-[2.375rem]";

/** Heading ke baad content ka gap (sab sections me ek jaisa) */
export const BODY_GAP = "mt-7 lg:mt-10";

export const isDarkTone = (t: Tone) => t === "dusk" || t === "forest" || t === "dark" || t === "charcoal" || t === "night";

export function Section({ id, tone = "marble", children, className = "" }: { id?: string; tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`${TONE[tone]} overflow-x-clip py-14 sm:py-16 lg:py-24 ${className}`}>
      <InView className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</InView>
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
  /** Purane sections ke liye. Naye sections ise nahi dete. */
  eyebrow?: string;
  title: ReactNode;
  text?: ReactNode;
  action?: { label: string; href: string };
  dark?: boolean;
  center?: boolean;
}) {
  return (
    <div className={`flex flex-col gap-3 ${center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"}`}>
      <div className="max-w-3xl">
        {eyebrow && <p className={`mb-3 text-sm font-semibold ${dark ? "text-brand-400" : "text-brand-700"}`}>{eyebrow}</p>}
        <h2 className={`rv rv-title ${TITLE}`}>{title}</h2>
        {text && <p className={`rv rv-up mt-2.5 max-w-2xl text-base leading-relaxed [--i:1] sm:text-[17px] ${dark ? "text-white/80" : "text-night/75"}`}>{text}</p>}
      </div>
      {action && <TextLink href={action.href} dark={dark} className="self-start md:self-auto">{action.label}</TextLink>}
    </div>
  );
}

/** Saaf text link (pill button nahi): underline + chhota teer icon */
export function TextLink({ href, children, dark, className = "" }: { href: string; children: ReactNode; dark?: boolean; className?: string }) {
  return (
    <Link
      href={href}
      className={`group inline-flex shrink-0 items-center gap-2.5 text-[15px] font-semibold underline decoration-1 underline-offset-[6px] transition-colors ${
        dark ? "text-white decoration-white/30 hover:decoration-brand-400" : "text-night decoration-night/25 hover:decoration-brand-500"
      } ${className}`}
    >
      {children}
      <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3 text-brand-500 transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

// FadeIn client component hai (alag file), purani files yahan se import karti hain
export { FadeIn } from "./FadeIn";