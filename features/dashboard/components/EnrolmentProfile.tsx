// FILE PATH: features/dashboard/components/EnrolmentProfile.tsx   (NEW)
// Dashboard > My Profile (aur Admin > user) me naye sign up form ki details: dekhna + hissa hissa edit.
//   1) Identity and address   2) Education   3) Business experience   4) Interests
// Wahi fields / dropdowns jo sign up form me hain (EnrolUI), taake user ko sab jaana pehchana lage.
"use client";

import { useMemo, useState, type ReactNode } from "react";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBriefcase,
  faBuilding,
  faCartShopping,
  faEnvelope,
  faGraduationCap,
  faHammer,
  faHandHoldingDollar,
  faHeart,
  faKey,
  faLocationDot,
  faPen,
  faPhone,
  faPlus,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { INTERESTS, PROVINCES, ROLE_FORMS, isBusinessRole, labelOf, provinceLabel } from "@/lib/auth/role-fields";
import { isPublicRoleId } from "@/lib/auth/role-config";
import { citiesOf, districtsOf, ALL_CITIES } from "@/lib/constants/pakistan-locations";
import {
  BUDGET_RANGES,
  BUSINESS_ROLES,
  DEAL_KINDS,
  PROPERTY_TYPES,
  QUALIFICATIONS,
  SOCIAL_PLATFORMS,
  SOCIETIES_BY_CITY,
  businessStepOptional,
  sortAZ,
  subjectsOf,
  type DealKey,
} from "@/lib/constants/enrolment-options";
import { Dropdown, F, In, MultiSelect, OTHER, OptionCard, Pill } from "@/features/auth/components/enrolment/EnrolUI";
import { SocialBadge } from "@/features/auth/components/enrolment/SocialIcons";
import { dealsInFrom, socialFields, type SavedEnrolment } from "@/features/auth/components/enrolment/mapping";
import { Alert, formatPkMobile } from "@/features/auth/components/AuthUI";

const MOBILE_RE = /^03\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_RE = /^https?:\/\/\S+\.\S+$/i;
const norm = (v: string) => {
  let s = v.replace(/[\s-]/g, "");
  if (s.startsWith("+92")) s = "0" + s.slice(3);
  return s;
};
const fmtMobile = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  return d.length > 4 ? `${d.slice(0, 4)} ${d.slice(4)}` : d;
};
const PROVINCE_LABELS = sortAZ(PROVINCES.map((p) => p.label));
const provinceValue = (label: string) => PROVINCES.find((p) => p.label === label)?.value ?? "";
const DEAL_ICONS: Record<DealKey, IconDefinition> = { buying: faCartShopping, selling: faHandHoldingDollar, rent: faKey, construction: faHammer };

type SectionId = "identity" | "education" | "business" | "interests";

/* ---------------- small parts ---------------- */

function Card({
  id,
  icon,
  title,
  text,
  editing,
  onEdit,
  onCancel,
  onSave,
  saving,
  error,
  view,
  edit,
}: {
  id: SectionId;
  icon: IconDefinition;
  title: string;
  text: string;
  editing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  saving: boolean;
  error?: string;
  view: ReactNode;
  edit: ReactNode;
}) {
  return (
    <section id={`section-enrol-${id}`} className="scroll-mt-24 overflow-hidden rounded-xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-neutral-100 px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink text-brand-400">
            <FontAwesomeIcon icon={icon} className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold text-ink">{title}</h2>
            <p className="truncate text-[12.5px] text-neutral-500">{text}</p>
          </div>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-neutral-300 px-3 text-[13px] font-semibold text-ink transition-colors hover:border-ink"
          >
            <FontAwesomeIcon icon={faPen} className="h-3 w-3" /> Edit
          </button>
        )}
      </div>
      <div className={`px-4 py-4 sm:px-5 ${editing ? "bg-[#f6f5f1]" : ""}`}>
        {editing ? (
          <div className="space-y-4">
            {error && <Alert>{error}</Alert>}
            {edit}
            <div className="flex flex-col-reverse gap-2 border-t border-neutral-200 pt-4 sm:flex-row sm:justify-end">
              <button type="button" onClick={onCancel} disabled={saving} className="h-11 rounded-xl px-4 text-sm font-semibold text-neutral-700 hover:bg-neutral-200/60">
                Cancel
              </button>
              <button
                type="button"
                onClick={onSave}
                disabled={saving}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-bold text-white shadow-lg shadow-brand-500/25 hover:bg-brand-600 disabled:opacity-60"
              >
                {saving && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent" />}
                Save changes
              </button>
            </div>
          </div>
        ) : (
          view
        )}
      </div>
    </section>
  );
}

function V({ label, children, wide }: { label: string; children?: ReactNode; wide?: boolean }) {
  const empty = children === undefined || children === null || children === "" || (Array.isArray(children) && !children.length);
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-[11px] font-bold uppercase tracking-[0.06em] text-neutral-500">{label}</dt>
      <dd className={`mt-0.5 break-words text-[14px] ${empty ? "text-neutral-400" : "font-semibold text-ink"}`}>{empty ? "Not added" : children}</dd>
    </div>
  );
}

function Chips({ list }: { list?: string[] | null }) {
  if (!list?.length) return null;
  return (
    <span className="flex flex-wrap gap-1">
      {list.map((x) => (
        <span key={x} className="rounded-md bg-neutral-100 px-2 py-0.5 text-[12px] font-semibold text-neutral-800">
          {x}
        </span>
      ))}
    </span>
  );
}

/* ---------------- main ---------------- */

export interface EnrolmentProfileData {
  role: string;
  province: string;
  city: string;
  interests: string[];
  enrolment: SavedEnrolment | null;
}

export default function EnrolmentProfile({
  data,
  onSave,
}: {
  data: EnrolmentProfileData;
  /** PATCH body bhejo; true = save ho gaya. fieldErrors wapas aayen to dikhate hain. */
  onSave: (body: Record<string, unknown>) => Promise<{ ok: boolean; error?: string }>;
}) {
  const role = isPublicRoleId(data.role) ? data.role : null;
  const cfg = role ? ROLE_FORMS[role] : null;
  const business = role ? isBusinessRole(role) : false;
  const bizOptional = businessStepOptional(data.role);
  const e = data.enrolment ?? {};
  const b = e.business ?? {};

  const [editing, setEditing] = useState<SectionId | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});

  /* ----- drafts ----- */
  const initial = () => {
    const subjects = subjectsOf(e.qualification?.level ?? "");
    const subj = e.qualification?.subject ?? "";
    const cityList = citiesOf(data.province, e.district ?? "");
    return {
      province: data.province,
      district: e.district ?? "",
      city: data.city && cityList.length && !cityList.includes(data.city) ? OTHER : data.city,
      cityText: data.city && cityList.length && !cityList.includes(data.city) ? data.city : "",
      fatherName: e.fatherName ?? "",
      address: e.address ?? "",
      businessPhone: e.businessPhone ?? "",
      qualLevel: e.qualification?.level ?? "",
      qualSubject: subj && !subjects.includes(subj) ? OTHER : subj,
      qualSubjectText: subj && !subjects.includes(subj) ? subj : "",
      bName: b.name ?? "",
      bEstablished: b.establishedOn ?? "",
      bEmail: b.email ?? "",
      bRole: b.role ?? "",
      bAddress: b.address ?? "",
      bPhone: b.phone ?? "",
      bOffice: b.officeAddress ?? "",
      bSocieties: b.societies ?? [],
      deals: (e.deals ?? {}) as Partial<Record<DealKey, string[]>>,
      social: e.social ?? [],
      services: data.interests ?? [],
      iCities: e.interest?.cities ?? [],
      iSocieties: e.interest?.societies ?? [],
      iTypes: e.interest?.propertyTypes ?? [],
      budget: e.interest?.budget ?? "",
    };
  };
  const [d, setD] = useState(initial);
  type D = ReturnType<typeof initial>;
  const set = <K extends keyof D>(k: K, v: D[K]) => {
    setD((p) => ({ ...p, [k]: v }));
    if (errs[k as string]) setErrs((x) => ({ ...x, [k as string]: "" }));
  };

  const allSocieties = useMemo(
    () => Object.entries(SOCIETIES_BY_CITY).sort(([x], [y]) => x.localeCompare(y)).map(([label, options]) => ({ label, options })),
    []
  );
  const interestGroups = useMemo(() => {
    const chosen = allSocieties.filter((g) => d.iCities.includes(g.label));
    return [...chosen, ...allSocieties.filter((g) => !d.iCities.includes(g.label))];
  }, [allSocieties, d.iCities]);

  const open = (id: SectionId) => {
    setD(initial());
    setEditing(id);
    setError("");
    setErrs({});
  };
  const cancel = () => {
    setEditing(null);
    setError("");
    setErrs({});
  };

  async function run(body: Record<string, unknown>, check: () => Record<string, string>) {
    const v = check();
    if (Object.values(v).some(Boolean)) {
      setErrs(v);
      return;
    }
    setSaving(true);
    setError("");
    const r = await onSave(body);
    setSaving(false);
    if (r.ok) setEditing(null);
    else setError(r.error ?? "Could not save your changes.");
  }

  const t = (x: string) => x.trim();
  const cityValue = d.city === OTHER ? d.cityText.trim() : d.city;
  const subjectValue = d.qualSubject === OTHER ? d.qualSubjectText.trim() : d.qualSubject;
  const deals = DEAL_KINDS.filter((k) => (e.deals ?? {})[k.key]);

  return (
    <div className="space-y-6">
      {/* 1. Identity and address */}
      <Card
        id="identity"
        icon={faLocationDot}
        title="Identity and address"
        text="Father's name, location and contact"
        editing={editing === "identity"}
        onEdit={() => open("identity")}
        onCancel={cancel}
        saving={saving}
        error={editing === "identity" ? error : undefined}
        onSave={() =>
          run(
            {
              province: d.province,
              city: cityValue,
              enrolment: { fatherName: t(d.fatherName), district: d.district, address: t(d.address), businessPhone: d.businessPhone.trim() ? norm(d.businessPhone) : "" },
            },
            () => ({
              fatherName: t(d.fatherName).length < 2 ? "Enter your father's name." : "",
              province: !d.province ? "Choose your province." : "",
              district: !d.district ? "Choose your district." : "",
              city: !cityValue ? "Choose your city." : "",
              address: t(d.address).length < 5 ? "Enter your address." : "",
              businessPhone: d.businessPhone.trim() && !MOBILE_RE.test(norm(d.businessPhone)) ? "Enter a valid number." : "",
            })
          )
        }
        view={
          <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
            <V label="Father's name">{e.fatherName}</V>
            <V label="Business number">{e.businessPhone ? formatPkMobile(e.businessPhone) : ""}</V>
            <V label="City">{[...new Set([data.city, e.district, provinceLabel(data.province)].filter(Boolean))].join(", ")}</V>
            <V label="Address">{e.address}</V>
          </dl>
        }
        edit={
          <div className="grid gap-3 sm:grid-cols-2">
            <F id="ep-father" label="Father's name" error={errs.fatherName}>
              <In id="ep-father" value={d.fatherName} onValue={(v) => set("fatherName", v)} maxLength={100} error={errs.fatherName} ok={t(d.fatherName).length >= 2} />
            </F>
            <F id="ep-bphone" label="Business number" optional error={errs.businessPhone}>
              <In id="ep-bphone" type="tel" inputMode="tel" value={d.businessPhone} onValue={(v) => set("businessPhone", fmtMobile(v))} error={errs.businessPhone} icon={faPhone} />
            </F>
            <F id="ep-province" label="Province" error={errs.province}>
              <Dropdown
                id="ep-province"
                value={PROVINCES.find((p) => p.value === d.province)?.label ?? ""}
                onChange={(l) => setD((p) => ({ ...p, province: provinceValue(l), district: "", city: "", cityText: "" }))}
                options={PROVINCE_LABELS}
                error={errs.province}
              />
            </F>
            <F id="ep-district" label="District" error={errs.district}>
              <Dropdown
                id="ep-district"
                value={d.district}
                onChange={(v) => setD((p) => ({ ...p, district: v, city: "", cityText: "" }))}
                options={districtsOf(d.province)}
                disabled={!d.province}
                placeholder="Choose province first"
                error={errs.district}
              />
            </F>
            <F id="ep-city" label="City" error={errs.city}>
              <Dropdown id="ep-city" value={d.city} onChange={(v) => set("city", v)} options={citiesOf(d.province, d.district)} disabled={!d.district} allowOther withOtherOption placeholder="Choose district first" error={errs.city} />
            </F>
            {d.city === OTHER && (
              <F id="ep-citytext" label="Your city / town">
                <In id="ep-citytext" value={d.cityText} onValue={(v) => set("cityText", v)} maxLength={60} />
              </F>
            )}
            <F id="ep-address" label="Address" error={errs.address} wide>
              <In id="ep-address" placeholder="House no, street no, town, society" value={d.address} onValue={(v) => set("address", v)} maxLength={250} error={errs.address} />
            </F>
          </div>
        }
      />

      {/* 2. Education */}
      <Card
        id="education"
        icon={faGraduationCap}
        title="Education"
        text="Qualification and subject"
        editing={editing === "education"}
        onEdit={() => open("education")}
        onCancel={cancel}
        saving={saving}
        error={editing === "education" ? error : undefined}
        onSave={() =>
          run({ enrolment: { qualification: d.qualLevel ? { level: d.qualLevel, subject: subjectValue } : undefined } }, () => ({
            qualLevel: !d.qualLevel ? "Choose your qualification." : "",
          }))
        }
        view={
          <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
            <V label="Qualification">{e.qualification?.level}</V>
            <V label="Subject / program">{e.qualification?.subject}</V>
          </dl>
        }
        edit={
          <div className="grid gap-3 sm:grid-cols-2">
            <F id="ep-qual" label="Qualification" error={errs.qualLevel}>
              <Dropdown id="ep-qual" value={d.qualLevel} onChange={(v) => setD((p) => ({ ...p, qualLevel: v, qualSubject: "", qualSubjectText: "" }))} options={QUALIFICATIONS.map((q) => q.level)} error={errs.qualLevel} />
            </F>
            <F id="ep-subject" label="Subject / program" optional>
              <Dropdown id="ep-subject" value={d.qualSubject} onChange={(v) => set("qualSubject", v)} options={subjectsOf(d.qualLevel)} disabled={!d.qualLevel} allowOther withOtherOption placeholder="Choose qualification first" />
            </F>
            {d.qualSubject === OTHER && (
              <F id="ep-subjecttext" label="Your subject / program" optional wide>
                <In id="ep-subjecttext" value={d.qualSubjectText} onValue={(v) => set("qualSubjectText", v)} maxLength={80} />
              </F>
            )}
          </div>
        }
      />

      {/* 3. Business experience */}
      <Card
        id="business"
        icon={faBriefcase}
        title="Business experience"
        text="Your business, deals and social media"
        editing={editing === "business"}
        onEdit={() => open("business")}
        onCancel={cancel}
        saving={saving}
        error={editing === "business" ? error : undefined}
        onSave={() => {
          const social = d.social.filter((s) => s.url.trim()).map((s) => ({ platform: s.platform, url: s.url.trim() }));
          const dealsClean = Object.fromEntries(Object.entries(d.deals).map(([k, v]) => [k, v ?? []]));
          const body: Record<string, unknown> = {
            enrolment: {
              business: {
                name: t(d.bName),
                establishedOn: d.bEstablished,
                email: t(d.bEmail).toLowerCase(),
                role: d.bRole,
                address: t(d.bAddress),
                phone: d.bPhone.trim() ? norm(d.bPhone) : "",
                officeAddress: t(d.bOffice),
                societies: d.bSocieties,
              },
              deals: dealsClean,
              social,
            },
          };
          // Purane profile fields bhi saath update (search / public profile ke liye)
          if (cfg?.businessName) body.businessName = t(d.bName);
          if (business) {
            body.officeAddress = t(d.bOffice || d.bAddress);
            Object.assign(body, Object.fromEntries(Object.entries(socialFields(social)).map(([k, v]) => [k, v ?? ""])));
          }
          if (cfg?.areas) body.areas = d.bSocieties.join(", ").slice(0, 300);
          if (cfg?.showDealsIn) body.dealsIn = dealsInFrom(d.deals);
          return run(body, () => {
            const v: Record<string, string> = {
              bEmail: d.bEmail.trim() && !EMAIL_RE.test(d.bEmail.trim()) ? "Enter a valid email." : "",
              bPhone: d.bPhone.trim() && !MOBILE_RE.test(norm(d.bPhone)) ? "Enter a valid number." : "",
              bRole: !bizOptional && !d.bRole ? "Choose your role." : "",
              deals: !bizOptional && !Object.keys(d.deals).length ? "Choose at least one." : "",
            };
            d.social.forEach((s, i) => {
              if (s.url.trim() && !URL_RE.test(s.url.trim())) v[`social.${i}`] = "Link must start with https://";
            });
            return v;
          });
        }}
        view={
          <div className="space-y-4">
            <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
              <V label="Business name">{b.name}</V>
              <V label="Established">{b.establishedOn ? new Date(b.establishedOn).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : ""}</V>
              <V label="Your role">{b.role}</V>
              <V label="Business email">{b.email}</V>
              <V label="Business contact">{b.phone ? formatPkMobile(b.phone) : ""}</V>
              <V label="Office location">{b.officeAddress || b.address}</V>
              <V label="Societies" wide>
                {b.societies?.length ? <Chips list={b.societies} /> : ""}
              </V>
            </dl>
            <div className="border-t border-neutral-100 pt-3.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-neutral-500">Deals in</p>
              {deals.length === 0 ? (
                <p className="mt-0.5 text-[14px] text-neutral-400">Not added</p>
              ) : (
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {deals.map((k) => (
                    <div key={k.key} className="rounded-lg bg-neutral-50 px-3 py-2">
                      <p className="flex items-center gap-2 text-[13px] font-bold text-ink">
                        <FontAwesomeIcon icon={DEAL_ICONS[k.key]} className="h-3 w-3 text-brand-600" /> {k.label}
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-neutral-600">{(e.deals ?? {})[k.key]?.join(", ") || "All types"}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {!!e.social?.length && (
              <div className="flex flex-wrap gap-2 border-t border-neutral-100 pt-3.5">
                {e.social.map((s) => (
                  <a key={s.platform} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-200 px-3 text-[13px] font-semibold text-ink hover:border-ink">
                    <SocialBadge platform={s.platform} size={18} />
                    {SOCIAL_PLATFORMS.find((p) => p.value === s.platform)?.label ?? s.platform}
                  </a>
                ))}
              </div>
            )}
          </div>
        }
        edit={
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <F id="ep-bname" label="Business name">
                <In id="ep-bname" value={d.bName} onValue={(v) => set("bName", v)} maxLength={150} icon={faBuilding} />
              </F>
              <F id="ep-best" label="Date of establishment">
                <In id="ep-best" type="date" max={new Date().toISOString().slice(0, 10)} value={d.bEstablished} onValue={(v) => set("bEstablished", v)} />
              </F>
              <F id="ep-bemail" label="Business email" error={errs.bEmail}>
                <In id="ep-bemail" type="email" value={d.bEmail} onValue={(v) => set("bEmail", v)} maxLength={254} error={errs.bEmail} icon={faEnvelope} />
              </F>
              <F id="ep-brole" label="Your role" error={errs.bRole}>
                <Dropdown id="ep-brole" value={d.bRole} onChange={(v) => set("bRole", v)} options={sortAZ(BUSINESS_ROLES)} error={errs.bRole} />
              </F>
              <F id="ep-baddr" label="Business address">
                <In id="ep-baddr" value={d.bAddress} onValue={(v) => set("bAddress", v)} maxLength={250} />
              </F>
              <F id="ep-bphone2" label="Business contact number" error={errs.bPhone}>
                <In id="ep-bphone2" type="tel" value={d.bPhone} onValue={(v) => set("bPhone", fmtMobile(v))} error={errs.bPhone} icon={faPhone} />
              </F>
              <F id="ep-boffice" label="Business area / office location">
                <In id="ep-boffice" value={d.bOffice} onValue={(v) => set("bOffice", v)} maxLength={250} />
              </F>
              <F id="ep-bsoc" label="Societies you work in">
                <MultiSelect id="ep-bsoc" values={d.bSocieties} onChange={(v) => set("bSocieties", v)} options={[]} groups={allSocieties} allowOther />
              </F>
            </div>

            <div>
              <p className="mb-2 text-[13px] font-bold text-ink">What do you deal in?</p>
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                {DEAL_KINDS.map((k) => (
                  <OptionCard
                    key={k.key}
                    checked={!!d.deals[k.key]}
                    onChange={(on) => {
                      const n = { ...d.deals };
                      if (on) n[k.key] = n[k.key] ?? [];
                      else delete n[k.key];
                      set("deals", n);
                    }}
                    title={k.label}
                    text={k.text}
                    icon={DEAL_ICONS[k.key]}
                  />
                ))}
              </div>
              {errs.deals && <p className="mt-1.5 text-[12px] font-medium text-red-600">{errs.deals}</p>}
              {DEAL_KINDS.filter((k) => d.deals[k.key]).map((k) => {
                const cur = d.deals[k.key] ?? [];
                return (
                  <div key={k.key} className="mt-2.5 rounded-xl bg-white p-3 ring-1 ring-black/[0.06]">
                    <p className="mb-2 text-[12.5px] font-bold text-ink">{k.key === "construction" ? "Construction services" : `${k.label}: property types`}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {k.options.map((o) => (
                        <Pill key={o} on={cur.includes(o)} onClick={() => set("deals", { ...d.deals, [k.key]: cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o] })}>
                          {o}
                        </Pill>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <p className="mb-2 text-[13px] font-bold text-ink">Social media</p>
              <div className="flex flex-wrap gap-1.5">
                {SOCIAL_PLATFORMS.filter((p) => !d.social.some((s) => s.platform === p.value)).map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => set("social", [...d.social, { platform: p.value, url: "" }])}
                    className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-3 text-[13px] font-semibold text-ink ring-1 ring-black/[0.1] hover:ring-ink"
                  >
                    <FontAwesomeIcon icon={faPlus} className="h-2.5 w-2.5 text-brand-500" />
                    <SocialBadge platform={p.value} size={18} />
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                {d.social.map((s, i) => {
                  const p = SOCIAL_PLATFORMS.find((x) => x.value === s.platform)!;
                  return (
                    <F key={s.platform} id={`ep-social-${i}`} label={p.label} error={errs[`social.${i}`]}>
                      <div className="flex gap-2">
                        <div className="min-w-0 flex-1">
                          <In
                            id={`ep-social-${i}`}
                            type="url"
                            placeholder={p.placeholder}
                            value={s.url}
                            onValue={(v) => set("social", d.social.map((x, j) => (j === i ? { ...x, url: v } : x)))}
                            error={errs[`social.${i}`]}
                            suffix={<SocialBadge platform={s.platform} size={22} />}
                          />
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${p.label}`}
                          onClick={() => set("social", d.social.filter((_, j) => j !== i))}
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-neutral-500 ring-1 ring-black/[0.08] hover:text-red-600 sm:h-[52px] sm:w-[52px]"
                        >
                          <FontAwesomeIcon icon={faTrashCan} className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </F>
                  );
                })}
              </div>
            </div>
          </div>
        }
      />

      {/* 4. Interests */}
      <Card
        id="interests"
        icon={faHeart}
        title="Interests"
        text="Cities, property types, budget and services"
        editing={editing === "interests"}
        onEdit={() => open("interests")}
        onCancel={cancel}
        saving={saving}
        error={editing === "interests" ? error : undefined}
        onSave={() =>
          run(
            { interests: d.services, enrolment: { interest: { cities: d.iCities, propertyTypes: d.iTypes, societies: d.iSocieties, budget: d.budget } } },
            () => ({ iCities: !d.iCities.length ? "Choose at least one city." : "", iTypes: !d.iTypes.length ? "Choose at least one type." : "" })
          )
        }
        view={
          <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
            <V label="Cities">{e.interest?.cities?.length ? <Chips list={e.interest.cities} /> : ""}</V>
            <V label="Budget">{e.interest?.budget}</V>
            <V label="Property types" wide>
              {e.interest?.propertyTypes?.length ? <Chips list={e.interest.propertyTypes} /> : ""}
            </V>
            <V label="Societies" wide>
              {e.interest?.societies?.length ? <Chips list={e.interest.societies} /> : ""}
            </V>
            <V label="Season Marketing services" wide>
              {data.interests?.length ? <Chips list={data.interests.map((x) => labelOf(INTERESTS, x))} /> : ""}
            </V>
          </dl>
        }
        edit={
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <F id="ep-icities" label="Cities" error={errs.iCities}>
                <MultiSelect id="ep-icities" values={d.iCities} onChange={(v) => set("iCities", v)} options={ALL_CITIES} error={errs.iCities} />
              </F>
              <F id="ep-isoc" label="Societies" optional>
                <MultiSelect id="ep-isoc" values={d.iSocieties} onChange={(v) => set("iSocieties", v)} options={[]} groups={interestGroups} allowOther />
              </F>
            </div>
            <div>
              <p className="mb-2 text-[13px] font-bold text-ink">Property types</p>
              <div className="flex flex-wrap gap-1.5">
                {sortAZ(PROPERTY_TYPES).map((x) => (
                  <Pill key={x} on={d.iTypes.includes(x)} onClick={() => set("iTypes", d.iTypes.includes(x) ? d.iTypes.filter((y) => y !== x) : [...d.iTypes, x])}>
                    {x}
                  </Pill>
                ))}
              </div>
              {errs.iTypes && <p className="mt-1.5 text-[12px] font-medium text-red-600">{errs.iTypes}</p>}
            </div>
            <div>
              <p className="mb-2 text-[13px] font-bold text-ink">Budget range</p>
              <div className="flex flex-wrap gap-1.5">
                {BUDGET_RANGES.map((x) => (
                  <Pill key={x} on={d.budget === x} onClick={() => set("budget", d.budget === x ? "" : x)}>
                    {x}
                  </Pill>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-[13px] font-bold text-ink">Season Marketing services</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {INTERESTS.map((s) => (
                  <OptionCard
                    key={s.value}
                    checked={d.services.includes(s.value)}
                    onChange={(on) => set("services", on ? [...d.services, s.value] : d.services.filter((x) => x !== s.value))}
                    title={s.label}
                  />
                ))}
              </div>
            </div>
          </div>
        }
      />
    </div>
  );
}