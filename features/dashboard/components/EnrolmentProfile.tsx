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
// Registration forms (version 3: Form A / B / D) wale users: unhi ke form ke section, naam aur tarteeb
//   (Personal & Contact, Business, Social Media, Experience, Project Authorisation (Form D), Interests, Education (Form A)).
"use client";

import { useMemo, useState, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faEnvelope, faPen, faPhone, faPlus, faTrashCan } from "@fortawesome/free-solid-svg-icons";
import { PROVINCES, ROLE_FORMS, isBusinessRole, provinceLabel } from "@/lib/auth/role-fields";
import { isPublicRoleId } from "@/lib/auth/role-config";
import { ALL_CITIES, districtsOf } from "@/lib/constants/pakistan-locations";
import {
  BUSINESS_INTEREST_GROUPS,
  BUSINESS_ROLES,
  EXPERIENCE_GROUPS,
  QUALIFICATIONS,
  SOCIETIES_BY_CITY,
  sortAZ,
  subjectsOf,
} from "@/lib/constants/enrolment-options";
import { Combo, Dropdown, F, In, MultiSelect, StackedLabels } from "@/features/auth/components/enrolment/EnrolUI";
import EnrolExperience from "@/features/auth/components/enrolment/EnrolExperience";
import { SocialBadge } from "@/features/auth/components/enrolment/SocialIcons";
import { SOCIAL_RE, SocialAccounts, cleanSocial, type SocialRow } from "@/features/auth/components/enrolment/SocialAccounts";
import { ENROL_SECTIONS, REG_SECTIONS, partsOf, type RegSectionKey } from "@/features/auth/components/enrolment/types";
import {
  BUILD_PROJECT_STATUS,
  BUILD_TYPES,
  PROJECT_AUTHORISED_FOR,
  SERVICES_NEEDED,
  SITE_OFFICE_OPTIONS,
  FORM_E_DETAIL_KEYS,
  isNewFormId,
  regForm,
} from "@/lib/constants/registration-forms";
import {
  cityFromDistrict,
  dealsInFromExperience,
  experienceDraft,
  experiencePayload,
  experienceTotal,
  interestTypesOf,
  socialFields,
  toUrl,
  type SavedEnrolment,
} from "@/features/auth/components/enrolment/mapping";
import { Alert, WhatsAppIcon } from "@/features/auth/components/AuthUI";
import { PassportPhotoField } from "@/features/auth/components/enrolment/EnrolMedia";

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

/** Mile hue form steps ke andar har hisse ka apna naam (profile cards ke liye) */
const PART_INFO: Partial<Record<RegSectionKey, { title: string; text: string; tag: "Required" | "Optional" | "If applicable" }>> = {
  business: { title: "Business Information", text: "Your business details.", tag: "Optional" },
  social: { title: "Social Media Accounts", text: "Add links to the accounts you use for your business.", tag: "Optional" },
  interests: { title: "Future Business Interests", text: "Where and in what do you want to grow your business next?", tag: "Optional" },
  education: { title: "Educational Qualification", text: "Your highest completed qualification.", tag: "Optional" },
  services: { title: "Services Needed", text: "What do you want Season Marketing to do for you?", tag: "Required" },
};

type SectionId = "identity" | "contact" | "education" | "business" | "experience" | "social" | "interests" | "projects" | "services" | "property";
/** Card ka number, naam aur tarteeb (form ke hisaab se) */
interface CardMeta {
  n: number;
  title: string;
  text: string;
  optional?: boolean;
  order: number;
}
/** Card id -> form section number */
const SECTION_NO: Record<SectionId, number> = { identity: 0, contact: 1, education: 2, business: 3, experience: 4, social: 5, interests: 6, projects: 4, services: 6, property: 6 };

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
  meta,
}: {
  id: SectionId;
  meta: CardMeta;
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
  const { n, title, text, optional, order } = meta;
  return (
    <section id={`section-enrol-${id}`} style={{ order }} className="scroll-mt-24 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-neutral-100 px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[14px] font-bold text-white">{n}</span>
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold leading-tight text-ink sm:text-base">
              {title}
              {optional && <span className="ml-1 text-[12px] font-semibold text-neutral-500">(optional)</span>}
            </h2>
            <p className="line-clamp-1 text-[12.5px] text-neutral-600">{text}</p>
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

/** Checkbox jaise chips (Form C: What do you build?, Services Needed) */
function ToggleChips({ options, values, onChange }: { options: readonly string[]; values: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {options.map((opt) => {
        const on = values.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? values.filter((x) => x !== opt) : [...values, opt])}
            className={`flex min-h-11 items-center gap-3 border px-3.5 py-2 text-left text-[13.5px] font-semibold transition-colors duration-300 ${
              on ? "border-ink bg-ink text-white" : "border-[#8f8f8f] bg-white text-ink hover:border-brand-500"
            }`}
          >
            <span className={`flex h-4 w-4 shrink-0 items-center justify-center border ${on ? "border-brand-500 bg-brand-500" : "border-neutral-500"}`}>
              {on && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5 text-white" />}
            </span>
            {opt}
          </button>
        );
      })}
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
  /** Account type ke sawal (Owner ki property, Investor ka budget): user.profile.details */
  details?: Record<string, string>;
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
  // Registration forms (version 3): Form A / B / D
  const formId = e.version === 3 && isNewFormId(e.form) ? e.form : null;
  // Form E: Investor ke form me "Your Property" step nahi hota (form jaisa hi numbering)
  const regSecs = formId ? (formId === "E" && role !== "owner" ? REG_SECTIONS.E.filter((x) => x.key !== "property") : REG_SECTIONS[formId]) : null;
  /** Form E ke sawal (role-fields.ts se) */
  const detailFields = formId === "E" && cfg ? cfg.fields.filter((f) => (FORM_E_DETAIL_KEYS[role ?? "owner"] ?? []).includes(f.name)) : [];
  /** Card ka number / naam / tarteeb */
  const metaOf = (id: SectionId): CardMeta => {
    if (!regSecs || !formId) {
      const i = SECTION_NO[id === "projects" ? "experience" : id === "services" ? "interests" : id];
      const s = ENROL_SECTIONS[i];
      return { n: i + 1, title: s.title, text: s.text, optional: "optional" in s && s.optional, order: i * 2 };
    }
    // Investor: "About You" card interests wale step ke saath (form me bhi wahin poocha jata hai)
    if (id === "property" && role !== "owner") {
      const ii = Math.max(0, regSecs.findIndex((x) => partsOf(x).includes("interests")));
      return { n: ii + 1, title: "About You", text: "Who you are and your budget.", optional: true, order: ii * 4 - 1 };
    }
    const key: RegSectionKey = id === "identity" || id === "contact" ? "personal" : id === "projects" ? "experience" : (id as RegSectionKey);
    // Form me kuch steps mila diye gaye hain (Business + Social, Interests + Education, Services + Social):
    // profile par har card apne asal naam ke saath, usi step ke number par
    const inSec = (x: (typeof regSecs)[number]) => x.key === key || partsOf(x).includes(key) || (x.key === "socialServices" && (key === "social" || key === "services"));
    const i = Math.max(0, regSecs.findIndex(inSec));
    const found = regSecs[i];
    const merged = partsOf(found).length > 1 || found.key === "socialServices";
    // Form E (Investor / Owner) ka interests card apne naam se
    const info =
      formId === "E" && key === "interests"
        ? { title: role === "owner" ? "Also Looking to Buy?" : "What You Are Looking For", text: "Cities, housing societies and property types you want.", tag: "Optional" as const }
        : PART_INFO[key];
    const s = merged && info ? { ...found, ...info, tag: key === "business" ? found.tag : info.tag } : found;
    const sub = merged ? Math.max(0, key === "social" && found.key === "socialServices" ? 1 : partsOf(found).indexOf(key)) : 0;
    if (id === "identity") return { n: 1, title: formId === "B" ? "Owner / CEO – Personal Information" : formId === "C" ? "Owner / Director – Personal Information" : "Personal Information", text: "Write your details exactly as on your CNIC.", order: 0 };
    if (id === "contact") return { n: 1, title: formId === "B" || formId === "C" || formId === "D" ? "Contact" : "Contact & Address", text: "Your mobile and WhatsApp are used to send you leads.", order: 1 };
    if (id === "projects") return { n: i + 1, title: "Project Authorisation", text: "The project you are authorised to sell", order: i * 4 + 2 };
    return { n: i + 1, title: s.title, text: s.text, optional: s.tag === "Optional", order: i * 4 + sub };
  };
  /** Dashboard se badalne layak categories: isi form ki, aur isi account type (role) ki */
  /** Form B / C: company (head office + city); Form A / D: work area + societies */
  const isCompany = formId === "B" || formId === "C";
  /** Naye business forms (B / C / D): pata aur rabte business step me (personal me nahi) */
  const companyForm = formId === "B" || formId === "C" || formId === "D";
  const hasWorkArea = formId === "A" || formId === "D";
  const bNameLabel = formId === "A" ? "Business Name / Working Under" : formId === "B" ? "Company Name" : formId === "C" ? "Company / Society Name" : "Dealer / Firm Name";
  const bAddrLabel = formId === "A" ? "Business Address" : isCompany ? "Head Office Address" : "Office Address";
  const sameRoleCategories = formId ? regForm(formId).categories.filter((c) => c.role === data.role).map((c) => c.label) : [];
  const savedExp = useMemo(() => experienceDraft(e.experience), [e.experience]);
  // Social: wahi { platform, url } list jo form ne save ki (purane 4 khane wale bhi isi list me hote hain)
  const savedSocial = useMemo<SocialRow[]>(() => {
    const alias: Record<string, string> = { instagram_tiktok: "instagram", youtube_linkedin: "youtube" };
    return (e.social ?? []).map((r) => ({ platform: alias[r.platform] ?? r.platform, url: r.url }));
  }, [e.social]);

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
    category: e.category ?? "",
    bEstYear: b.establishedYear ?? "",
    bCity: b.city ?? "",
    bStaff: b.staff ?? "",
    projects: (e.projects ?? []).map((p) => ({
      name: p.name ?? "",
      developer: p.developer ?? "",
      code: p.code ?? "",
      authorisedFor: p.authorisedFor ?? [],
      unitsSold: p.unitsSold ?? "",
      salesStaff: p.salesStaff ?? "",
      siteOffice: p.siteOffice ?? "",
    })),
    otherProjects: e.otherProjects ?? [],
    buildTypes: e.buildTypes ?? [],
    mainProjects: (e.mainProjects ?? []).map((m) => ({ name: m.name ?? "", location: m.location ?? "", status: m.status ?? "" })),
    servicesNeeded: e.servicesNeeded ?? [],
    exp: savedExp,
    social: savedSocial,
    details: { ...(data.details ?? {}) } as Record<string, string>,
    /* Business forms (B / C / D): business ke rabte aur office ka pata */
    bContact: fmtMobile(b.phone ?? ""),
    bWhatsapp: fmtMobile(b.whatsapp ?? ""),
    bEmail: b.email ?? "",
    bPersonal: fmtMobile(b.personalPhone ?? ""),
    bProvince: b.province ?? "",
    bDistrict: b.district ?? "",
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
    // Registration form wale users ka version 3 hi rahe
    if (formId && body.enrolment && typeof body.enrolment === "object") body.enrolment = { ...(body.enrolment as object), version: 3 };
    const r = await onSave(body);
    setSaving(false);
    if (r.ok) setEditing(null);
    else setError(r.error ?? "Could not save your changes.");
  }

  const t = (x: string) => x.trim();
  const card = (id: SectionId) => ({
    id,
    meta: metaOf(id),
    editing: editing === id,
    onEdit: () => open(id),
    onCancel: cancel,
    saving,
    error: editing === id ? error : undefined,
  });
  const subjects = subjectsOf(d.qualLevel);
  const legacyDeals = Object.entries(e.deals ?? {});

  return (
    <div className="flex flex-col gap-5">
      {/* 1. Personal Information */}
      <Card
        {...card("identity")}
        onSave={() =>
          run({ name: t(d.name), enrolment: formId ? { fatherName: t(d.fatherName) } : { fatherName: t(d.fatherName), dob: d.dob } }, () => ({
            name: t(d.name).length < 2 ? "Enter your full name as on your CNIC." : "",
            fatherName: t(d.fatherName).length < 2 ? "Enter your father's name." : "",
            dob: !formId && !d.dob ? "Enter your date of birth." : "",
          }))
        }
        top={
          onPhoto &&
          formId !== "B" &&
          formId !== "C" && (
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
            {!formId && <V label="Date of birth">{fmtDate(e.dob)}</V>}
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
              {!formId && (
                <F id="ep-dob" label="Date of birth" error={errs.dob}>
                  <In id="ep-dob" type="date" max={new Date().toISOString().slice(0, 10)} min="1900-01-01" value={d.dob} onValue={(v) => set("dob", v)} error={errs.dob} />
                </F>
              )}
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
              // Business forms: pata Business card me hai, yahan sirf WhatsApp
              ...(companyForm
                ? {}
                : {
                    province: d.province,
                    city: cityFromDistrict(d.province, d.district) || data.city,
                    enrolment: { district: d.district, address: t(d.address) },
                  }),
              // WhatsApp sirf badla ho to bhejo
              ...(() => {
                const wa = normMobile(d.sameWhatsapp ? data.phone ?? "" : d.whatsapp);
                return wa && wa !== normMobile(data.whatsapp ?? "") ? { whatsapp: wa } : {};
              })(),
            },
            () => ({
              whatsapp: !d.sameWhatsapp && !MOBILE_RE.test(normMobile(d.whatsapp)) ? "Enter a valid WhatsApp number, like 0300 1234567." : "",
              province: !companyForm && !d.province ? "Choose your province." : "",
              district: !companyForm && !d.district ? "Choose your district." : "",
              address: !companyForm && t(d.address).length < 5 ? "Enter your complete current address." : "",
            })
          )
        }
        view={
          <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2">
            <V label="Personal mobile number">{fmtMobile(data.phone)}</V>
            <V label="WhatsApp number">{fmtMobile(data.whatsapp)}</V>
            <V label={companyForm ? "Personal email" : "Email (Gmail)"}>{data.email}</V>
            {!companyForm && (
              <>
                <V label="District">{[...new Set([e.district, provinceLabel(data.province)].filter(Boolean))].join(", ")}</V>
                <V label="Complete current address" wide>
                  {e.address}
                </V>
              </>
            )}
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
              <F id="ep-email" label={companyForm ? "Personal email" : "Email (Gmail)"} hint="To change your email, please contact support.">
                <In id="ep-email" value={data.email ?? ""} onValue={() => undefined} disabled icon={faEnvelope} placeholder="name@gmail.com" />
              </F>
            </Grid>
            {!companyForm && (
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
            )}
          </div>
        }
      />

      {/* 3. Educational Qualification (registration forms: sirf Form A) */}
      {(!formId || formId === "A") && (
      <Card
        {...card("education")}
        onSave={() =>
          // Qualification optional: level na ho to kuch nahi bhejte (purana data wahi rehta hai)
          run({ enrolment: d.qualLevel ? { qualification: { level: d.qualLevel, subject: t(d.qualSubject), year: d.qualYear } } : {} }, () => ({
            qualLevel: "",
            qualYear: (formId ? !!d.qualYear : true) && (!/^(19|20)\d{2}$/.test(d.qualYear) || +d.qualYear > THIS_YEAR) ? "Enter the year you passed, like 2018." : "",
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
      )}

      {/* 4. Business Information: registration forms (A / B / C / D), form jaisi hi tarteeb */}
      {formId && formId !== "E" && (
        <Card
          {...card("business")}
          onSave={() => {
            const yearOk = (y: string) => /^(19|20)\d{2}$/.test(y) && +y <= THIS_YEAR;
            const city = companyForm ? cityFromDistrict(d.bProvince, d.bDistrict) || d.bDistrict : b.city ?? "";
            const body: Record<string, unknown> = {
              enrolment: {
                business: {
                  ...b,
                  name: t(d.bName),
                  establishedYear: d.bEstYear,
                  staff: formId === "B" ? d.bStaff : b.staff ?? "",
                  role: d.bRole,
                  workArea: t(d.bWorkArea),
                  societies: d.bSocieties,
                  address: t(d.bAddress),
                  ...(companyForm
                    ? {
                        phone: normMobile(d.bContact),
                        whatsapp: normMobile(d.bWhatsapp),
                        email: t(d.bEmail).toLowerCase(),
                        personalPhone: d.bPersonal.trim() ? normMobile(d.bPersonal) : "",
                        province: d.bProvince,
                        district: d.bDistrict,
                        city,
                      }
                    : {}),
                },
                // Business forms: account ka pata bhi yahi (form bhi yahi save karta hai)
                ...(companyForm ? { district: d.bDistrict, address: t(d.bAddress) } : {}),
              },
            };
            if (companyForm) {
              body.province = d.bProvince;
              body.city = city || data.city;
            }
            if (cfg?.businessName) body.businessName = t(d.bName);
            if (business) body.officeAddress = t(d.bAddress);
            if (cfg?.areas) body.areas = [t(d.bWorkArea), ...d.bSocieties].filter(Boolean).join(", ").slice(0, 300) || (companyForm ? city : "");
            return run(body, () => ({
              bEstYear: (isCompany || d.bEstYear) && !yearOk(d.bEstYear) ? "Enter a year like 2018." : "",
              bName:
                formId !== "A" && t(d.bName).length < 2
                  ? formId === "B"
                    ? "Enter your company name."
                    : formId === "C"
                      ? "Enter your company or society name."
                      : "Enter your dealer or firm name."
                  : "",
              bContact: companyForm && !MOBILE_RE.test(normMobile(d.bContact)) ? "Enter your business number, like 0300 1234567." : "",
              bWhatsapp: companyForm && !MOBILE_RE.test(normMobile(d.bWhatsapp)) ? "Enter your business WhatsApp number." : "",
              bEmail: companyForm && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t(d.bEmail)) ? "Enter a valid business email." : "",
              bPersonal: companyForm && d.bPersonal.trim() && !MOBILE_RE.test(normMobile(d.bPersonal)) ? "Enter a valid mobile number, or leave it empty." : "",
              bProvince: companyForm && !d.bProvince ? "Choose the province of your office." : "",
              bDistrict: companyForm && !d.bDistrict ? "Choose the district of your office." : "",
              bAddress: companyForm && t(d.bAddress).length < 5 ? "Enter your complete business address." : "",
            }));
          }}
          view={
            <div className="space-y-5">
              <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2 xl:grid-cols-3">
                <V label="Category">{e.category}</V>
                <V label={bNameLabel}>{b.name}</V>
                <V label="Established Since (Year)">{b.establishedYear || (b.establishedOn ? fmtDate(b.establishedOn) : "")}</V>
                {formId === "B" && <V label="Number of Agents / Staff">{b.staff}</V>}
                <V label="Your Role">{b.role}</V>
                <V label="Areas You Cover">{b.workArea}</V>
                <V label="Societies You Deal In">{b.societies?.length ? <Chips list={b.societies} /> : ""}</V>
                {!companyForm && <V label={bAddrLabel}>{b.address || b.officeAddress}</V>}
              </dl>
              {companyForm && (
                <div>
                  <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.08em] text-neutral-500">Business contact &amp; address</p>
                  <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2 xl:grid-cols-4">
                    <V label="Business number">{fmtMobile(b.phone)}</V>
                    <V label="Business WhatsApp">{fmtMobile(b.whatsapp)}</V>
                    <V label="Business email">{b.email}</V>
                    <V label="Personal number">{fmtMobile(b.personalPhone)}</V>
                    <V label="District">{[...new Set([b.district || b.city, provinceLabel(b.province ?? "")].filter(Boolean))].join(", ")}</V>
                    <V label="Complete business address" wide>
                      {b.address || b.officeAddress}
                    </V>
                  </dl>
                </div>
              )}
            </div>
          }
          edit={
            <div className="space-y-4">
              <div className="grid gap-x-3 gap-y-3.5 sm:grid-cols-2 sm:gap-x-4 xl:grid-cols-3">
                <F id="ep-bname" label={bNameLabel} error={errs.bName}>
                  <In
                    id="ep-bname"
                    placeholder={formId === "A" ? "Your business, or the dealer you work under" : formId === "D" ? "Name used with the developer" : "Registered name"}
                    value={d.bName}
                    onValue={(v) => set("bName", v)}
                    maxLength={150}
                    error={errs.bName}
                  />
                </F>
                <F id="ep-byear" label="Established Since (Year)" error={errs.bEstYear}>
                  <In id="ep-byear" inputMode="numeric" placeholder="e.g. 2015" value={d.bEstYear} onValue={(v) => set("bEstYear", v.replace(/\D/g, "").slice(0, 4))} maxLength={4} error={errs.bEstYear} />
                </F>
                {formId === "B" && (
                  <F id="ep-bstaff" label="Number of Agents / Staff">
                    <In id="ep-bstaff" inputMode="numeric" placeholder="e.g. 12" value={d.bStaff} onValue={(v) => set("bStaff", v.replace(/\D/g, "").slice(0, 6))} maxLength={6} />
                  </F>
                )}
                <F id="ep-brole" label="Your Role">
                  <Dropdown id="ep-brole" value={d.bRole} onChange={(v) => set("bRole", v)} options={[...BUSINESS_ROLES]} placeholder="Select your role" />
                </F>
                <F id="ep-barea" label="Areas You Cover">
                  <MultiSelect
                    id="ep-barea"
                    values={d.bWorkArea.split(",").map((x) => x.trim()).filter(Boolean)}
                    onChange={(v) => set("bWorkArea", v.join(", ").slice(0, 250))}
                    options={ALL_CITIES}
                    placeholder="Select cities or type areas"
                    allowOther
                    max={20}
                  />
                </F>
                <F id="ep-bsoc" label="Societies You Deal In">
                  <MultiSelect id="ep-bsoc" values={d.bSocieties} onChange={(v) => set("bSocieties", v)} options={[]} groups={topFirst([data.city, d.bDistrict, e.district ?? ""])} placeholder="Select or type societies" allowOther />
                </F>
                {!companyForm && (
                  <F id="ep-baddr" label={bAddrLabel} error={errs.bAddress}>
                    <In id="ep-baddr" placeholder="Office no., building, road" value={d.bAddress} onValue={(v) => set("bAddress", v)} maxLength={250} error={errs.bAddress} />
                  </F>
                )}
              </div>
              {companyForm && (
                <>
                  <div className="grid gap-x-3 gap-y-3.5 sm:grid-cols-2 sm:gap-x-4 xl:grid-cols-4">
                    <F id="ep-bcontact" label="Business Number" error={errs.bContact}>
                      <In id="ep-bcontact" type="tel" inputMode="tel" placeholder="03XX XXXXXXX" value={d.bContact} onValue={(v) => set("bContact", fmtMobile(v))} error={errs.bContact} />
                    </F>
                    <F id="ep-bwa" label="Business WhatsApp" error={errs.bWhatsapp}>
                      <In id="ep-bwa" type="tel" inputMode="tel" placeholder="03XX XXXXXXX" value={d.bWhatsapp} onValue={(v) => set("bWhatsapp", fmtMobile(v))} error={errs.bWhatsapp} />
                    </F>
                    <F id="ep-bemail" label="Business Email" error={errs.bEmail}>
                      <In id="ep-bemail" type="email" inputMode="email" placeholder="name@business.com" value={d.bEmail} onValue={(v) => set("bEmail", v)} maxLength={254} error={errs.bEmail} />
                    </F>
                    <F id="ep-bpersonal" label="Personal Number" badge={<span className="rounded-full bg-neutral-100 px-2 py-px text-[11px] font-semibold text-neutral-600 ring-1 ring-neutral-200">Optional</span>} error={errs.bPersonal}>
                      <In id="ep-bpersonal" type="tel" inputMode="tel" placeholder="03XX XXXXXXX" value={d.bPersonal} onValue={(v) => set("bPersonal", fmtMobile(v))} error={errs.bPersonal} />
                    </F>
                  </div>
                  <div className="grid gap-x-3 gap-y-3.5 sm:grid-cols-2 sm:gap-x-4 xl:grid-cols-3">
                    <F id="ep-bprov" label="Province" error={errs.bProvince}>
                      <Dropdown
                        id="ep-bprov"
                        value={PROVINCES.find((p) => p.value === d.bProvince)?.label ?? ""}
                        onChange={(l) => setD((p) => ({ ...p, bProvince: provinceValue(l), bDistrict: "" }))}
                        options={PROVINCE_LABELS}
                        placeholder="Select"
                        error={errs.bProvince}
                      />
                    </F>
                    <F id="ep-bdist" label="District" error={errs.bDistrict}>
                      <Dropdown id="ep-bdist" value={d.bDistrict} onChange={(v) => set("bDistrict", v)} options={districtsOf(d.bProvince)} disabled={!d.bProvince} placeholder="Select district" error={errs.bDistrict} />
                    </F>
                    <F id="ep-baddr" label="Complete Business Address" error={errs.bAddress}>
                      <In id="ep-baddr" placeholder="Office no., building, road, area" value={d.bAddress} onValue={(v) => set("bAddress", v)} maxLength={250} error={errs.bAddress} />
                    </F>
                  </div>
                </>
              )}
            </div>
          }
        />
      )}

      {/* 4b. Project Authorisation (Form D) */}
      {formId === "D" && (
        <Card
          {...card("projects")}
          onSave={() =>
            run(
              {
                enrolment: {
                  projects: d.projects.filter((p) => t(p.name) || t(p.developer) || t(p.code)).map((p) => ({
                    name: t(p.name),
                    developer: t(p.developer),
                    code: t(p.code),
                    authorisedFor: p.authorisedFor,
                    unitsSold: p.unitsSold,
                    salesStaff: p.salesStaff,
                    siteOffice: p.siteOffice,
                  })),
                  otherProjects: d.otherProjects,
                },
              },
              () => {
                const v: Record<string, string> = {};
                // Naye dealer ka project nahi bhi ho sakta: khali row chhor do
                d.projects.forEach((p, i) => {
                  if (!t(p.name) && !t(p.developer) && !t(p.code)) return;
                  if (t(p.name).length < 2) v[`p${i}.name`] = "Enter the project or society name.";
                  if (t(p.developer).length < 2) v[`p${i}.developer`] = "Enter the developer name.";
                });
                return v;
              }
            )
          }
          view={
            <div className="space-y-3">
              {(e.projects ?? []).length === 0 && <p className="text-[14px] text-neutral-600">No project yet. That is fine, add one here when you get it.</p>}
              {(e.projects ?? []).map((p, i) => (
                <dl key={i} className="grid gap-x-6 gap-y-3 rounded-xl bg-neutral-50 px-4 py-3.5 ring-1 ring-black/[0.04] sm:grid-cols-2 xl:grid-cols-3">
                  <V label="Project / Society Name">{p.name}</V>
                  <V label="Developer Name">{p.developer}</V>
                  <V label="Dealer Code (If Any)">{p.code}</V>
                  <V label="Authorised for">{p.authorisedFor?.length ? <Chips list={p.authorisedFor} /> : ""}</V>
                  <V label="Units / Files Sold in This Project">{p.unitsSold}</V>
                  <V label="Sales Staff">{p.salesStaff}</V>
                  <V label="Site Office in the Project?">{p.siteOffice}</V>
                </dl>
              ))}
              <dl>
                <V label="Other Projects You Are Authorised For">{e.otherProjects?.length ? <Chips list={e.otherProjects} /> : ""}</V>
              </dl>
            </div>
          }
          edit={
            <div className="space-y-5">
              {errs.projects && <Alert>{errs.projects}</Alert>}
              {d.projects.map((p, i) => {
                const up = (patch: Partial<typeof p>) => {
                  setD((x) => ({ ...x, projects: x.projects.map((y, j) => (j === i ? { ...y, ...patch } : y)) }));
                  Object.keys(patch).forEach((k) => errs[`p${i}.${k}`] && setErrs((z) => ({ ...z, [`p${i}.${k}`]: "" })));
                };
                return (
                  <div key={i} className={i > 0 ? "border-t border-dashed border-neutral-300 pt-5" : ""}>
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-[13.5px] font-bold text-ink">Authorised project {i + 1}</p>
                      {d.projects.length > 0 && (
                        <button type="button" onClick={() => setD((x) => ({ ...x, projects: x.projects.filter((_, j) => j !== i) }))} className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-red-700 hover:underline">
                          <FontAwesomeIcon icon={faTrashCan} className="h-3 w-3" /> Remove
                        </button>
                      )}
                    </div>
                    <div className="space-y-4">
                      <Grid>
                        <F id={`ep-p${i}-name`} label="Project / Society Name" error={errs[`p${i}.name`]}>
                          <In id={`ep-p${i}-name`} placeholder="e.g. Faisal Town Phase 2" value={p.name} onValue={(v) => up({ name: v })} maxLength={150} error={errs[`p${i}.name`]} />
                        </F>
                        <F id={`ep-p${i}-dev`} label="Developer Name" error={errs[`p${i}.developer`]}>
                          <In id={`ep-p${i}-dev`} placeholder="Company that authorised you" value={p.developer} onValue={(v) => up({ developer: v })} maxLength={150} error={errs[`p${i}.developer`]} />
                        </F>
                        <F id={`ep-p${i}-code`} label="Dealer Code (If Any)">
                          <In id={`ep-p${i}-code`} placeholder="Code given by the developer" value={p.code} onValue={(v) => up({ code: v })} maxLength={60} />
                        </F>
                        <F id={`ep-p${i}-units`} label="Units / Files Sold in This Project" error={errs[`p${i}.unitsSold`]}>
                          <In id={`ep-p${i}-units`} inputMode="numeric" placeholder="e.g. 85" value={p.unitsSold} onValue={(v) => up({ unitsSold: v.replace(/\D/g, "").slice(0, 6) })} maxLength={6} error={errs[`p${i}.unitsSold`]} />
                        </F>
                        <F id={`ep-p${i}-staff`} label="Sales Staff">
                          <In id={`ep-p${i}-staff`} inputMode="numeric" placeholder="e.g. 6" value={p.salesStaff} onValue={(v) => up({ salesStaff: v.replace(/\D/g, "").slice(0, 5) })} maxLength={5} />
                        </F>
                        <F id={`ep-p${i}-site`} label="Site Office in the Project?">
                          <Dropdown id={`ep-p${i}-site`} value={p.siteOffice} onChange={(v) => up({ siteOffice: v })} options={[...SITE_OFFICE_OPTIONS]} placeholder="Select" />
                        </F>
                      </Grid>
                      <div>
                        <p className="mb-2 px-0.5 text-[13px] font-semibold text-ink">Authorised for</p>
                        <div className="flex flex-wrap gap-2">
                          {PROJECT_AUTHORISED_FOR.map((opt) => {
                            const on = p.authorisedFor.includes(opt);
                            return (
                              <button
                                key={opt}
                                type="button"
                                aria-pressed={on}
                                onClick={() => up({ authorisedFor: on ? p.authorisedFor.filter((x) => x !== opt) : [...p.authorisedFor, opt] })}
                                className={`inline-flex h-9 items-center gap-2 border px-3 text-[13px] font-semibold transition-colors ${on ? "border-ink bg-ink text-white" : "border-[#8f8f8f] bg-white text-ink hover:border-brand-500"}`}
                              >
                                <span className={`flex h-3.5 w-3.5 items-center justify-center border ${on ? "border-brand-500 bg-brand-500" : "border-neutral-500"}`}>
                                  {on && <FontAwesomeIcon icon={faCheck} className="h-2 w-2 text-white" />}
                                </span>
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {d.projects.length < 10 && (
                <button
                  type="button"
                  onClick={() => setD((x) => ({ ...x, projects: [...x.projects, { name: "", developer: "", code: "", authorisedFor: [], unitsSold: "", salesStaff: "", siteOffice: "" }] }))}
                  className="inline-flex h-10 items-center gap-2 border border-dashed border-ink px-4 text-[13.5px] font-bold text-ink hover:bg-white"
                >
                  <FontAwesomeIcon icon={faPlus} className="h-3 w-3" /> {d.projects.length ? "Add another authorised project" : "Add an authorised project"}
                </button>
              )}
              <F id="ep-otherproj" label="Other Projects You Are Authorised For">
                <MultiSelect id="ep-otherproj" values={d.otherProjects} onChange={(v) => set("otherProjects", v)} options={[]} groups={allSocieties} placeholder="e.g. Capital Smart City, Blue World City" allowOther max={30} />
              </F>
            </div>
          }
        />
      )}

      {/* 4. Business Information (purana form, optional) */}
      {!formId && (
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
      )}

      {/* 5. Professional Experience: Form C (What do you build? + Your Main Projects) */}
      {formId === "C" && (
        <Card
          {...card("experience")}
          onSave={() =>
            run(
              {
                enrolment: {
                  buildTypes: d.buildTypes,
                  mainProjects: d.mainProjects.filter((m) => t(m.name)).map((m) => ({ name: t(m.name), location: t(m.location), status: m.status })),
                },
              },
              () => {
                const v: Record<string, string> = {};
                if (!d.buildTypes.length) v.buildTypes = "Choose at least one thing you build.";
                // "Your Main Projects" ab optional hai
                d.mainProjects.forEach((m, i) => {
                  if ((t(m.location) || m.status) && t(m.name).length < 2) v[`m${i}.name`] = "Enter the project name.";
                });
                return v;
              }
            )
          }
          view={
            <div className="space-y-4">
              <dl>
                <V label="What do you build?">{e.buildTypes?.length ? <Chips list={e.buildTypes} /> : ""}</V>
              </dl>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-neutral-500">Your Main Projects</p>
                {(e.mainProjects ?? []).length ? (
                  <div className="mt-2 overflow-hidden rounded-xl ring-1 ring-black/[0.06]">
                    <table className="w-full text-left text-[13.5px]">
                      <thead className="bg-neutral-50 text-[11.5px] font-bold uppercase tracking-[0.06em] text-neutral-600">
                        <tr>
                          <th className="px-3.5 py-2.5">Project Name</th>
                          <th className="px-3.5 py-2.5">Location</th>
                          <th className="px-3.5 py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {(e.mainProjects ?? []).map((m, i) => (
                          <tr key={i}>
                            <td className="px-3.5 py-2.5 font-semibold text-ink">{m.name}</td>
                            <td className="px-3.5 py-2.5 text-neutral-700">{m.location || "Not added"}</td>
                            <td className="px-3.5 py-2.5 text-neutral-700">{m.status || "Not added"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="mt-1 text-[14px] text-neutral-500">Not added</p>
                )}
              </div>
            </div>
          }
          edit={
            <div className="space-y-6">
              <div>
                <p className="mb-2 text-[13px] font-semibold text-ink">What do you build?</p>
                <ToggleChips options={BUILD_TYPES} values={d.buildTypes} onChange={(v) => set("buildTypes", v)} />
                {errs.buildTypes && <p className="mt-1.5 text-[12.5px] font-medium text-red-700">{errs.buildTypes}</p>}
              </div>
              <div>
                <p className="mb-2 text-[13px] font-semibold text-ink">Your Main Projects</p>
                {errs.mainProjects && <Alert>{errs.mainProjects}</Alert>}
                <div className="space-y-3">
                  {d.mainProjects.map((m, i) => {
                    const up = (patch: Partial<typeof m>) => {
                      setD((x) => ({ ...x, mainProjects: x.mainProjects.map((y, j) => (j === i ? { ...y, ...patch } : y)) }));
                      if (errs[`m${i}.name`]) setErrs((z) => ({ ...z, [`m${i}.name`]: "" }));
                    };
                    return (
                      <div key={i} className="grid gap-3 border-b border-dashed border-neutral-300 pb-3 sm:grid-cols-[1.25fr_1fr_1.15fr_auto] sm:items-start">
                        <F id={`ep-m${i}-name`} label="Project Name" error={errs[`m${i}.name`]}>
                          <In id={`ep-m${i}-name`} placeholder="Project name" value={m.name} onValue={(v) => up({ name: v })} maxLength={150} error={errs[`m${i}.name`]} />
                        </F>
                        <F id={`ep-m${i}-loc`} label="Location">
                          <Combo id={`ep-m${i}-loc`} value={m.location} onChange={(v) => up({ location: v })} options={ALL_CITIES} placeholder="City / location" maxLength={150} />
                        </F>
                        <F id={`ep-m${i}-status`} label="Status">
                          <Dropdown id={`ep-m${i}-status`} value={m.status} onChange={(v) => up({ status: v })} options={[...BUILD_PROJECT_STATUS]} placeholder="Status" />
                        </F>
                        <button
                          type="button"
                          aria-label={`Remove project ${i + 1}`}
                          onClick={() => setD((x) => ({ ...x, mainProjects: x.mainProjects.filter((_, j) => j !== i) }))}
                          className="inline-flex h-9 items-center gap-1.5 self-end text-[12.5px] font-semibold text-neutral-500 hover:text-red-700 sm:mb-1.5"
                        >
                          <FontAwesomeIcon icon={faTrashCan} className="h-3.5 w-3.5" />
                          <span className="sm:sr-only">Remove</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
                {d.mainProjects.length < 20 && (
                  <button
                    type="button"
                    onClick={() => setD((x) => ({ ...x, mainProjects: [...x.mainProjects, { name: "", location: "", status: "" }] }))}
                    className="mt-3 inline-flex h-10 items-center gap-2 border border-dashed border-ink px-4 text-[13.5px] font-bold text-ink hover:bg-white"
                  >
                    <FontAwesomeIcon icon={faPlus} className="h-3 w-3" /> Add project
                  </button>
                )}
              </div>
            </div>
          }
        />
      )}

      {/* 5. Professional Experience (Form E: Investor / Owner me nahi) */}
      {formId !== "C" && formId !== "E" && (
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
      )}

      {/* 6. Social Media Accounts (optional, Form E me nahi) */}
      {formId !== "E" && (
      <Card
        {...card("social")}
        onSave={() => {
          const rows = cleanSocial(d.social);
          const body: Record<string, unknown> = { enrolment: { social: rows } };
          if (business) Object.assign(body, Object.fromEntries(Object.entries(socialFields(rows)).map(([k, v]) => [k, v ?? ""])));
          return run(body, () => {
            const v: Record<string, string> = {};
            rows.forEach((r, i) => {
              if (!SOCIAL_RE.test(r.url)) v[`social.${i}`] = "Remove spaces from the username or link.";
            });
            return v;
          });
        }}
        view={
          <div className="flex flex-wrap gap-2">
            {savedSocial.length === 0 && <p className="text-[14px] text-neutral-400">Not added</p>}
            {savedSocial.map((r, i) => (
              <a
                key={`${r.platform}-${i}`}
                href={toUrl(r.url, r.platform) ?? "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 max-w-full items-center gap-2 rounded-xl border border-neutral-200 px-3 text-[13px] font-semibold text-ink hover:border-ink"
              >
                <SocialBadge platform={r.platform} size={18} />
                <span className="truncate">{r.url}</span>
              </a>
            ))}
          </div>
        }
        edit={
          <SocialAccounts
            value={d.social}
            onChange={(rows) => set("social", rows)}
            errors={Object.fromEntries(Object.entries(errs).filter(([k, v]) => k.startsWith("social.") && v).map(([k, v]) => [Number(k.slice(7)), v]))}
          />
        }
      />
      )}

      {/* Form C: Services Needed */}
      {formId === "C" && (
        <Card
          {...card("services")}
          onSave={() => run({ enrolment: { servicesNeeded: d.servicesNeeded } }, () => ({ servicesNeeded: d.servicesNeeded.length ? "" : "Choose at least one service you need." }))}
          view={
            <dl>
              <V label="What do you want Season Marketing to do for you?">{e.servicesNeeded?.length ? <Chips list={e.servicesNeeded} /> : ""}</V>
            </dl>
          }
          edit={
            <div>
              <ToggleChips options={SERVICES_NEEDED} values={d.servicesNeeded} onChange={(v) => set("servicesNeeded", v)} />
              {errs.servicesNeeded && <p className="mt-1.5 text-[12.5px] font-medium text-red-700">{errs.servicesNeeded}</p>}
            </div>
          }
        />
      )}

      {/* Form E: Owner "Your Property" / Investor "About You" (account ke details) */}
      {formId === "E" && detailFields.length > 0 && (
        <Card
          {...card("property")}
          onSave={() =>
            run(
              // Baaki details (purane / admin wale) mitne na payen
              { details: { ...(data.details ?? {}), ...Object.fromEntries(detailFields.map((f) => [f.name, t(d.details[f.name] ?? "")])) } },
              () =>
                Object.fromEntries(
                  detailFields.map((f) => [
                    `rd.${f.name}`,
                    role === "owner" && f.required && !d.details[f.name] ? (f.name === "intent" ? "Choose sell, rent out, or both." : "Choose the type of your property.") : "",
                  ])
                )
            )
          }
          view={
            <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-2 xl:grid-cols-3">
              {detailFields.map((f) => (
                <V key={f.name} label={f.label}>
                  {data.details?.[f.name]}
                </V>
              ))}
            </dl>
          }
          edit={
            <div className="grid gap-x-3 gap-y-3.5 sm:grid-cols-2 sm:gap-x-4 xl:grid-cols-3">
              {detailFields.map((f) => {
                const id = `ep-rd-${f.name}`;
                const err = errs[`rd.${f.name}`];
                const onVal = (v: string) => {
                  setD((p) => ({ ...p, details: { ...p.details, [f.name]: v } }));
                  setErrs((x) => ({ ...x, [`rd.${f.name}`]: "" }));
                };
                return (
                  <F key={f.name} id={id} label={f.label} error={err}>
                    {f.type === "select" ? (
                      <Dropdown id={id} value={d.details[f.name] ?? ""} onChange={onVal} options={[...(f.options ?? [])]} placeholder="Select" error={err} />
                    ) : (
                      <In id={id} placeholder={f.placeholder} value={d.details[f.name] ?? ""} onValue={onVal} maxLength={f.max ?? 120} error={err} />
                    )}
                  </F>
                );
              })}
            </div>
          }
        />
      )}

      {/* 7. Future Business Interests (Form C me nahi) */}
      {formId !== "C" && (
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
              // Future interests ab optional hain
              iCities: "",
            })
          )
        }
        view={
          <dl className="grid gap-x-6 gap-y-3.5 sm:grid-cols-3">
            <V label="City">{e.interest?.cities?.length ? <Chips list={e.interest.cities} /> : ""}</V>
            <V label="Housing societies">{e.interest?.societies?.length ? <Chips list={e.interest.societies} /> : ""}</V>
            <V label={formId === "E" ? "Property type" : "Business interest type"}>{interestTypesOf(e).length ? <Chips list={interestTypesOf(e)} /> : ""}</V>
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
            <F id="ep-itypes" label={formId === "E" ? "Property type" : "Business interest type"} error={errs.iTypes} wide>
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
      )}

    </div>
  );
}