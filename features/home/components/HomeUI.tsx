// FILE PATH: features/home/components/HomeUI.tsx   (REPLACE)
// Home page ka design system (naya):
// - Rang: night (Margalla ki raat jaisa gehra hara-kala), marble (Faisal Masjid jaisa thanda safed),
//   stone (halka patthar). Orange sirf buttons aur zaroori nishanon par.
// - Headings: chaura "font-wide" (Archivo). Upar chhote ALL CAPS label nahi, sirf heading aur ek line.
// - Har section ki spacing aur container ek jaisa.
// Purane tones (dark, charcoal, sand, peach) bhi chalte hain, taake purani files na tootein.
// NOTE: is file me "use client" NAHI hai, taake ye server components me bhi chale.

import type { ReactNode } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";

export type Tone = "night" | "marble" | "stone" | "dark" | "charcoal" | "sand" | "peach";

const TONE: Record<Tone, string> = {
  night: "bg-night text-white",
  marble: "bg-marble text-night",
  stone: "bg-stone text-night",
  dark: "bg-ink text-white",
  charcoal: "bg-[#141414] text-white",
  sand: "bg-[#f3eee6] text-ink",
  peach: "bg-brand-50 text-ink",
};

/** Heading ke baad content ka gap (sab sections me ek jaisa) */
export const BODY_GAP = "mt-10 lg:mt-14";

export const isDarkTone = (t: Tone) => t === "dark" || t === "charcoal" || t === "night";

export function Section({ id, tone = "marble", children, className = "" }: { id?: string; tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`${TONE[tone]} py-16 sm:py-20 lg:py-28 ${className}`}>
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
  /** Purane sections ke liye. Naye sections ise nahi dete. */
  eyebrow?: string;
  title: ReactNode;
  text?: ReactNode;
  action?: { label: string; href: string };
  dark?: boolean;
  center?: boolean;
}) {
  return (
    <div className={`flex flex-col gap-6 ${center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"}`}>
      <div className="max-w-2xl">
        {eyebrow && <p className={`mb-3 text-sm font-semibold ${dark ? "text-brand-400" : "text-brand-700"}`}>{eyebrow}</p>}
        <h2 className="font-wide text-[2rem] font-semibold leading-[1.02] sm:text-[2.6rem] lg:text-[3.25rem]">{title}</h2>
        {text && <p className={`mt-4 max-w-xl text-base leading-relaxed sm:text-[17px] ${dark ? "text-white/70" : "text-night/70"}`}>{text}</p>}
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