// FILE PATH: features/societies/components/PaymentSections.tsx   (REPLACE)

import type { Block, Society } from "@/lib/constants/societies/types";
import { whatsappLink } from "@/lib/constants/season";
import { Callout, DataTable, Section } from "./SocietyUI";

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
    <Section id="blocks" index={index} eyebrow="Choose your block" title="Which Block Suits You?">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {society.blocks.map((b, i) => (
          <a
            key={b.id}
            href={`#block-${b.id}`}
            className="block min-w-0 rounded-xl border border-neutral-200 bg-white p-4 transition hover:border-brand-500 hover:shadow-md"
          >
            <p className="text-[11px] font-bold uppercase tracking-wide text-brand-700">
              {String(i + 1).padStart(2, "0")} · {b.kicker}
            </p>
            <p className="mt-1.5 break-words text-base font-extrabold leading-snug text-ink">{b.name}</p>
            <p className="mt-1 text-xs text-neutral-500">{b.sizes}</p>
          </a>
        ))}
      </div>

      <h3 className="mb-3 mt-9 text-sm font-extrabold text-ink">All blocks at a glance</h3>

      {/* Mobile: cards */}
      <ul className="space-y-2.5 sm:hidden">
        {society.blocks.map((b) => (
          <li key={b.id} className="rounded-xl border border-neutral-200 bg-white p-4">
            <a href={`#block-${b.id}`} className="font-extrabold text-brand-700 underline underline-offset-2">
              {b.name}
            </a>
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
              <div><dt className="text-neutral-400">Type</dt><dd className="font-semibold text-ink">{b.group}</dd></div>
              <div><dt className="text-neutral-400">Plot sizes</dt><dd className="font-semibold text-ink">{b.sizes}</dd></div>
              <div><dt className="text-neutral-400">Payment</dt><dd className="font-semibold text-ink">{b.payment}</dd></div>
              <div><dt className="text-neutral-400">Starts from (PKR)</dt><dd className="font-semibold text-ink">{b.startsFrom}</dd></div>
            </dl>
          </li>
        ))}
      </ul>

      {/* Tablet / desktop: table */}
      <div className="hidden overflow-x-auto rounded-xl border border-neutral-200 bg-white sm:block">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-ink text-white">
              {["Block", "Type", "Plot sizes", "Payment", "Starts from (PKR)"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 text-xs font-bold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {society.blocks.map((b, i) => (
              <tr key={b.id} className={i % 2 ? "bg-neutral-50" : "bg-white"}>
                <td className="px-4 py-3 font-bold">
                  <a href={`#block-${b.id}`} className="text-brand-700 underline underline-offset-2">{b.name}</a>
                </td>
                <td className="px-4 py-3 text-neutral-700">{b.group}</td>
                <td className="px-4 py-3 text-neutral-700">{b.sizes}</td>
                <td className="px-4 py-3 text-neutral-700">{b.payment}</td>
                <td className="px-4 py-3 font-semibold text-ink">{b.startsFrom}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-neutral-500">M = Marla, K = Kanal.</p>
    </Section>
  );
}

/* ---------- Payment plans ---------- */

function BlockCard({ society, block, number }: { society: Society; block: Block; number: number }) {
  const ask = whatsappLink(`Hi Season Marketing, please share the latest plan for ${block.name} (${society.name}).`);
  return (
    <article id={`block-${block.id}`} className="scroll-mt-28 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-7">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wide text-brand-700">
            {String(number).padStart(2, "0")} · {block.kicker}
          </p>
          <h3 className="mt-1 break-words text-xl font-extrabold tracking-tight text-ink sm:text-2xl">{block.name}</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="#location" className="inline-flex h-10 items-center rounded-full bg-brand-50 px-4 text-xs font-bold text-brand-700 transition hover:bg-brand-100">
            View map
          </a>
          <a
            href={ask}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center rounded-full bg-ink px-4 text-xs font-bold text-white transition hover:bg-neutral-800"
          >
            Ask about this block
          </a>
        </div>
      </div>

      {block.intro && <p className="mt-4 max-w-4xl text-sm leading-relaxed text-neutral-600">{block.intro}</p>}

      {block.tables && block.tables.length > 0 && (
        <div className="mt-5 space-y-6">
          {block.tables.map((t, i) => (
            <DataTable key={`${t.title}-${i}`} caption={t.title} columns={t.columns} rows={t.rows} note={t.note} />
          ))}
        </div>
      )}

      {block.notes?.map((n) => (
        <p key={n} className="mt-4 text-sm leading-relaxed text-neutral-600">{n}</p>
      ))}
      {block.askNote && <div className="mt-4"><Callout>{block.askNote}</Callout></div>}

      <p className="mt-4 text-xs text-neutral-400">Confirm current prices before payment.</p>
    </article>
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
      eyebrow="Payment plans"
      title={`${society.name} Payment Plans`}
      subtitle={`Plot sizes, prices and payment plan for every block. All prices in PKR. ${society.plansPeriod}, checked ${society.updated}.`}
    >
      {(pi.title || pi.text) && (
        <div className="rounded-xl border border-neutral-200 bg-white px-4 py-3.5">
          {pi.title && <p className="text-sm font-extrabold text-ink">{pi.title}</p>}
          {pi.text && <p className="mt-1 text-[13px] leading-relaxed text-neutral-600 sm:text-sm">{pi.text}</p>}
        </div>
      )}
      {pi.tables && pi.tables.length > 0 && (
        <div className="mt-5 space-y-6">
          {pi.tables.map((t, i) => (
            <DataTable key={`${t.title}-${i}`} caption={t.title} columns={t.columns} rows={t.rows} note={t.note} />
          ))}
        </div>
      )}

      <div className="mt-8 space-y-10">
        {groups.map((g) => (
          <div key={g.group}>
            {groups.length > 1 && <h3 className="mb-4 text-lg font-extrabold text-brand-700">{g.group}</h3>}
            <div className="space-y-5">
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