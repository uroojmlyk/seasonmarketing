// FILE PATH: components/ui/PageHero.tsx   (REPLACE)
// Andar ke pages (Agents, Agencies, About, Contact, Help, Legal) ka ek jaisa header.
// Home ke "dusk" rang (shaam: jamni se narangi) par, navbar ke neeche se shuru hota hai, is liye
// heading kabhi navbar ke peeche nahi chhupti. Upar chhota raasta (Home > ...), phir heading aur ek line.
// children: heading ke neeche kuch bhi (tabs, search). aside: daayen taraf (laptop par) tasveer ya card.
// overlap: neeche wala hissa header ke upar chadhta hai (search bar jaisa), us ke liye neeche jagah.
// tone: "ink" directory pages ke liye (gehra neela, halki jaali), baqi pages "dusk" (pehle jaisa).
import type { ReactNode } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";

export interface Crumb {
  label: string;
  href?: string;
}

export default function PageHero({
  crumbs,
  title,
  text,
  children,
  aside,
  overlap = false,
  tone = "dusk",
}: {
  crumbs: Crumb[];
  title: ReactNode;
  text?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  overlap?: boolean;
  /** dusk = shaam ke rang (pehle jaisa), ink = gehra neela-siyah (directory pages: bharosa, saaf) */
  tone?: "dusk" | "ink";
}) {
  return (
    <header
      className={`relative isolate overflow-hidden text-white ${
        tone === "ink" ? "bg-[linear-gradient(160deg,#0f1729_0%,#131c31_55%,#1a2238_100%)]" : "bg-[linear-gradient(115deg,#241b31_0%,#43284a_48%,#7c3a2c_100%)]"
      }`}
    >
      {/* Halki roshni (dhoop) daayen kone se */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-32 -top-40 -z-10 h-[520px] w-[520px] rounded-full ${
          tone === "ink" ? "bg-[radial-gradient(circle,rgba(255,122,26,0.18),transparent_65%)]" : "bg-[radial-gradient(circle,rgba(255,138,61,0.35),transparent_65%)]"
        }`}
      />
      {tone === "ink" && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      )}
      <div
        className={`mx-auto grid max-w-7xl gap-8 px-4 pt-[104px] sm:px-6 sm:pt-[124px] lg:px-8 ${overlap ? "pb-20 sm:pb-24" : "pb-10 sm:pb-14"} ${
          aside ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-end lg:gap-12" : ""
        }`}
      >
        <div className="min-w-0">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-white/70">
              {crumbs.map((c, i) => (
                <li key={c.label} className="flex items-center gap-2">
                  {i > 0 && <FontAwesomeIcon icon={faChevronRight} className="!h-2.5 text-white/40" />}
                  {c.href ? (
                    <Link href={c.href} className="transition-colors hover:text-white">
                      {c.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="font-semibold text-white">
                      {c.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="mt-4 max-w-3xl text-balance font-wide text-[2rem] font-semibold leading-[1.06] sm:text-[2.6rem] lg:text-[3rem]">{title}</h1>
          {text && <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-white/85 sm:text-[17px]">{text}</p>}
          {children}
        </div>
        {aside && <div className="hidden lg:block">{aside}</div>}
      </div>
    </header>
  );
}