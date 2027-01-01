// FILE PATH: features/home/components/SocietiesSection.tsx   (REPLACE)
// Housing societies: tasveer, naam, qeemat aur approval ek nazar me (lib/constants/societies se, asli data).
// Pehla bara, baqi chhote. Tasveer par wahi label likha aata hai jo Societies page par hai (jaise "Lahore city").
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { SOCIETY_REGISTRY } from "@/lib/constants/societies/registry";
import { coverOf } from "@/lib/constants/societies/covers";
import { BODY_GAP, Section, SectionHeader } from "./HomeUI";

// Home par kaun si dikhani hain (badalne ke liye slug badlein)
const PICK = ["b-17-multi-gardens-islamabad", "ruda-ravi-city-lahore", "faisal-margalla-city-islamabad", "faisal-hills-islamabad", "bahria-enclave-ii-islamabad"];

// "PKR 3,500,000" -> "PKR 35 lakh": sab qeematein ek hi andaz me
function easyPrice(v: string): string {
  const m = v.match(/^PKR ([\d,]{7,})$/);
  if (!m) return v;
  const n = Number(m[1].replace(/,/g, ""));
  return n >= 1e7 ? `PKR ${Number((n / 1e7).toFixed(2))} crore` : `PKR ${Number((n / 1e5).toFixed(2))} lakh`;
}

export default function SocietiesSection() {
  const list = PICK.flatMap((slug) => SOCIETY_REGISTRY.find((s) => s.slug === slug) ?? []);
  if (!list.length) return null;
  return (
    <Section tone="ivory">
      <SectionHeader
        title="Know the price before you go"
        text={`Plot prices, payment plans and approval status of ${SOCIETY_REGISTRY.length} housing societies.`}
        action={{ label: "See all societies", href: "/societies" }}
      />
      <ul className={`${BODY_GAP} grid grid-cols-2 gap-3 lg:grid-cols-4 lg:grid-rows-2 lg:gap-4`}>
        {list.map((s, i) => {
          const cover = coverOf(s.slug);
          const big = i === 0;
          return (
            <li key={s.slug} style={{ "--i": i } as CSSProperties} className={`rv rv-open ${big ? "col-span-2 lg:row-span-2" : ""}`}>
              <Link
                href={`/societies/${s.slug}`}
                prefetch={false}
                className={`group relative flex flex-col justify-end overflow-hidden rounded-lg bg-ink text-white ${big ? "min-h-[380px] lg:h-full lg:min-h-[640px]" : "min-h-[230px] sm:min-h-[280px] lg:h-full lg:min-h-[312px]"}`}
              >
                {cover && (
                  <Image src={big ? cover.hero : cover.card} alt="" fill sizes={big ? "(max-width:1024px) 100vw, 640px" : "(max-width:640px) 100vw, 320px"} className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]" />
                )}
                <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,10,10,0.92)_0%,rgba(10,10,10,0.5)_45%,rgba(10,10,10,0.05)_80%)]" />
                {cover && <span className="absolute right-3 top-3 rounded bg-ink/70 px-2 py-1 text-[12px] text-white">{cover.label}</span>}
                <span className={`relative block ${big ? "p-6 lg:p-9" : "p-4 sm:p-5"}`}>
                  <span className={`block font-wide leading-[1.05] ${big ? "text-[2rem] lg:text-[3rem]" : "text-[1.1875rem] sm:text-[1.375rem]"}`}>{s.name}</span>
                  <span className={`mt-2 block font-bold text-brand-400 ${big ? "text-[20px] lg:text-[24px]" : "text-[17px]"}`}>From {easyPrice(s.startsFrom.value)}</span>
                  <span className={`mt-1 block text-white/85 ${big ? "text-[17px]" : "text-[14.5px]"}`}>{s.nocLabel.replace(" · ", ", ")}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}