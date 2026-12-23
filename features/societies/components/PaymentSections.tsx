// FILE PATH: features/societies/components/PaymentSections.tsx   (REPLACE)
//
// Payment hissa: PlanFinder (block chuno, size chuno, raqmein saamne) hero ki tasveer par chadha hua,
// taake payment plan ke liye neeche na jana pare. Neeche "buying kaise hoti hai" aur
// sab blocks ki ek table (khulne wali).

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import type { Society } from "@/lib/constants/societies/types";
import { DataTable, expandUnits } from "./SocietyUI";
import { PlanFinder } from "./PlanFinder";

export function PaymentPlansSection({ society }: { society: Society }) {
  const pi = society.planIntro;
  return (
    <section id="payment" className="relative z-10 -mt-16 scroll-mt-28 sm:-mt-20">
      <span id="blocks" className="absolute -top-24" aria-hidden="true" />
      <div className="mx-auto max-w-6xl px-3 sm:px-6 lg:px-8">
        <PlanFinder societyName={society.name} blocks={society.blocks} updated={society.updated} />

        {(pi.title || pi.text) && (
          <p className="mt-5 max-w-4xl px-1 text-[14.5px] leading-relaxed text-night/75">
            {pi.title && <span className="font-semibold text-night">{pi.title}. </span>}
            {pi.text}
          </p>
        )}
        {pi.tables?.filter((t) => t.rows.length > 0).map((t, i) => (
          <div key={`${t.title}-${i}`} className="mt-5">
            <DataTable caption={t.title} columns={t.columns} rows={t.rows} note={t.note} />
          </div>
        ))}

        {society.blocks.length > 1 && (
          <details className="group mt-4 rounded-2xl bg-white ring-1 ring-night/10 [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[15px] font-semibold text-night hover:text-brand-700">
              Compare all {society.blocks.length} blocks in one table
              <FontAwesomeIcon icon={faChevronDown} className="h-3 w-3 text-night/50 transition-transform duration-300 group-open:rotate-180" />
            </summary>
            <div className="px-4 pb-5 sm:px-5">
              <DataTable
                columns={["Block", "Type", "Plot sizes", "Payment", "Starts from (PKR)"]}
                rows={society.blocks.map((b) => [b.name, b.group, expandUnits(b.sizes), expandUnits(b.payment), expandUnits(b.startsFrom)])}
              />
            </div>
          </details>
        )}
      </div>
    </section>
  );
}