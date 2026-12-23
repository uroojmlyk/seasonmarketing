// FILE PATH: features/home/components/TrustSection.tsx   (REPLACE)
// "Har listing check hoti hai". Pakistan me sab se bara dar: fake file / fake owner.
// Baayen: heading aur listing live hone ka asal process (4 qadam, is liye number).
// Daayen: tasveer ke upar ek "verification card" jo dikhata hai ke ek listing par kya kya check hua.
// (Ye sab asli features hain: listing ke saath CNIC + ownership documents lazmi, admin review.)
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import { Section, TITLE } from "./HomeUI";

const STEPS: { title: string; text: string }[] = [
  { title: "The owner or agent posts", text: "Photos, price, location and size, plus their CNIC, front and back." },
  { title: "We check who they are", text: "The CNIC has to match the person posting, or come with a signed authority letter from the owner." },
  { title: "We check the papers", text: "Registry, transfer letter or allotment letter for the property." },
  { title: "Only then it goes live", text: "With a Verified badge. Anything reported later is checked again, and fake listings are removed." },
];

const CHECKED = ["Owner CNIC matches", "Allotment letter on file", "Photos match the location", "Price reviewed"];

export default function TrustSection() {
  return (
    <Section tone="forest">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2 className={`rv rv-title ${TITLE}`}>No listing goes live until we have checked it</h2>
          <p className="rv rv-up mt-2.5 max-w-lg text-base leading-relaxed text-white/85 sm:text-[17px]">
            Fake files and fake owners are the biggest risk when buying property in Pakistan. This is what happens before you ever see a listing here.
          </p>

          <ol className="relative mt-6 space-y-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rv rv-up relative flex gap-4" style={{ "--i": i * 1.6 } as CSSProperties}>
                {/* Agle qadam tak line khud banti hai */}
                {i < STEPS.length - 1 && <span aria-hidden="true" className="rv-line absolute -bottom-4 left-[15px] top-8 w-0.5 bg-emerald-300/60" />}
                <span className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${i === STEPS.length - 1 ? "bg-brand-500 text-white" : "bg-white text-[#0f3b2f]"}`}>
                  {i + 1}
                </span>
                <span className="pt-0.5">
                  <span className="block text-[17px] font-semibold">{s.title}</span>
                  <span className="mt-0.5 block max-w-md text-[15px] leading-relaxed text-white/80">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>

          <Link href="/help" className="mt-6 inline-flex h-12 items-center rounded-full bg-white px-6 text-[15px] font-semibold text-[#0f3b2f] transition-colors hover:bg-brand-500 hover:text-white">
            Read the buyer safety guide
          </Link>
        </div>

        {/* Tasveer + verification card */}
        <div className="rv rv-unveil relative min-h-[420px] overflow-hidden rounded-[24px] bg-night lg:min-h-0">
          <Image src="/images/guide-1.jpg" alt="Property papers being checked" fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-transparent" />

          <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white p-5 text-night shadow-[0_30px_60px_-30px_rgba(15,19,17,0.6)] sm:inset-x-auto sm:bottom-8 sm:right-8 sm:w-[340px] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[13px] text-night/60">5 Marla house, Bahria Town</p>
                <p className="mt-0.5 font-semibold">Example review</p>
              </div>
              <span style={{ "--i": 11 } as CSSProperties} className="rv rv-pop inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                <FontAwesomeIcon icon={faShieldHalved} className="h-3 w-3" />
                Verified
              </span>
            </div>
            <ul className="mt-4 space-y-2.5 border-t border-night/10 pt-4">
              {CHECKED.map((c, i) => (
                <li key={c} style={{ "--i": 4 + i * 1.8 } as CSSProperties} className="rv rv-left flex items-center gap-2.5 text-[14px]">
                  <FontAwesomeIcon icon={faCircleCheck} className="h-4 w-4 text-emerald-600" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}