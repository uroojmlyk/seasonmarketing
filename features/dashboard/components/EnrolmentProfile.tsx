// FILE PATH: features/dashboard/components/EnrolmentProfile.tsx   (REPLACE)
// Dashboard > My Profile: Enrollment Form ki details, form ke hi sections ki tarteeb me.
//   1 Personal Information   2 Contact Details & Address   3 Educational Qualification
//   4 Business Information   5 Professional Experience     6 Social Media Accounts
//   7 Future Business Interests
// (8 Declaration sign up par hi hota hai.)
// Section 1 me Profile Picture (cross se hatao, photo na ho to "Upload photo"), naam, CNIC, date of birth.
// Section 2 me mobile, WhatsApp ("Same as personal number"), email, province, district, address.
// Har section ka apna "Edit". Wahi fields, dropdowns aur placeholders jo form me hain.
// Purane (3 step) form wale users ki details bhi sahi khane me dikhti hain.
"use client";

import { useMemo, useState, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope, faPen, faPhone } from "@fortawesome/free-solid-svg-icons";
import { PROVINCES, ROLE_FORMS, isBusinessRole, provinceLabel } from "@/lib/auth/role-fields";
import { isPublicRoleId } from "@/lib/auth/role-config";
import { ALL_CITIES, districtsOf } from "@/lib/constants/pakistan-locations";
import {
  BUSINESS_INTEREST_GROUPS,
  BUSINESS_ROLES,
  EXPERIENCE_GROUPS,
  QUALIFICATIONS,
  SOCIAL_FIELDS,
  SOCIETIES_BY_CITY,
  sortAZ,
  subjectsOf,
} from "@/lib/constants/enrolment-options";
import { Combo, Dropdown, F, In, MultiSelect, StackedLabels } from "@/features/auth/components/enrolment/EnrolUI";
import EnrolExperience from "@/features/auth/components/enrolment/EnrolExperience";
import { SocialBadge } from "@/features/auth/components/enrolment/SocialIcons";
import { ENROL_SECTIONS } from "@/features/auth/components/enrolment/types";
import {
  cityFromDistrict,
  dealsInFromExperience,
  experienceDraft,
  experiencePayload,
  experienceTotal,
  interestTypesOf,
  linksFromSocial,
  socialFields,
  socialFromLinks,
  toUrl,
  type SavedEnrolment,
} from "@/features/auth/components/enrolment/mapping";
import { Alert, WhatsAppIcon } from "@/features/auth/components/AuthUI";
import { PassportPhotoField } from "@/features/auth/components/enrolment/EnrolMedia";

const LINK_RE = /^[^\s<>"]{2,300}$/;
const MOBILE_RE = /^03\d{9}$/;
const normMobile = (value: string) => {
  let x = value.replace(/[\s-]/g, "");
  if (x.startsWith("+92")) x = "0" + x.slice(3);
  else if (x.startsWith("92") && x.length === 12) x = "0" + x.slice(2);
  return x;
};
const fmtMobile = (v?: string | null) => {
  const x = (v ?? "").replace(/\D/g, "").slice(0, 11);
  return x.length > 4 ? `${x.slice(0, 4)} ${x.slice(4)}` : x;
};
const THIS_YEAR = new Date().getFullYear();
const PROVINCE_LABELS = sortAZ(PROVINCES.map((p) => p.label));
const provinceValue = (label: string) => PROVINCES.find((p) => p.label === label)?.value ?? "";
const fmtDate = (iso?: string) => {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isNaN(t) ? "" : new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

type SectionId = "identity" | "contact" | "education" | "business" | "experience" | "social" | "interests";
/** Card id -> form section number */
const SECTION_NO: Record<SectionId, number> = { identity: 0, contact: 1, education: 2, business: 3, experience: 4, social: 5, interests: 6 };

/* ---------------- small parts ---------------- */

function Card({
  id,
  editing,
  onEdit,
  onCancel,
  onSave,
  saving,
  error,
  view,
  edit,
  top,
}: {
  id: SectionId;
  editing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  saving: boolean;
  error?: string;
  view: ReactNode;
  edit: ReactNode;
  /** Edit / view dono me upar (jaise profile picture) */
  top?: ReactNode;
}) {
  const n = SECTION_NO[id];
  const s = ENROL_SECTIONS[n];
  return (
    <section id={`section-enrol-${id}`} className="scroll-mt-24 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-neutral-100 px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[14px] font-bold text-white">{n + 1}</span>
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold leading-tight text-ink sm:text-base">
              {s.title}
              {"optional" in s && s.optional && <span className="ml-1 text-[12px] font-semibold text-neutral-400">(optional)</span>}
            </h2>
            <p className="line-clamp-1 text-[12.5px] text-neutral-500">{s.text}</p>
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
      {top && <div className="px-4 pt-4 sm:px-5">{top}</div>}
      <div className={`px-4 py-4 sm:px-5 ${editing ? "bg-[#f6f5f1]" : ""}`}>
        {editing ? (
          <StackedLabels>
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
          </StackedLabels>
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

const Grid = ({ children }: { children: ReactNode }) => <div className="grid gap-x-3 gap-y-3.5 sm:grid-cols-2 sm:gap-x-4">{children}</div>;

/* ---------------- main ---------------- */

export interface EnrolmentProfileData {
  role: string;
  province: string;
  city: string;
  interests: string[];
  enrolment: SavedEnrolment | null;
  /** Section 1 aur 2 ke account wale khane */
  name?: string;
  email?: string;
  phone?: string | null;
  whatsapp?: string | null;
  cnicMasked?: string | null;
  photo?: { id: string; url: string } | null;
}

type Result = { ok: boolean; error?: string };

export default function EnrolmentProfile({
  data,
  onSave,
  onPhoto,
}: {
  data: EnrolmentProfileData;
  /** PATCH body bhejo; ok = save ho gaya */
  onSave: (body: Record<string, unknown>) => Promise<Result>;
  /** Profile picture upload / remove (foran save hota hai, Edit ki zaroorat nahi) */
  onPhoto?: { upload: (dataUrl: string) => Promise<Result>; remove: (id: string) => Promise<Result> };
}) {
  const role = isPublicRoleId(data.role) ? data.role : null;
  const cfg = role ? ROLE_FORMS[role] : null;
  const business = role ? isBusinessRole(role) : false;
  const e = data.enrolment ?? {};
  const b = e.business ?? {};
  const savedExp = useMemo(() => experienceDraft(e.experience), [e.experience]);
  const savedLinks = useMemo(() => linksFromSocial(e.social), [e.social]);

  const [editing, setEditing] = useState<SectionId | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});
  // Photo: dikhne wali tasveer (upload ke dauran nayi photo foran nazar aaye)
  const [photo, setPhoto] = useState(data.photo?.url ?? "");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const uploadPhoto = async (dataUrl: string) => {
    if (!onPhoto || !dataUrl) return;
    const before = photo;
    setPhoto(dataUrl);
    setPhotoBusy(true);
    setPhotoError("");
    const r = await onPhoto.upload(dataUrl);
    setPhotoBusy(false);
    if (!r.ok) {
      setPhoto(before);
      setPhotoError(r.error ?? "Could not save your photo. Please try again.");
    }
  };
  const removePhoto = async () => {
    setPhotoError("");
    if (!data.photo || !onPhoto) return setPhoto("");
    setPhotoBusy(true);
    const r = await onPhoto.remove(data.photo.id);
    setPhotoBusy(false);
    if (r.ok) setPhoto("");
    else setPhotoError(r.error ?? "Could not remove your photo.");
  };

  /* ----- drafts ----- */
  const initial = () => ({
    name: data.name ?? "",
    whatsapp: fmtMobile(data.whatsapp),
    sameWhatsapp: !!data.phone && normMobile(data.whatsapp ?? "") === normMobile(data.phone),
    fatherName: e.fatherName ?? "",
    dob: e.dob ?? "",
    province: data.province,
    district: e.district ?? "",
    address: e.address ?? "",
    qualLevel: e.qualification?.level ?? "",
    qualSubject: e.qualification?.subject ?? "",
    qualYear: e.qualification?.year ?? "",
    bName: b.name ?? "",
    bEstablished: b.establishedOn ?? "",
    bYears: b.yearsExperience ?? "",
    bRole: b.role ?? "",
    bAddress: b.address ?? b.officeAddress ?? "",
    bWorkArea: b.workArea ?? "",
    bSocieties: b.societies ?? [],
    exp: savedExp,
    links: savedLinks,
    iCities: e.interest?.cities ?? [],
    iSocieties: e.interest?.societies ?? [],
    iTypes: interestTypesOf(e),
  });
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
  const topFirst = (names: string[]) => [...allSocieties.filter((g) => names.includes(g.label)), ...allSocieties.filter((g) => !names.includes(g.label))];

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
  const card = (id: SectionId) => ({
    id,
    editing: editing === id,
    onEdit: () => open(id),
    onCancel: cancel,
    saving,
    error: editing === id ? error : undefined,
  });
  const subjects = subjectsOf(d.qualLevel);
  const legacyDeals = Object.entries(e.deals ?? {});

  return (
    <div className="space-y-5">
      {/* 1. Personal Information */}
      <Card
        {...card("identity")}
        onSave={() =>
          run({ name: t(d.name), enrolment: { fatherName: t(d.fatherName), dob: d.dob } }, () => ({
            name: t(d.name).length < 2 ? "Enter your full name as on your CNIC." : "",
            fatherName: t(d.fatherName).length < 2 ? "Enter your father's name." : "",
            dob: !d.dob ? "Enter your date of birth." : "",
          }))
        }
        top={
          onPhoto && (
            <div className="border-b border-neutral-100 pb-4">
              <PassportPhotoField value={photo} onChange={uploadPhoto} onRemove={removePhoto} busy={photoBusy} error={photoError} />
            </div>
          )
        }
        view={
          <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
            <V label="Full name">{data.name}</V>
            <V label="Father's name">{e.fatherName}</V>
            <V label="CNIC number">{data.cnicMasked ? <span className="font-mono">{data.cnicMasked}</span> : ""}</V>
            <V label="Date of birth">{fmtDate(e.dob)}</V>
          </dl>
        }
        edit={
          <div className="space-y-3.5">
            <Grid>
              <F id="ep-name" label="Full name" error={errs.name}>
                <In id="ep-name" autoComplete="name" placeholder="e.g. Ali Ahmed" value={d.name} onValue={(v) => set("name", v)} maxLength={100} error={errs.name} ok={t(d.name).length >= 2} />
              </F>
              <F id="ep-father" label="Father's name" error={errs.fatherName}>
                <In id="ep-father" placeholder="e.g. Ahmed Khan" value={d.fatherName} onValue={(v) => set("fatherName", v)} maxLength={100} error={errs.fatherName} ok={t(d.fatherName).length >= 2} />
              </F>
              <F id="ep-cnic" label="CNIC number" hint="To change your CNIC, please contact support.">
                <In id="ep-cnic" value={data.cnicMasked ?? ""} onValue={() => undefined} disabled placeholder="00000-0000000-0" />
              </F>
              <F id="ep-dob" label="Date of birth" error={errs.dob}>
                <In id="ep-dob" type="date" max={new Date().toISOString().slice(0, 10)} min="1900-01-01" value={d.dob} onValue={(v) => set("dob", v)} error={errs.dob} />
              </F>
            </Grid>
          </div>
        }
      />

      {/* 2. Contact Details & Address */}
      <Card
        {...card("contact")}
        onSave={() =>
          run(
            {
              province: d.province,
              city: cityFromDistrict(d.province, d.district) || data.city,
              enrolment: { district: d.district, address: t(d.address) },
              // WhatsApp sirf badla ho to bhejo
              ...(() => {
                const wa = normMobile(d.sameWhatsapp ? data.phone ?? "" : d.whatsapp);
                return wa && wa !== normMobile(data.whatsapp ?? "") ? { whatsapp: wa } : {};
              })(),
            },
            () => ({
              whatsapp: !d.sameWhatsapp && !MOBILE_RE.test(normMobile(d.whatsapp)) ? "Enter a valid WhatsApp number, like 0300 1234567." : "",
              province: !d.province ? "Choose your province." : "",
              district: !d.district ? "Choose your district." : "",
              address: t(d.address).length < 5 ? "Enter your complete current address." : "",
            })
          )
        }
        view={
          <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
            <V label="Personal mobile number">{fmtMobile(data.phone)}</V>
            <V label="WhatsApp number">{fmtMobile(data.whatsapp)}</V>
            <V label="Email (Gmail)">{data.email}</V>
            <V label="District">{[...new Set([e.district, provinceLabel(data.province)].filter(Boolean))].join(", ")}</V>
            <V label="Complete current address" wide>
              {e.address}
            </V>
          </dl>
        }
        edit={
          <div className="space-y-3.5">
            <Grid>
              <F id="ep-phone" label="Personal mobile number" hint="To change your mobile number, please contact support.">
                <In id="ep-phone" value={fmtMobile(data.phone)} onValue={() => undefined} disabled icon={faPhone} placeholder="03XX XXXXXXX" />
              </F>
              <F
                id="ep-whatsapp"
                label="WhatsApp number"
                error={errs.whatsapp}
                aside={
                  data.phone ? (
                    <label className="inline-flex shrink-0 cursor-pointer select-none items-center gap-1.5 whitespace-nowrap text-[12px] font-semibold text-ink sm:gap-2 sm:text-[12.5px]">
                      <span className="relative inline-flex">
                        <input type="checkbox" checked={d.sameWhatsapp} onChange={(ev) => set("sameWhatsapp", ev.target.checked)} className="peer sr-only" />
                        <span className="h-5 w-9 rounded-full bg-neutral-300 transition-colors peer-checked:bg-brand-500 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-500/25" />
                        <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
                      </span>
                      Same as personal number
                    </label>
                  ) : undefined
                }
              >
                <In
                  id="ep-whatsapp"
                  type="tel"
                  inputMode="tel"
                  placeholder="03XX XXXXXXX"
                  value={d.sameWhatsapp ? fmtMobile(data.phone) : d.whatsapp}
                  onValue={(v) => set("whatsapp", fmtMobile(v))}
                  disabled={d.sameWhatsapp}
                  error={errs.whatsapp}
                  ok={!d.sameWhatsapp && MOBILE_RE.test(normMobile(d.whatsapp))}
                  lead={<WhatsAppIcon className="h-[18px] w-[18px] text-[#25D366]" />}
                />
              </F>
              <F id="ep-email" label="Email (Gmail)" hint="To change your email, please contact support.">
                <In id="ep-email" value={data.email ?? ""} onValue={() => undefined} disabled icon={faEnvelope} placeholder="name@gmail.com" />
              </F>
            </Grid>
            <div className="grid gap-x-3 gap-y-3.5 sm:grid-cols-2 sm:gap-x-4 xl:grid-cols-4">
              <F id="ep-province" label="Province" error={errs.province}>
                <Dropdown
                  id="ep-province"
                  value={PROVINCES.find((p) => p.value === d.province)?.label ?? ""}
                  onChange={(l) => setD((p) => ({ ...p, province: provinceValue(l), district: "" }))}
                  options={PROVINCE_LABELS}
                  placeholder="Select"
                  error={errs.province}
                />
              </F>
              <F id="ep-district" label="District" error={errs.district}>
                <Dropdown id="ep-district" value={d.district} onChange={(v) => set("district", v)} options={districtsOf(d.province)} disabled={!d.province} placeholder="Select district" error={errs.district} />
              </F>
              <F id="ep-address" label="Complete current address" error={errs.address} wide>
                <In id="ep-address" placeholder="House, street, area, city" value={d.address} onValue={(v) => set("address", v)} maxLength={250} error={errs.address} />
              </F>
            </div>
          </div>
        }
      />

      {/* 3. Educational Qualification */}
      <Card
        {...card("education")}
        onSave={() =>
          run({ enrolment: { qualification: { level: d.qualLevel, subject: t(d.qualSubject), year: d.qualYear } } }, () => ({
            qualLevel: !d.qualLevel ? "Choose your highest qualification." : "",
            qualYear: !/^(19|20)\d{2}$/.test(d.qualYear) || +d.qualYear > THIS_YEAR ? "Enter the year you passed, like 2018." : "",
          }))
        }
        view={
          <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-3">
            <V label="Highest qualification">{e.qualification?.level}</V>
            <V label="Major subjects">{e.qualification?.subject}</V>
            <V label="Passing year">{e.qualification?.year}</V>
          </dl>
        }
        edit={
          <Grid>
            <F id="ep-qual" label="Highest qualification" error={errs.qualLevel}>
              <Dropdown id="ep-qual" value={d.qualLevel} onChange={(v) => setD((p) => ({ ...p, qualLevel: v, qualSubject: "" }))} options={QUALIFICATIONS.map((q) => q.level)} placeholder="Select" error={errs.qualLevel} />
            </F>
            <F id="ep-subject" label="Major subjects">
              <Combo id="ep-subject" value={d.qualSubject} onChange={(v) => set("qualSubject", v)} options={subjects} placeholder="e.g. Civil Technology" />
            </F>
            <F id="ep-year" label="Passing year" error={errs.qualYear}>
              <In id="ep-year" inputMode="numeric" placeholder="e.g. 2018" value={d.qualYear} onValue={(v) => set("qualYear", v.replace(/\D/g, "").slice(0, 4))} maxLength={4} error={errs.qualYear} />
            </F>
          </Grid>
        }
      />

      {/* 4. Business Information (optional) */}
      <Card
        {...card("business")}
        onSave={() => {
          const body: Record<string, unknown> = {
            enrolment: {
              business: {
                name: t(d.bName),
                establishedOn: d.bEstablished,
                yearsExperience: d.bYears,
                role: d.bRole,
                address: t(d.bAddress),
                workArea: t(d.bWorkArea),
                societies: d.bSocieties,
                // Purane form ke khane (agar the) mitne na payein
                email: b.email ?? "",
                phone: b.phone ?? "",
                officeAddress: b.officeAddress ?? "",
              },
            },
          };
          if (cfg?.businessName) body.businessName = t(d.bName);
          if (business) body.officeAddress = t(d.bAddress);
          if (cfg?.areas) body.areas = [t(d.bWorkArea), ...d.bSocieties].filter(Boolean).join(", ").slice(0, 300);
          return run(body, () => ({ bYears: d.bYears && !/^\d{1,2}$/.test(d.bYears) ? "Enter years as a number, like 5." : "" }));
        }}
        view={
          <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2 xl:grid-cols-3">
            <V label="Business name">{b.name}</V>
            <V label="Date of establishment">{fmtDate(b.establishedOn)}</V>
            <V label="Years of experience">{b.yearsExperience}</V>
            <V label="Your role">{b.role}</V>
            <V label="Business address">{b.address || b.officeAddress}</V>
            <V label="Business work area">{b.workArea}</V>
            <V label="Housing societies you work in" wide>
              {b.societies?.length ? <Chips list={b.societies} /> : ""}
            </V>
          </dl>
        }
        edit={
          <Grid>
            <F id="ep-bname" label="Business name">
              <In id="ep-bname" placeholder="e.g. ABC Estate" value={d.bName} onValue={(v) => set("bName", v)} maxLength={150} />
            </F>
            <F id="ep-best" label="Date of establishment">
              <In id="ep-best" type="date" max={new Date().toISOString().slice(0, 10)} value={d.bEstablished} onValue={(v) => set("bEstablished", v)} />
            </F>
            <F id="ep-byears" label="Years of experience" error={errs.bYears}>
              <In id="ep-byears" inputMode="numeric" placeholder="e.g. 5" value={d.bYears} onValue={(v) => set("bYears", v.replace(/\D/g, "").slice(0, 2))} maxLength={2} error={errs.bYears} />
            </F>
            <F id="ep-brole" label="Your role">
              <Dropdown id="ep-brole" value={d.bRole} onChange={(v) => set("bRole", v)} options={sortAZ(BUSINESS_ROLES)} placeholder="Select" />
            </F>
            <F id="ep-baddr" label="Business address">
              <In id="ep-baddr" placeholder="Office no., building, road" value={d.bAddress} onValue={(v) => set("bAddress", v)} maxLength={250} />
            </F>
            <F id="ep-barea" label="Business work area">
              <In id="ep-barea" placeholder="e.g. F-6, F-7, Faisal Town" value={d.bWorkArea} onValue={(v) => set("bWorkArea", v)} maxLength={250} />
            </F>
            <F id="ep-bsoc" label="Housing societies you work in" wide>
              <MultiSelect
                id="ep-bsoc"
                values={d.bSocieties}
                onChange={(v) => set("bSocieties", v)}
                options={[]}
                groups={topFirst([data.city, e.district ?? ""])}
                placeholder="e.g. Faisal Town, DHA, Bahria Town"
                allowOther
              />
            </F>
          </Grid>
        }
      />

      {/* 5. Professional Experience */}
      <Card
        {...card("experience")}
        onSave={() => {
          const body: Record<string, unknown> = { enrolment: { experience: experiencePayload(d.exp) } };
          const dealsIn = dealsInFromExperience(d.exp);
          if (cfg?.showDealsIn && dealsIn.length) body.dealsIn = dealsIn;
          return run(body, () => ({}));
        }}
        view={
          <div className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-3">
              {EXPERIENCE_GROUPS.map((g) => {
                const rows = Object.entries(savedExp[g.key]).filter(([, n]) => +n > 0);
                const total = experienceTotal(savedExp, g.key);
                return (
                  <div key={g.key} className="rounded-xl bg-neutral-50 px-3.5 py-3 ring-1 ring-black/[0.04]">
                    <p className="flex items-baseline justify-between gap-2">
                      <span className="text-[13.5px] font-bold text-ink">{g.label}</span>
                      <span className={`text-[13px] font-bold ${total ? "text-brand-700" : "text-neutral-400"}`}>{total}</span>
                    </p>
                    {rows.length ? (
                      <ul className="mt-1.5 space-y-0.5 text-[12.5px] text-neutral-700">
                        {rows.map(([type, n]) => (
                          <li key={type} className="flex justify-between gap-2">
                            <span className="min-w-0 truncate">{type}</span>
                            <span className="font-semibold">{n}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-[12.5px] text-neutral-400">Not added</p>
                    )}
                  </div>
                );
              })}
            </div>
            {legacyDeals.length > 0 && (
              <p className="text-[12.5px] text-neutral-600">
                <span className="font-semibold text-ink">From your earlier sign up:</span> {legacyDeals.map(([k, v]) => `${k.charAt(0).toUpperCase() + k.slice(1)}${v?.length ? ` (${v.join(", ")})` : ""}`).join(" · ")}
              </p>
            )}
          </div>
        }
        edit={<EnrolExperience value={d.exp} onChange={(v) => set("exp", v)} idPrefix="ep-exp" />}
      />

      {/* 6. Social Media Accounts (optional) */}
      <Card
        {...card("social")}
        onSave={() => {
          const body: Record<string, unknown> = { enrolment: { social: socialFromLinks(d.links) } };
          if (business) Object.assign(body, Object.fromEntries(Object.entries(socialFields(d.links)).map(([k, v]) => [k, v ?? ""])));
          return run(body, () => {
            const v: Record<string, string> = {};
            SOCIAL_FIELDS.forEach((f) => {
              const x = d.links[f.value]?.trim();
              if (x && !LINK_RE.test(x)) v[`link.${f.value}`] = "Remove spaces from the link.";
            });
            return v;
          });
        }}
        view={
          <div className="flex flex-wrap gap-2">
            {SOCIAL_FIELDS.filter((f) => savedLinks[f.value]).length === 0 && <p className="text-[14px] text-neutral-400">Not added</p>}
            {SOCIAL_FIELDS.filter((f) => savedLinks[f.value]).map((f) => (
              <a
                key={f.value}
                href={toUrl(savedLinks[f.value], f.value) ?? "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 max-w-full items-center gap-2 rounded-xl border border-neutral-200 px-3 text-[13px] font-semibold text-ink hover:border-ink"
              >
                <span className="flex shrink-0 gap-1">
                  {f.icons.map((ic) => (
                    <SocialBadge key={ic} platform={ic} size={18} />
                  ))}
                </span>
                <span className="truncate">{savedLinks[f.value]}</span>
              </a>
            ))}
          </div>
        }
        edit={
          <Grid>
            {SOCIAL_FIELDS.map((f) => (
              <F
                key={f.value}
                id={`ep-link-${f.value}`}
                label={f.label}
                error={errs[`link.${f.value}`]}
                badge={
                  <span className="flex items-center gap-1">
                    {f.icons.map((ic) => (
                      <SocialBadge key={ic} platform={ic} size={18} />
                    ))}
                  </span>
                }
              >
                <In
                  id={`ep-link-${f.value}`}
                  inputMode="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder={f.placeholder}
                  value={d.links[f.value]}
                  onValue={(v) => set("links", { ...d.links, [f.value]: v })}
                  maxLength={300}
                  error={errs[`link.${f.value}`]}
                />
              </F>
            ))}
          </Grid>
        }
      />

      {/* 7. Future Business Interests */}
      <Card
        {...card("interests")}
        onSave={() =>
          run(
            {
              enrolment: {
                interest: {
                  cities: d.iCities,
                  societies: d.iSocieties,
                  types: d.iTypes,
                  // Purane form ka budget (agar tha) mitne na paye
                  budget: e.interest?.budget ?? "",
                },
              },
            },
            () => ({
              iCities: !d.iCities.length ? "Choose at least one city." : "",
              iSocieties: !d.iSocieties.length ? "Choose or type at least one housing society." : "",
              iTypes: !d.iTypes.length ? "Choose or type at least one business interest." : "",
            })
          )
        }
        view={
          <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-3">
            <V label="City">{e.interest?.cities?.length ? <Chips list={e.interest.cities} /> : ""}</V>
            <V label="Housing societies">{e.interest?.societies?.length ? <Chips list={e.interest.societies} /> : ""}</V>
            <V label="Business interest type">{interestTypesOf(e).length ? <Chips list={interestTypesOf(e)} /> : ""}</V>
          </dl>
        }
        edit={
          <Grid>
            <F id="ep-icity" label="City" error={errs.iCities}>
              <MultiSelect id="ep-icity" values={d.iCities} onChange={(v) => set("iCities", v)} options={ALL_CITIES} placeholder="Select city" allowOther max={40} error={errs.iCities} />
            </F>
            <F id="ep-isoc" label="Housing societies" error={errs.iSocieties}>
              <MultiSelect
                id="ep-isoc"
                values={d.iSocieties}
                onChange={(v) => set("iSocieties", v)}
                options={[]}
                groups={topFirst(d.iCities)}
                placeholder="e.g. Faisal Town, DHA, Bahria Town"
                allowOther
                error={errs.iSocieties}
              />
            </F>
            <F id="ep-itypes" label="Business interest type" error={errs.iTypes} wide>
              <MultiSelect
                id="ep-itypes"
                values={d.iTypes}
                onChange={(v) => set("iTypes", v)}
                options={[]}
                groups={BUSINESS_INTEREST_GROUPS}
                placeholder="e.g. Plots, houses, rent, construction"
                allowOther
                max={20}
                error={errs.iTypes}
              />
            </F>
          </Grid>
        }
      />

    </div>
  );
}