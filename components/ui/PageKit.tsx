// FILE PATH: components/ui/PageKit.tsx   (NEW)
// Andar ke sab pages ke ek jaise hisse: upar ka chhota header, panel, button, chip.
// Yahan ek jagah badlo to Agents, Agencies, Societies, About, Contact, Help, Legal, Advertise, Projects sab badal jate hain.
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

/** Halka grey ground (kabhi khali safed nahi). Har page upar tasveer ya kaale hisse se shuru hota hai */
export const pageBg = "min-h-screen bg-[#f1f0ee] text-ink";
export const wrap = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
export const panel = "rounded-2xl bg-white ring-1 ring-black/[0.08]";
/** Poori site ka sab se bara naam: is se bara kahin nahi */
export const h1 = "font-wide text-[2rem] leading-[1.08] sm:text-[2.5rem] lg:text-[3.25rem]";
export const h2 = "font-wide text-[1.5rem] leading-[1.15] sm:text-[1.875rem] lg:text-[2.25rem]";
export const h3 = "text-[18px] font-bold leading-snug text-ink lg:text-[19px]";
export const text = "text-[16px] leading-[1.65] text-neutral-700 lg:text-[17px]";

const base = "inline-flex h-12 items-center justify-center whitespace-nowrap rounded-xl px-5 text-[16px] font-bold transition-colors";
/** Asal kaam ka button (orange) */
export const btnMain = `${base} bg-brand-500 text-white hover:bg-brand-600`;
/** Doosra button (safed, kinara) */
export const btnSoft = `${base} bg-white text-ink ring-1 ring-inset ring-neutral-300 hover:bg-brand-50 hover:text-brand-700 hover:ring-brand-500`;
export const textLink = "font-bold text-brand-700 underline underline-offset-4 hover:text-ink";

/** Chunne wale chhote buttons: chuna hua orange, baaki safed */
export const chip = (on: boolean) =>
  `inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-xl px-4 text-[15px] font-bold transition-colors ${on ? "bg-brand-500 text-white" : "bg-white text-ink ring-1 ring-inset ring-neutral-300 hover:bg-brand-50 hover:ring-brand-500"}`;

/** Likhne / chunne wala khana */
export const fieldBox =
  "block h-12 w-full min-w-0 rounded-xl bg-white px-4 text-[16px] font-medium text-ink outline-none ring-1 ring-inset ring-neutral-300 transition-shadow placeholder:text-neutral-600 hover:ring-neutral-400 focus:ring-2 focus:ring-brand-500 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500";

/** Tasveer wale header ke andar ke chhote buttons (sheesha). glass.css Navbar se har page par maujood hai */
export const chipGlass = (on: boolean) =>
  `inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-xl px-4 text-[15px] font-bold text-white transition-colors ${on ? "bg-brand-500" : "bg-white/15 ring-1 ring-inset ring-white/35 backdrop-blur-md hover:bg-white/25"}`;

/** Ek line me chips: mobile par ungli se side par, laptop par sab nazar aate hain */
export const chipRow = "-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0";

/** Page ka upar: asli tasveer, us par naam, ek line aur filters. Lambai content jitni, khali jagah nahi */
export function PhotoTop({ image, position = "50% 50%", title, text: line, children }: { image: string; position?: string; title: ReactNode; text?: ReactNode; children?: ReactNode }) {
  return (
    <header className="relative isolate overflow-hidden bg-ink text-white">
      <Image src={image} alt="" fill priority sizes="100vw" style={{ objectPosition: position }} className="-z-20 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(8,9,13,0.66)_0%,rgba(8,9,13,0.5)_45%,rgba(8,9,13,0.8)_100%)]" />
      <div className={`${wrap} pb-7 pt-[94px] lg:pb-12 lg:pt-[136px]`}>
        <h1 className={h1}>{title}</h1>
        {line && <div className="mt-2 max-w-2xl text-[16px] leading-[1.6] text-white/95 lg:mt-3 lg:text-[18px]">{line}</div>}
        {children}
      </div>
    </header>
  );
}