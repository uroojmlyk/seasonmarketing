import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faCheck } from "@fortawesome/free-solid-svg-icons";

const POINTS = [
  "Listings in Lahore, Karachi, Islamabad, Peshawar and Quetta",
  "Every paid placement is clearly labelled Promoted",
  "Compare agents and agencies before you enquire",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate min-h-[100svh] overflow-hidden bg-ink">
      {/* Background photo */}
      <Image
        src="/images/project-2.jpg"
        alt=""
        aria-hidden="true"
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover object-[50%_40%]"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-black/50" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black/85 via-black/35 to-black/60" />

      <Link
        href="/"
        className="group absolute left-4 top-5 z-10 inline-flex items-center gap-2 text-sm font-semibold text-white/75 transition-colors duration-200 hover:text-white sm:left-8 sm:top-8"
      >
        <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3 transition-transform duration-200 group-hover:-translate-x-1" />
        Back to home
      </Link>

      <div className="mx-auto flex min-h-[100svh] max-w-7xl items-center justify-center px-4 pb-10 pt-20 sm:px-6 lg:justify-between lg:gap-16 lg:px-8">
        {/* Left: short brand message (sirf bari screens par) */}
        <div className="hidden max-w-lg lg:block">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand-400">Season Marketing</p>
          <h2 className="mt-5 text-5xl font-extrabold leading-[1.08] tracking-tight text-white">
            Property search that respects your time
          </h2>
          <ul className="mt-8 space-y-4">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-base text-white/80">
                <FontAwesomeIcon icon={faCheck} className="mt-1.5 h-3.5 w-3.5 shrink-0 text-brand-400" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        {/* Glass panel: square corners */}
        <div className="w-full max-w-[480px] border border-white/15 border-t-2 border-t-brand-500 bg-black/40 p-6 shadow-2xl shadow-black/60 backdrop-blur-xl sm:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}