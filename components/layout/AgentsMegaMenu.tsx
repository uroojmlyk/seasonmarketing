// FILE PATH: components/layout/AgentsMegaMenu.tsx   (REPLACE)
// Navbar ka "Agents" menu: Buy / Rent menu jaise saade columns, 5 hisse:
//   1) Individual categories   2) Business categories (A se Z, pehli 5, baaki "Show all"): click = sign up form
//   3) Find an agent   4) Find an agency: Province, District, City ke 3 dropdown, city chunte hi page khulta hai
//   5) For sellers
// Mobile drawer: AgentsMobileMenu (yehi 5 hisse).
// Categories registration-forms.ts se aati hain: wahan nayi category aaye to yahan khud aa jati hai.
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { REG_FORMS } from "@/lib/constants/registration-forms";
import { PROVINCES } from "@/lib/auth/role-fields";
import { citiesOf, districtsOf } from "@/lib/constants/pakistan-locations";

const az = (a: string, b: string) => a.localeCompare(b, "en", { sensitivity: "base" });
const labelsOf = (ids: string[]) =>
  Array.from(new Set(REG_FORMS.filter((f) => ids.includes(f.id)).flatMap((f) => f.categories.map((c) => c.label)))).sort(az);

/** Individual: Form A + Investor / Owner. Business: B, C, D */
export const INDIVIDUAL_CATEGORIES = labelsOf(["A", "E"]);
export const BUSINESS_CATEGORIES = labelsOf(["B", "C", "D"]);

type Find = "agents" | "agencies";

export const registerHref = (label: string) => `/register?category=${encodeURIComponent(label)}`;
export const citySlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
/** city khali ho to poora district */
export const placeHref = (find: Find, province: string, district: string, city = "") =>
  `/${find}?${city ? `city=${citySlug(city)}&` : ""}province=${province}&district=${encodeURIComponent(district)}`;

const SELLER_LINKS = [
  { label: "Post a property", href: "/dashboard/listings/new" },
  { label: "Advertise", href: "/advertise" },
  { label: "Dashboard", href: "/dashboard" },
];

/* ---------------------------------------------------------------- desktop */

const TOP = 5;
// Buy / Rent menu wale hi heading aur link styles (Navbar.tsx)
const headCls = "mb-3 text-xs font-bold uppercase tracking-[0.12em] text-brand-400";
const linkCls = "-mx-2 block rounded-lg px-2 py-1.5 text-[14px] font-medium leading-snug text-white/75 transition-colors hover:bg-white/10 hover:text-white";

export default function AgentsMegaMenu({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const tab = open ? 0 : -1;
  return (
    <div className="grid grid-cols-[1.1fr_1.35fr_1fr_1fr_0.85fr] gap-x-8">
      <CategoryColumn title="Individual" items={INDIVIDUAL_CATEGORIES} tab={tab} onNavigate={onNavigate} />
      <CategoryColumn title="Business" items={BUSINESS_CATEGORIES} tab={tab} onNavigate={onNavigate} />
      <FindColumn title="Find an agent" find="agents" tab={tab} onNavigate={onNavigate} />
      <FindColumn title="Find an agency" find="agencies" tab={tab} onNavigate={onNavigate} />
      <div>
        <h4 className={headCls}>For sellers</h4>
        <ul className="space-y-0.5">
          {SELLER_LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href} tabIndex={tab} onClick={onNavigate} className={linkCls}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Pehli 5 categories, baaki "Show all" par. Click = usi category ka sign up form */
function CategoryColumn({ title, items, tab, onNavigate }: { title: string; items: string[]; tab: number; onNavigate: () => void }) {
  const [all, setAll] = useState(false);
  return (
    <div>
      <h4 className={headCls}>{title}</h4>
      <ul className="space-y-0.5">
        {(all ? items : items.slice(0, TOP)).map((c) => (
          <li key={c}>
            <Link href={registerHref(c)} tabIndex={tab} onClick={onNavigate} className={linkCls}>
              {c}
            </Link>
          </li>
        ))}
      </ul>
      {items.length > TOP && (
        <button type="button" tabIndex={tab} aria-expanded={all} onClick={() => setAll(!all)} className="mt-1 py-1.5 text-[14px] font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-brand-500">
          {all ? "Show less" : `Show all ${items.length}`}
        </button>
      )}
    </div>
  );
}

/** Province, phir district, phir city. City chunte hi agents / agencies ka page khul jata hai */
function FindColumn({ title, find, tab, onNavigate }: { title: string; find: Find; tab: number; onNavigate: () => void }) {
  const router = useRouter();
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const select =
    "h-10 w-full cursor-pointer rounded-lg border border-white/25 bg-ink px-2.5 text-[14px] text-white outline-none transition-colors hover:border-white/50 focus:border-brand-500 disabled:cursor-not-allowed disabled:border-white/10 disabled:text-white/45";

  return (
    <div>
      <h4 className={headCls}>{title}</h4>
      <div className="space-y-2">
        <select
          aria-label={`${title}: province`}
          tabIndex={tab}
          value={province}
          className={select}
          onChange={(e) => {
            const ds = districtsOf(e.target.value);
            setProvince(e.target.value);
            setDistrict(ds.length === 1 ? ds[0] : "");
          }}
        >
          <option value="">Province</option>
          {PROVINCES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
        <select aria-label={`${title}: district`} tabIndex={tab} value={district} disabled={!province} onChange={(e) => setDistrict(e.target.value)} className={select}>
          <option value="">District</option>
          {districtsOf(province).map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <select
          aria-label={`${title}: city`}
          tabIndex={tab}
          value=""
          disabled={!district}
          className={select}
          onChange={(e) => {
            if (!e.target.value) return;
            e.target.blur();
            router.push(placeHref(find, province, district, e.target.value));
            onNavigate();
          }}
        >
          <option value="">City</option>
          {(district ? citiesOf(province, district) : []).map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <Link href={`/${find}`} tabIndex={tab} onClick={onNavigate} className="mt-2 inline-block py-1.5 text-[14px] font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-brand-500">
        See all {find}
      </Link>
    </div>
  );
}

/* ----------------------------------------------------------------- mobile */

export function AgentsMobileMenu({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const tab = open ? 0 : -1;
  const [find, setFind] = useState<Find>("agents");
  const [part, setPart] = useState<string | null>(null);
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const select = "h-12 w-full rounded-lg border border-neutral-300 bg-white px-3 text-[15px] text-ink outline-none focus:border-brand-500 disabled:bg-neutral-100 disabled:text-neutral-500";

  const group = (id: string, title: string, body: ReactNode) => (
    <div key={id} className="border-t border-neutral-200">
      <button type="button" tabIndex={tab} aria-expanded={part === id} onClick={() => setPart(part === id ? null : id)} className="flex w-full items-center justify-between py-3.5 text-left text-[15px] font-bold text-ink">
        {title}
        <FontAwesomeIcon icon={faChevronDown} className={`!h-3 text-neutral-500 transition-transform ${part === id ? "rotate-180" : ""}`} />
      </button>
      {part === id && <div className="pb-3">{body}</div>}
    </div>
  );
  const link = (label: string, href: string) => (
    <Link key={href} href={href} tabIndex={tab} onClick={onNavigate} className="block py-2.5 text-[15px] text-neutral-700">
      {label}
    </Link>
  );

  return (
    <div>
      <div className="grid grid-cols-2 rounded-lg bg-neutral-100 p-1">
        {(["agents", "agencies"] as Find[]).map((f) => (
          <button key={f} type="button" tabIndex={tab} aria-pressed={find === f} onClick={() => setFind(f)} className={`h-10 rounded-md text-[14px] font-bold ${find === f ? "bg-brand-500 text-white" : "text-neutral-700"}`}>
            {f === "agents" ? "Find an agent" : "Find an agency"}
          </button>
        ))}
      </div>
      <div className="mt-3 space-y-2.5">
        <select
          aria-label="Province"
          tabIndex={tab}
          value={province}
          className={select}
          onChange={(e) => {
            const ds = districtsOf(e.target.value);
            setProvince(e.target.value);
            setDistrict(ds.length === 1 ? ds[0] : "");
          }}
        >
          <option value="">Choose province</option>
          {PROVINCES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
        <select aria-label="District" tabIndex={tab} value={district} disabled={!province} onChange={(e) => setDistrict(e.target.value)} className={select}>
          <option value="">Choose district</option>
          {districtsOf(province).map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </div>
      {district && (
        <div className="mt-3 flex flex-wrap gap-2">
          {citiesOf(province, district).map((c) => (
            <Link key={c} href={placeHref(find, province, district, c)} tabIndex={tab} onClick={onNavigate} className="rounded-lg border border-brand-300 bg-brand-50 px-3.5 py-2.5 text-[14px] font-semibold text-brand-700">
              {c}
            </Link>
          ))}
        </div>
      )}
      <Link href={`/${find}`} tabIndex={tab} onClick={onNavigate} className="mb-2 mt-2 block py-2 text-[15px] font-semibold text-brand-700">
        See all {find}
      </Link>

      {group("individual", "Join as an individual", INDIVIDUAL_CATEGORIES.map((c) => link(c, registerHref(c))))}
      {group("business", "Join as a business", BUSINESS_CATEGORIES.map((c) => link(c, registerHref(c))))}
      {group("sellers", "For sellers", SELLER_LINKS.map((l) => link(l.label, l.href)))}
    </div>
  );
}