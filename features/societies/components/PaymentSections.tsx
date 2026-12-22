// FILE PATH: features/societies/components/PaymentSections.tsx   (REPLACE)
//
// "Which block suits you" + "Payment plans".
// Naya design: blocks ke saaf cards (price ke sath), ek halki "at a glance" table, aur har block ka
// poora plan ek khulne / band hone wale panel me (pehle page 17,000px lamba tha, ab sirf woh khulta
// hai jo dekhna ho). #block-<id> link se woh panel khud khul jata hai (BlockHashOpener).

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown, faLocationDot } from "@fortawesome/free-solid-svg-icons";
import type { Block, Society } from "@/lib/constants/societies/types";
import { whatsappLink } from "@/lib/constants/season";
import { Callout, DataTable, Section, WhatsAppIcon, expandUnits } from "./SocietyUI";
import { BlockHashOpener } from "./BlockHashOpener";

function groupBlocks(blocks: Block[]) {
  const out: { group: string; blocks: Block[] }[] = [];
  for (const b of blocks) {
    const g = out.find((x) => x.group === b.group);
    if (g) g.blocks.push(b);
    else out.push({ group: b.group, blocks: [b] });
  }
  return out;
}

/* ---------- Choose your block ---------- */

export function BlockGuideSection({ society, index }: { society: Society; index: number }) {
  return (
    <Section id="blocks" index={index} title="Which block suits you?" subtitle="Tap a block to open its plot sizes and full payment plan.">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {society.blocks.map((b) => (
          <a
            key={b.id}
            href={`#block-${b.id}`}
            className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-night/10 bg-white p-5 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-brand-400 hover:shadow-[0_24px_44px_-26px_rgba(255,106,0,0.6)]"
          >
            <span className="text-[12.5px] text-night/55">{expandUnits(b.kicker)}</span>
            <span className="mt-1 break-words text-[17px] font-semibold leading-snug text-night group-hover:text-brand-700">{b.name}</span>
            <span className="mt-1 text-sm text-night/65">{expandUnits(b.sizes)}</span>
            <span className="mt-auto block pt-4">
              <span className="block border-t border-night/[0.07] pt-3 text-[11.5px] text-night/50">Starts from</span>
              <span className="block break-words font-semibold tabular-nums text-brand-700">{expandUnits(b.startsFrom)}</span>
              {b.payment && b.payment !== "-" && <span className="mt-0.5 block text-[12.5px] text-night/55">{expandUnits(b.payment)}</span>}
            </span>
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-brand-500 transition-transform duration-500 group-hover:scale-x-100" />
          </a>
        ))}
      </div>

      <h3 className="mb-3 mt-10 text-[15px] font-semibold text-night">All blocks at a glance</h3>
      <DataTable
        columns={["Block", "Type", "Plot sizes", "Payment", "Starts from (PKR)"]}
        rows={society.blocks.map((b) => [b.name, b.group, expandUnits(b.sizes), expandUnits(b.payment), expandUnits(b.startsFrom)])}
      />
    </Section>
  );
}

/* ---------- Payment plans ---------- */

function BlockPanel({ society, block, open }: { society: Society; block: Block; open: boolean }) {
  const ask = whatsappLink(`Hi Season Marketing, please share the latest plan for ${block.name} (${society.name}).`);
  return (
    <details id={`block-${block.id}`} open={open} className="group scroll-mt-40 overflow-hidden rounded-2xl border border-night/10 bg-white transition-[border-color,box-shadow] duration-300 open:border-brand-300 open:shadow-[0_24px_50px_-34px_rgba(255,106,0,0.6)] hover:border-brand-300 [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 transition-colors hover:bg-brand-50/70 group-open:bg-[#fff6ee] sm:px-6 sm:py-5">
        <span className="min-w-0 flex-1 basis-56">
          <span className="block text-[12.5px] text-night/55">{expandUnits(block.kicker)}</span>
          <span className="mt-0.5 block break-words text-lg font-semibold text-night">{block.name}</span>
        </span>
        <span className="hidden min-w-0 text-sm text-night/65 md:block md:basis-48">{expandUnits(block.sizes)}</span>
        <span className="shrink-0 text-right">
          <span className="block text-[11.5px] text-night/50">Starts from</span>
          <span className="block font-semibold tabular-nums text-brand-700">{expandUnits(block.startsFrom)}</span>
        </span>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone/70 text-night transition-[transform,background-color,color] duration-300 group-open:rotate-180 group-open:bg-brand-500 group-open:text-white">
          <FontAwesomeIcon icon={faChevronDown} className="h-3 w-3" />
        </span>
      </summary>

      <div className="border-t border-night/[0.07] px-5 pb-6 pt-5 sm:px-6">
        {block.intro && <p className="max-w-4xl text-[15px] leading-relaxed text-night/80">{block.intro}</p>}

        {block.tables && block.tables.length > 0 && (
          <div className={`space-y-6 ${block.intro ? "mt-5" : ""}`}>
            {block.tables.map((t, i) => (
              <DataTable key={`${t.title}-${i}`} caption={t.title} columns={t.columns} rows={t.rows} note={t.note} />
            ))}
          </div>
        )}

        {block.notes?.map((n) => (
          <p key={n} className="mt-3 text-sm leading-relaxed text-night/70">
            {n}
          </p>
        ))}
        {block.askNote && (
          <div className="mt-4">
            <Callout>{block.askNote}</Callout>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-night/[0.07] pt-5">
          <a href={ask} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full bg-night px-5 text-[13px] font-semibold text-white transition-colors hover:bg-pine">
            <WhatsAppIcon className="h-4 w-4" />
            Ask about this block
          </a>
          <a href="#location" className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13px] font-semibold text-night ring-1 ring-night/15 transition-colors hover:bg-white hover:ring-night/40">
            <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3 text-brand-500" />
            View on map
          </a>
          <span className="text-xs text-night/50 sm:ml-auto">Confirm current prices before payment.</span>
        </div>
      </div>
    </details>
  );
}

export function PaymentPlansSection({ society, index }: { society: Society; index: number }) {
  const groups = groupBlocks(society.blocks);
  const pi = society.planIntro;
  let counter = 0;

  return (
    <Section
      id="payment"
      index={index}
      title={`${society.name} payment plans`}
      subtitle={`Plot sizes, prices and payment plan for every block. All prices in PKR. ${society.plansPeriod}, checked ${society.updated}.`}
    >
      <BlockHashOpener />
      {(pi.title || pi.text) && (
        <Callout tone="info">
          {pi.title && <p className="font-semibold text-night">{pi.title}</p>}
          {pi.text && <p className={pi.title ? "mt-1" : ""}>{pi.text}</p>}
        </Callout>
      )}
      {pi.tables && pi.tables.length > 0 && (
        <div className="mt-6 space-y-6">
          {pi.tables.map((t, i) => (
            <DataTable key={`${t.title}-${i}`} caption={t.title} columns={t.columns} rows={t.rows} note={t.note} />
          ))}
        </div>
      )}

      <div className="mt-8 space-y-9">
        {groups.map((g) => (
          <div key={g.group}>
            {groups.length > 1 && <h3 className="mb-3 text-[15px] font-semibold text-night/70">{g.group}</h3>}
            <div className="space-y-3">
              {g.blocks.map((b) => {
                counter += 1;
                return <BlockPanel key={b.id} society={society} block={b} open={counter === 1} />;
              })}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}