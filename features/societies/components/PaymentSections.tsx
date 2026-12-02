// FILE PATH: features/societies/components/PaymentSections.tsx   (NEW)
//
// "Choose your block" guide, "All blocks at a glance" table aur har block ke payment plan tables.

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCommentDots, faLocationDot } from "@fortawesome/free-solid-svg-icons";
import type { Block, Society } from "@/lib/constants/societies/types";
import { whatsappLink } from "@/lib/constants/season";
import { Callout, DataTable, Section } from "./SocietyUI";

/** Blocks ko group ke hisab se (order barqarar) */
function groupBlocks(blocks: Block[]): { group: string; blocks: Block[] }[] {
  const out: { group: string; blocks: Block[] }[] = [];
  for (const b of blocks) {
    const g = out.find((x) => x.group === b.group);
    if (g) g.blocks.push(b);
    else out.push({ group: b.group, blocks: [b] });
  }
  return out;
}

/* ---------- 1. Choose your block (sirf multi-block societies) ---------- */

export function BlockGuideSection({ society, index }: { society: Society; index: number }) {
  return (
    <Section
      id="blocks"
      index={index}
      eyebrow="Choose your block"
      title="Which Block Suits You?"
      subtitle="A quick guide before the price tables. Tap a card to jump to that block's plan."
      tone="muted"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {society.blocks.map((b, i) => (
          <a
            key={b.id}
            href={`#block-${b.id}`}
            className="group flex flex-col rounded-xl border border-neutral-200 bg-white p-4 transition hover:border-brand-500 hover:shadow-md"
          >
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
              {String(i + 1).padStart(2, "0")} · {b.kicker}
            </span>
            <span className="mt-1.5 text-base font-black leading-snug text-ink">{b.name}</span>
            <span className="mt-2 text-sm font-semibold text-neutral-500">{b.sizes}</span>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-xs font-bold text-brand-600">
              View plan
              <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3 transition group-hover:translate-x-0.5" />
            </span>
          </a>
        ))}
      </div>

      <div className="mt-8">
        <DataTable
          caption="All blocks at a glance"
          columns={["Block", "Type", "Plot sizes", "Payment", "Starts from (PKR)"]}
          rows={society.blocks.map((b) => [b.name, b.group, b.sizes, b.payment, b.startsFrom])}
          note="M = Marla, K = Kanal."
        />
      </div>
    </Section>
  );
}

/* ---------- 2. Payment plans ---------- */

function BlockCard({ society, block, number }: { society: Society; block: Block; number: number }) {
  const ask = whatsappLink(`Hi Season Marketing, please share the latest plan for ${block.name} (${society.name}).`);

  return (
    <article id={`block-${block.id}`} className="scroll-mt-40 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
            {String(number).padStart(2, "0")} · {block.kicker}
          </p>
          <h3 className="mt-1 text-2xl font-black tracking-tight text-ink">{block.name}</h3>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <a
            href="#location"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-50 px-4 text-xs font-bold text-brand-700 transition hover:bg-brand-100"
          >
            <FontAwesomeIcon icon={faLocationDot} className="h-3.5 w-3.5" />
            View map
          </a>
          <a
            href={ask}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-ink px-4 text-xs font-bold text-white transition hover:bg-neutral-800"
          >
            <FontAwesomeIcon icon={faCommentDots} className="h-3.5 w-3.5" />
            Ask about {block.name.length > 24 ? "this block" : block.name}
          </a>
        </div>
      </div>

      {block.intro && <p className="mt-4 max-w-4xl text-sm leading-relaxed text-neutral-600 sm:text-base">{block.intro}</p>}

      {block.tables && block.tables.length > 0 && (
        <div className="mt-5 space-y-6">
          {block.tables.map((t) => (
            <DataTable key={t.title} caption={t.title} columns={t.columns} rows={t.rows} note={t.note} />
          ))}
        </div>
      )}

      {block.notes?.map((n) => (
        <p key={n} className="mt-4 text-sm leading-relaxed text-neutral-600">
          {n}
        </p>
      ))}

      {block.askNote && (
        <div className="mt-4">
          <Callout>{block.askNote}</Callout>
        </div>
      )}

      <p className="mt-4 text-xs text-neutral-500">
        Prices updated: {society.updated}. Confirm current prices before payment.
      </p>
    </article>
  );
}

export function PaymentPlansSection({ society, index }: { society: Society; index: number }) {
  const groups = groupBlocks(society.blocks);
  let counter = 0;

  return (
    <Section
      id="payment"
      index={index}
      eyebrow="Payment plans"
      title={`${society.name} Payment Plans by Block`}
      subtitle={`Plot sizes, prices and payment plan for every block. All prices in PKR. ${society.plansPeriod}, checked ${society.updated}.`}
    >
      <Callout tone="info">
        <span className="font-black text-ink">{society.planIntro.title}. </span>
        {society.planIntro.text}
      </Callout>

      <div className="mt-8 space-y-10">
        {groups.map((g) => (
          <div key={g.group}>
            {groups.length > 1 && (
              <h3 className="mb-4 text-sm font-black uppercase tracking-widest text-neutral-500">{g.group}</h3>
            )}
            <div className="space-y-6">
              {g.blocks.map((b) => {
                counter += 1;
                return <BlockCard key={b.id} society={society} block={b} number={counter} />;
              })}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}