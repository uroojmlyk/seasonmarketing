// FILE PATH: features/auth/components/enrolment/EnrolPreview.tsx   (REPLACE)
// Live preview: "Season Marketing member card". User jaise jaise likhta hai, card banta jata hai.
// - Upar passport photo, naam, S/O, category, "Verification pending" aur profile % ring
// - Neeche saaf rows (label + value), business, experience ke totals, social icons aur interests
"use client";

import type { ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBriefcase, faCircleCheck, faHeart, faShieldHalved, faUser } from "@fortawesome/free-solid-svg-icons";
import { ROLE_META, type PublicRoleId } from "@/lib/auth/role-config";
import { provinceLabel } from "@/lib/auth/role-fields";
import { EXPERIENCE_GROUPS, SOCIAL_FIELDS } from "@/lib/constants/enrolment-options";
import { SocialBadge } from "./SocialIcons";
import { experienceTotal } from "./mapping";
import type { EnrolDraft } from "./types";

const maskCnic = (c: string) => (c.length === 15 ? `${c.slice(0, 5)}-•••••••-${c.slice(14)}` : c);

const fmtDate = (iso: string) => {
  const t = Date.parse(iso);
  return Number.isNaN(t) ? "" : new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

/** Form ke lazmi khane kitne bhar gaye (optional sections ginti me nahi) */
export function completion(d: EnrolDraft): number {
  const checks = [
    d.photo,
    d.name,
    d.fatherName,
    d.cnic.length === 15,
    d.dob,
    d.phone,
    d.email,
    d.province,
    d.district,
    d.address,
    d.qualLevel,
    d.qualSubject,
    d.qualYear,
    d.iCities.length,
    d.iSocieties.length,
    d.iTypes.length,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

function Ring({ pct }: { pct: number }) {
  const r = 17;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-11 w-11 shrink-0">
      <svg viewBox="0 0 40 40" className="h-11 w-11 -rotate-90">
        <circle cx="20" cy="20" r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="3.5" />
        <circle
          cx="20"
          cy="20"
          r={r}
          fill="none"
          stroke="#ff6a00"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * pct) / 100}
          className="transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-white">{pct}%</span>
    </div>
  );
}

function Item({ label, value }: { label: string; value?: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-400">{label}</dt>
      <dd className={`mt-0.5 truncate text-[12.5px] font-semibold ${value ? "text-ink" : "text-neutral-300"}`}>{value || "—"}</dd>
    </div>
  );
}

function Chips({ list, tone = "light" }: { list: string[]; tone?: "light" | "brand" }) {
  return (
    <div className="flex flex-wrap gap-1">
      {list.slice(0, 8).map((x) => (
        <span key={x} className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${tone === "brand" ? "bg-brand-50 text-brand-800" : "bg-neutral-100 text-neutral-800"}`}>
          {x}
        </span>
      ))}
      {list.length > 8 && <span className="px-1 text-[11px] font-semibold text-neutral-500">+{list.length - 8}</span>}
    </div>
  );
}

export default function EnrolPreview({
  d,
  role,
  pct: pctOverride,
}: {
  d: EnrolDraft;
  role: PublicRoleId;
  compact?: boolean;
  /** Dashboard: profile strength wala % (taake dono jagah ek hi number dikhe) */
  pct?: number;
}) {
  const pct = pctOverride ?? completion(d);
  const exp = EXPERIENCE_GROUPS.map((g) => ({ label: g.label, n: experienceTotal(d.exp, g.key) })).filter((x) => x.n > 0);
  const links = SOCIAL_FIELDS.filter((f) => d.links?.[f.value]?.trim());
  const whatsapp = d.sameWhatsapp ? d.phone : d.whatsapp;
  const subject = d.qualSubject === "Other" ? d.qualSubjectText : d.qualSubject;

  return (
    <div className="overflow-hidden rounded-2xl bg-white text-ink shadow-[0_24px_50px_-28px_rgba(0,0,0,0.55)]">
      {/* Card header */}
      <div className="relative overflow-hidden bg-[linear-gradient(135deg,#1b1b1b_0%,#0a0a0a_60%,#2a1406_100%)] px-4 pb-4 pt-3.5 text-white">
        <div aria-hidden="true" className="absolute -right-8 -top-10 h-28 w-28 rounded-full border-[14px] border-brand-500/20" />
        <div className="relative flex items-center justify-between gap-2">
          <span className="truncate text-[10px] font-bold uppercase tracking-[0.12em] text-white/60">
            Season<span className="text-brand-400">Marketing</span> member
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/80">
            <FontAwesomeIcon icon={faShieldHalved} className="h-2.5 w-2.5 text-brand-400" /> Pending
          </span>
        </div>
        <div className="relative mt-3 flex items-center gap-3">
          <div className="flex h-[84px] w-[66px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/10 ring-2 ring-white/25">
            {d.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={d.photo} alt="" className="h-full w-full object-cover" />
            ) : (
              <FontAwesomeIcon icon={faUser} className="h-6 w-6 text-white/30" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-[14.5px] font-bold leading-tight [overflow-wrap:normal] [word-break:normal]">{d.name || "Your name"}</p>
            <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-white/70">{d.fatherName ? `S/O ${d.fatherName}` : "Father's name"}</p>
            <span className="mt-1.5 inline-block max-w-full truncate rounded-md bg-brand-500 px-2 py-0.5 text-[10.5px] font-bold">{d.category || ROLE_META[role].label}</span>
          </div>
          <Ring pct={pct} />
        </div>
      </div>

      <div className="space-y-3 px-4 py-3.5">
        <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5">
          <Item label="CNIC" value={d.cnic ? maskCnic(d.cnic) : ""} />
          <Item label="Mobile" value={d.phone} />
          <Item label="WhatsApp" value={whatsapp} />
          <Item label="District" value={d.district ? [d.district, provinceLabel(d.province)].filter(Boolean).join(", ") : ""} />
          {(d.dob || !d.category) && <Item label="Date of birth" value={d.dob ? fmtDate(d.dob) : ""} />}
          <Item label="Email" value={d.email} />
          {(d.qualLevel || !d.category) && (
            <div className="col-span-2">
              <Item label="Education" value={d.qualLevel ? [d.qualLevel, subject, d.qualYear].filter(Boolean).join(", ") : ""} />
            </div>
          )}
        </dl>

        {(d.bName || d.bRole || d.projects.some((x) => x.name) || d.buildTypes.length > 0 || exp.length > 0 || links.length > 0) && (
          <div className="border-t border-neutral-100 pt-3">
            <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-400">
              <FontAwesomeIcon icon={faBriefcase} className="h-2.5 w-2.5" /> Business
            </p>
            {(d.bName || d.bRole) && (
              <p className="mb-1.5 truncate text-[12.5px] font-semibold">
                {[d.bName, d.bRole].filter(Boolean).join(" · ")}
                {d.bYears && <span className="font-normal text-neutral-500"> · {d.bYears} yrs</span>}
              </p>
            )}
            {d.buildTypes.length > 0 && <Chips list={d.buildTypes} />}
            {d.projects.some((x) => x.name) && <Chips list={d.projects.filter((x) => x.name).map((x) => `Authorised: ${x.name}`)} />}
            {exp.length > 0 && <Chips list={exp.map((x) => `${x.label}: ${x.n}`)} />}
            {links.length > 0 && (
              <div className="mt-2 flex gap-1.5">
                {links.flatMap((f) => f.icons.map((ic) => <SocialBadge key={ic} platform={ic} size={20} />))}
              </div>
            )}
          </div>
        )}

        {(d.iCities.length > 0 || d.iTypes.length > 0 || d.iSocieties.length > 0) && (
          <div className="border-t border-neutral-100 pt-3">
            <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-400">
              <FontAwesomeIcon icon={faHeart} className="h-2.5 w-2.5" /> Future interests
            </p>
            <div className="space-y-1.5">
              {d.iCities.length > 0 && <Chips list={d.iCities} tone="brand" />}
              {d.iTypes.length > 0 && <Chips list={d.iTypes} />}
              {d.iSocieties.length > 0 && <Chips list={d.iSocieties} />}
            </div>
          </div>
        )}

        {d.servicesNeeded.length > 0 && (
          <div className="border-t border-neutral-100 pt-3">
            <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-400">
              <FontAwesomeIcon icon={faHeart} className="h-2.5 w-2.5" /> Services needed
            </p>
            <Chips list={d.servicesNeeded} tone="brand" />
          </div>
        )}

        {pct === 100 && (
          <p className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11.5px] font-semibold text-emerald-700">
            <FontAwesomeIcon icon={faCircleCheck} className="h-3 w-3" /> Profile complete
          </p>
        )}
      </div>
    </div>
  );
}

/** Mobile ke liye patli strip (photo, naam, %) */
export function PreviewStrip({ d, onOpen }: { d: EnrolDraft; onOpen: () => void }) {
  const pct = completion(d);
  return (
    <button type="button" onClick={onOpen} className="flex w-full items-center gap-3 rounded-xl bg-white/[0.07] p-2 text-left ring-1 ring-white/10 transition-colors hover:bg-white/10">
      <span className="flex h-11 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-white/10">
        {d.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={d.photo} alt="" className="h-full w-full object-cover" />
        ) : (
          <FontAwesomeIcon icon={faUser} className="h-4 w-4 text-white/30" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-bold text-white">{d.name || "Your profile card"}</span>
        <span className="mt-1 block h-1 overflow-hidden rounded-full bg-white/15">
          <span className="block h-full rounded-full bg-brand-500 transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </span>
      </span>
      <span className="shrink-0 rounded-lg bg-white/10 px-2 py-1 text-[11px] font-semibold text-white">{pct}% · View</span>
    </button>
  );
}