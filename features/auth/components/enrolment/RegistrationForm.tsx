// FILE PATH: features/auth/components/enrolment/RegistrationForm.tsx   (NEW)
//
// Season Marketing registration forms (PDF ke fields, naam aur placeholders bilkul wahi):
//   FORM A  Individual Agent            7 sections (Personal & Contact, Business, Social Media, Experience, Interests, Education, Declaration)
//   FORM B  Agency & Marketing Company  6 sections (Owner / CEO details, company, Social, Experience, Interests, Declaration)
//   FORM C  Builder & Developer         6 sections (Owner / Director details, company, Social, What you build + Main Projects, Services Needed, Declaration)
//   FORM D  Authorised Project Dealer   5 sections (+ Project Authorisation, "+ Add another authorised project")
//   FORM E  Investor & Property Owner   3 sections (Personal & Contact, What you are looking for, Declaration)
// - Jo category chuni (jaise "Sub-Dealer") wahi form ka naam: "Sub-Dealer Registration".
//   "Registering As" se form ke andar bhi badal sakte hain, data wahi rehta hai.
// - Dropdowns: WhatsApp "Same as personal number", District, Housing societies (city wise, A to Z, khud bhi likh sakte),
//   City (kai), Business interest type (poori list + khud likhna), Major subjects (likho ya chuno).
// - Har tabdeeli is device par khud save; "Save as draft" bhi.
// - Back / Save as draft / Next hamesha neeche chipke (mobile par bhi).
"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faArrowRight,
  faCheck,
  faCircleCheck,
  faCloud,
  faEnvelope,
  faFloppyDisk,
  faLock,
  faPaperPlane,
  faPhone,
  faPlus,
  faTrashCan,
  faTriangleExclamation,
  faWifi,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { Alert, PasswordRules, WhatsAppIcon, passwordOk, uploadDocument } from "@/features/auth/components/AuthUI";
import { PROVINCES, ROLE_FORMS } from "@/lib/auth/role-fields";
import { ALL_CITIES, districtsOf, provinceFromCnic } from "@/lib/constants/pakistan-locations";
import { BUSINESS_INTEREST_GROUPS, QUALIFICATIONS, SOCIAL_FIELDS, SOCIETIES_BY_CITY, sortAZ, subjectsOf } from "@/lib/constants/enrolment-options";
import {
  BUILD_PROJECT_STATUS,
  BUILD_TYPES,
  HELP_EMAIL,
  HELP_PHONE,
  PROJECT_AUTHORISED_FOR,
  SERVICES_NEEDED,
  SITE_OFFICE_OPTIONS,
  findCategory,
  regForm,
  type NewFormId,
} from "@/lib/constants/registration-forms";
import { Combo, Dropdown, F, In, MultiSelect, PasswordField, StackedLabels } from "./EnrolUI";
import { PassportPhotoField } from "./EnrolMedia";
import EnrolExperience from "./EnrolExperience";
import { SocialBadge } from "./SocialIcons";
import { dataUrlToFile } from "./imageTools";
import {
  EMPTY_DRAFT,
  EMPTY_MAIN_PROJECT,
  EMPTY_PROJECT,
  REG_SECTIONS,
  clearDraft,
  partsOf,
  saveDraft,
  type EnrolDraft,
  type MainProjectDraft,
  type ProjectDraft,
  type RegSection,
  type RegSectionKey,
} from "./types";
import { cityFromDistrict, dealsInFromExperience, experiencePayload, socialFields, socialFromLinks } from "./mapping";
import { SeasonMark } from "./IndividualEnrolment";

const MOBILE_RE = /^03\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CNIC_RE = /^\d{5}-\d{7}-\d$/;
const LINK_RE = /^[^\s<>"]{2,300}$/;
const THIS_YEAR = new Date().getFullYear();

const normMobile = (value: string) => {
  let s = value.replace(/[\s-]/g, "");
  if (s.startsWith("+92")) s = "0" + s.slice(3);
  else if (s.startsWith("92") && s.length === 12) s = "0" + s.slice(2);
  return s;
};
const fmtMobile = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  return d.length > 4 ? `${d.slice(0, 4)} ${d.slice(4)}` : d;
};
const fmtCnic = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 13);
  if (d.length <= 5) return d;
  if (d.length <= 12) return `${d.slice(0, 5)}-${d.slice(5)}`;
  return `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`;
};
const digits = (v: string, n: number) => v.replace(/\D/g, "").slice(0, n);
const yearOk = (v: string) => /^(19|20)\d{2}$/.test(v) && +v <= THIS_YEAR;

const PROVINCE_LABELS = sortAZ(PROVINCES.map((p) => p.label));
const provinceValue = (label: string) => PROVINCES.find((p) => p.label === label)?.value ?? "";
const provinceText = (value: string) => PROVINCES.find((p) => p.value === value)?.label ?? "";

type Errors = Record<string, string>;

/* ---------------- chhote parts ---------------- */

const TAG_CLS: Record<RegSection["tag"], string> = {
  Required: "border-ink bg-ink text-white",
  Optional: "border-neutral-400 bg-white text-neutral-800",
  "If applicable": "border-neutral-400 bg-white text-neutral-800",
};

function SectionHead({ n, s }: { n: number; s: RegSection }) {
  return (
    <div className="mb-5 flex items-start gap-3 border-b border-neutral-200 pb-4 sm:gap-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-ink font-display text-[15px] font-extrabold text-ink sm:h-10 sm:w-10">{n + 1}</span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 className="font-display text-[1.15rem] font-extrabold leading-tight tracking-tight text-ink sm:text-[1.4rem]">{s.title}</h2>
          <span className={`border px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] ${TAG_CLS[s.tag]}`}>{s.tag}</span>
        </div>
        <p className="mt-1 text-[13.5px] leading-snug text-neutral-800 sm:text-[14px]">{s.text}</p>
      </div>
    </div>
  );
}

/** Section ke andar chhota hissa (jaise "Contact & Address") */
/** Checkbox jaisa chip (Form C: What do you build?, Services Needed) */
function CheckChips({ id, options, values, onChange, error, label }: { id: string; options: readonly string[]; values: string[]; onChange: (v: string[]) => void; error?: string; label: string }) {
  return (
    <div id={id} role="group" aria-label={label} data-err={error ? "true" : undefined} tabIndex={-1} className="grid gap-2 outline-none sm:grid-cols-2 lg:grid-cols-3">
      {options.map((opt) => {
        const on = values.includes(opt);
        return (
          <button
            key={opt}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? values.filter((x) => x !== opt) : [...values, opt])}
            className={`flex min-h-12 items-center gap-3 border px-4 py-2.5 text-left text-[14px] font-semibold transition-colors duration-300 ${
              on ? "border-ink bg-ink text-white" : `${error ? "border-red-500" : "border-[#8f8f8f]"} bg-white text-ink hover:border-brand-500`
            }`}
          >
            <span className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center border ${on ? "border-brand-500 bg-brand-500" : "border-neutral-500"}`}>
              {on && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5 text-white" />}
            </span>
            {opt}
          </button>
        );
      })}
    </div>
  );
}

function SubHead({ title, text }: { title: string; text?: string }) {
  return (
    <div className="mb-3.5 mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 border-l-[3px] border-brand-500 pl-3">
      <h3 className="text-[15px] font-bold text-ink">{title}</h3>
      {text && <p className="text-[13px] text-neutral-700">{text}</p>}
    </div>
  );
}

const Grid = ({ cols = 2, children }: { cols?: 2 | 3; children: ReactNode }) => (
  <div className={`grid gap-x-4 gap-y-4 ${cols === 3 ? "sm:grid-cols-2 xl:grid-cols-3" : "sm:grid-cols-2"}`}>{children}</div>
);

/* ================================================================= */

export default function RegistrationForm({
  formId,
  category,
  initial,
  initialStep = 0,
  restored,
  onCategoryChange,
  onChangeForm,
}: {
  formId: NewFormId;
  /** Asal category, jaise "Sub-Dealer" (isi se role aur form ka naam) */
  category: string;
  initial?: EnrolDraft;
  initialStep?: number;
  restored?: boolean;
  /** "Registering As" badla (data wahi) */
  onCategoryChange: (label: string) => void;
  /** "Choose Your Registration Form" wali screen */
  onChangeForm: () => void;
}) {
  const router = useRouter();
  const topRef = useRef<HTMLDivElement>(null);
  const sections = REG_SECTIONS[formId];
  const LAST = sections.length - 1;
  const form = regForm(formId);
  const found = findCategory(category);
  const role = found?.category.role ?? form.categories[0].role;
  const cfg = ROLE_FORMS[role];
  // PDF: Form B aur C me profile picture nahi
  // Form E (Investor / Owner, chhota form) me bhi photo nahi
  const hasPhoto = formId !== "B" && formId !== "C" && formId !== "E";

  const [d, setD] = useState<EnrolDraft>(() => ({ ...EMPTY_DRAFT, ...(initial ?? {}), category }));
  const [step, setStep] = useState(Math.min(initialStep, LAST));
  const [reached, setReached] = useState(Math.min(initialStep, LAST));
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(restored ? Date.now() : null);
  const [savedFlash, setSavedFlash] = useState(false);
  const [online, setOnline] = useState(true);
  const [showRestored, setShowRestored] = useState(!!restored);
  const [upload, setUpload] = useState<{ done: number; total: number; failed: string[]; redirectTo: string } | null>(null);

  // Category bahar se badle (Registering As) to draft me bhi
  useEffect(() => setD((p) => (p.category === category ? p : { ...p, category })), [category]);

  /* ---------- auto save ---------- */
  const latest = useRef({ d, step, role });
  latest.current = { d, step, role };
  const persist = useCallback(() => {
    const { d: data, step: s, role: r } = latest.current;
    const ok = saveDraft({ role: r, step: s, data, savedAt: Date.now(), form: formId });
    if (ok) setSavedAt(Date.now());
    return ok;
  }, [formId]);

  useEffect(() => {
    const t = setTimeout(persist, 400);
    return () => clearTimeout(t);
  }, [d, step, role, persist]);
  useEffect(() => () => void persist(), [persist]);
  useEffect(() => {
    const onHide = () => persist();
    const net = () => setOnline(navigator.onLine);
    net();
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("online", net);
    window.addEventListener("offline", net);
    return () => {
      window.removeEventListener("pagehide", onHide);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("online", net);
      window.removeEventListener("offline", net);
    };
  }, [persist]);

  const saveNow = () => {
    if (persist()) {
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 2200);
    }
  };

  /* ---------- helpers ---------- */
  const set = <K extends keyof EnrolDraft>(key: K, value: EnrolDraft[K]) => {
    setD((p) => ({ ...p, [key]: value }));
    if (errors[key as string]) setErrors((p) => ({ ...p, [key as string]: "" }));
  };
  const txt = (key: keyof EnrolDraft) => (v: string) => set(key, v as never);
  const clearErr = (k: string) => errors[k] && setErrors((p) => ({ ...p, [k]: "" }));

  const setMainProject = (i: number, patch: Partial<MainProjectDraft>) => {
    setD((p) => ({ ...p, mainProjects: p.mainProjects.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));
    Object.keys(patch).forEach((k) => clearErr(`m${i}.${k}`));
    clearErr("mainProjects");
  };

  const setProject = (i: number, patch: Partial<ProjectDraft>) => {
    setD((p) => ({ ...p, projects: p.projects.map((x, j) => (j === i ? { ...x, ...patch } : x)) }));
    Object.keys(patch).forEach((k) => clearErr(`p${i}.${k}`));
  };

  const districts = useMemo(() => districtsOf(d.province), [d.province]);
  const subjects = useMemo(() => subjectsOf(d.qualLevel), [d.qualLevel]);
  const allSocieties = useMemo(
    () => Object.entries(SOCIETIES_BY_CITY).sort(([a], [b]) => a.localeCompare(b)).map(([label, options]) => ({ label, options })),
    []
  );
  const flatSocieties = useMemo(() => sortAZ([...new Set(Object.values(SOCIETIES_BY_CITY).flat())]), []);
  const firstFor = (cities: string[]) => {
    const top = allSocieties.filter((g) => cities.includes(g.label));
    return [...top, ...allSocieties.filter((g) => !cities.includes(g.label))];
  };
  const interestSocieties = useMemo(() => firstFor(d.iCities), [allSocieties, d.iCities]); // eslint-disable-line react-hooks/exhaustive-deps
  const businessSocieties = useMemo(() => firstFor([d.city, d.district, d.bCity].filter(Boolean)), [allSocieties, d.city, d.district, d.bCity]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- validation ---------- */
  function validate(i: number): Errors {
    const e: Errors = {};
    const parts = partsOf(sections[i]);
    const has = (k: RegSectionKey) => parts.includes(k);
    if (has("personal")) {
      if (d.name.trim().length < 2) e.name = "Enter your full name as on your CNIC.";
      if (d.fatherName.trim().length < 2) e.fatherName = "Enter your father's name.";
      if (!CNIC_RE.test(d.cnic)) e.cnic = "Enter your CNIC as 00000-0000000-0.";
      if (!MOBILE_RE.test(normMobile(d.phone))) e.phone = "Enter a valid mobile number, like 0300 1234567.";
      if (!d.sameWhatsapp && d.whatsapp.trim() && !MOBILE_RE.test(normMobile(d.whatsapp))) e.whatsapp = "Enter a valid WhatsApp number.";
      if (!EMAIL_RE.test(d.email.trim())) e.email = "Enter a valid email address.";
      if (!d.province) e.province = "Choose your province.";
      if (!d.district) e.district = "Choose your district.";
      if (d.address.trim().length < 5) e.address = "Enter your complete current address.";
    }
    if (has("business")) {
      if (!d.category) e.category = "Choose what you are registering as.";
      if (d.bEstYear && !yearOk(d.bEstYear)) e.bEstYear = "Enter a year like 2018.";
      if (formId === "B") {
        if (d.bName.trim().length < 2) e.bName = "Enter your company name.";
        if (!yearOk(d.bEstYear)) e.bEstYear = "Enter the year you started, like 2015.";
        if (d.bAddress.trim().length < 5) e.bAddress = "Enter your head office address.";
        if (!d.bCity) e.bCity = "Choose the city of your head office.";
      }
      if (formId === "C") {
        if (d.bName.trim().length < 2) e.bName = "Enter your company or society name.";
        if (!yearOk(d.bEstYear)) e.bEstYear = "Enter the year you started, like 2010.";
        if (d.bAddress.trim().length < 5) e.bAddress = "Enter your head office address.";
        if (!d.bCity) e.bCity = "Choose the city of your head office.";
      }
      if (formId === "D") {
        if (d.bName.trim().length < 2) e.bName = "Enter your dealer or firm name.";
        if (d.bAddress.trim().length < 5) e.bAddress = "Enter your office address.";
      }
    }
    if (has("social") || has("socialServices")) {
      SOCIAL_FIELDS.forEach((f) => {
        const v = d.links[f.value]?.trim();
        if (v && !LINK_RE.test(v)) e[`link.${f.value}`] = "Remove spaces from the link.";
      });
    }
    if (has("experience") && formId === "D") {
      d.projects.forEach((p, j) => {
        if (p.name.trim().length < 2) e[`p${j}.name`] = "Enter the project or society name.";
        if (p.developer.trim().length < 2) e[`p${j}.developer`] = "Enter the developer name.";
        if (!p.unitsSold) e[`p${j}.unitsSold`] = "Enter how many units or files you sold.";
      });
    }
    if (has("experience") && formId === "C") {
      if (!d.buildTypes.length) e.buildTypes = "Choose at least one thing you build.";
      const filled = d.mainProjects.filter((m) => m.name.trim() || m.location.trim() || m.status);
      if (!filled.length) e.mainProjects = "Add at least one of your main projects.";
      d.mainProjects.forEach((m, j) => {
        if ((m.location.trim() || m.status) && m.name.trim().length < 2) e[`m${j}.name`] = "Enter the project name.";
      });
      if (filled.length && !e.mainProjects && d.mainProjects[0] && !filled.some((m) => m.name.trim().length >= 2)) e["m0.name"] = "Enter the project name.";
    }
    if (has("services") || has("socialServices")) {
      if (!d.servicesNeeded.length) e.servicesNeeded = "Choose at least one service you need.";
    }
    if (has("interests")) {
      if (!d.iCities.length) e.iCities = "Choose at least one city.";
      if (!d.iSocieties.length) e.iSocieties = "Choose or type at least one housing society.";
      if (!d.iTypes.length) e.iTypes = "Choose or type at least one business interest.";
    }
    if (has("education")) {
      if (!d.qualLevel) e.qualLevel = "Choose your highest qualification.";
      if (d.qualYear && !yearOk(d.qualYear)) e.qualYear = "Enter the year you passed, like 2018.";
    }
    if (has("declaration")) {
      if (!d.agreeTruth) e.agreeTruth = "Please tick to confirm before you submit.";
      if (!passwordOk(password)) e.password = "Your password does not meet all the rules.";
      if (password !== confirm) e.confirm = "Passwords do not match.";
    }
    return e;
  }

  const goTo = (i: number) => {
    setStep(i);
    setReached((r) => Math.max(r, i));
    setFormError("");
    setErrors({});
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const showErrors = (e: Errors) => {
    setErrors(e);
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>('[aria-invalid="true"], [data-err="true"]');
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.focus?.({ preventScroll: true });
    });
  };

  /* ---------- submit ---------- */
  async function uploadAll(redirectTo: string) {
    const queue: { file: File; label: string }[] = [];
    if (hasPhoto && d.photo) queue.push({ file: dataUrlToFile(d.photo, "passport-photo.jpg"), label: "Profile picture" });
    const failed: string[] = [];
    setUpload({ done: 0, total: queue.length, failed, redirectTo });
    for (let i = 0; i < queue.length; i++) {
      const r = await uploadDocument("profile_photo", queue[i].file);
      if (!r.ok) failed.push(queue[i].label);
      setUpload({ done: i + 1, total: queue.length, failed: [...failed], redirectTo });
    }
    clearDraft();
    if (!failed.length) {
      router.push(redirectTo);
      router.refresh();
    }
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    const now = validate(step);
    if (Object.keys(now).length) return showErrors(now);
    if (step < LAST) return goTo(step + 1);
    for (let i = 0; i <= LAST; i++) {
      const e = validate(i);
      if (Object.keys(e).length) {
        goTo(i);
        setTimeout(() => showErrors(e), 50);
        return;
      }
    }

    setLoading(true);
    setFormError("");
    const t = (x: string) => x.trim() || undefined;
    const social = socialFromLinks(d.links);
    const dealsIn = dealsInFromExperience(d.exp);
    const city = d.city || cityFromDistrict(d.province, d.district);
    const projects =
      formId === "D"
        ? d.projects.map((p) => ({
            name: p.name.trim(),
            developer: p.developer.trim(),
            code: t(p.code),
            authorisedFor: p.authorisedFor.length ? p.authorisedFor : undefined,
            unitsSold: t(p.unitsSold),
            salesStaff: t(p.salesStaff),
            siteOffice: t(p.siteOffice),
          }))
        : undefined;

    const payload = {
      role,
      name: d.name.trim(),
      email: d.email.trim().toLowerCase(),
      phone: normMobile(d.phone),
      password,
      whatsapp: normMobile(d.sameWhatsapp || !d.whatsapp.trim() ? d.phone : d.whatsapp),
      cnic: d.cnic,
      province: d.province,
      city,
      businessName: cfg.businessName ? t(d.bName) : undefined,
      officeAddress: t(d.bAddress),
      areas: cfg.areas ? (formId === "C" ? t(d.bCity) : t([d.bWorkArea.trim(), ...d.bSocieties].filter(Boolean).join(", ").slice(0, 300))) : undefined,
      dealsIn: cfg.showDealsIn && dealsIn.length ? dealsIn : undefined,
      ...socialFields(d.links),
      // Declaration ka ek hi tick: sach, Code of Conduct, Terms / Privacy aur WhatsApp leads
      whatsappUpdates: d.agreeTruth,
      agreeTruth: d.agreeTruth,
      agreeConduct: d.agreeTruth,
      acceptTerms: d.agreeTruth,
      enrolment: {
        version: 3,
        form: formId,
        category: d.category,
        fatherName: d.fatherName.trim(),
        district: d.district,
        address: d.address.trim(),
        qualification: formId === "A" && d.qualLevel ? { level: d.qualLevel, subject: t(d.qualSubject), year: t(d.qualYear) } : undefined,
        business: {
          name: t(d.bName),
          establishedYear: t(d.bEstYear),
          address: t(d.bAddress),
          workArea: formId === "A" || formId === "D" ? t(d.bWorkArea) : undefined,
          societies: (formId === "A" || formId === "D") && d.bSocieties.length ? d.bSocieties : undefined,
          city: formId === "B" || formId === "C" ? t(d.bCity) : undefined,
          staff: formId === "B" ? t(d.bStaff) : undefined,
        },
        experience: formId === "C" || formId === "E" ? undefined : experiencePayload(d.exp),
        social: social.length ? social : undefined,
        interest: formId === "C" ? undefined : { cities: d.iCities, societies: d.iSocieties, types: d.iTypes },
        buildTypes: formId === "C" ? d.buildTypes : undefined,
        mainProjects:
          formId === "C"
            ? d.mainProjects
                .filter((m) => m.name.trim())
                .map((m) => ({ name: m.name.trim(), location: t(m.location), status: m.status || undefined }))
            : undefined,
        servicesNeeded: formId === "C" ? d.servicesNeeded : undefined,
        projects,
        otherProjects: formId === "D" && d.otherProjects.length ? d.otherProjects : undefined,
      },
    };

    try {
      const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        const fe: Errors = data.fieldErrors ?? {};
        const personal = sections.findIndex((s) => s.key === "personal");
        const where: Record<string, [number, string]> = {
          name: [personal, "name"],
          cnic: [personal, "cnic"],
          phone: [personal, "phone"],
          whatsapp: [personal, "whatsapp"],
          email: [personal, "email"],
          city: [personal, "district"],
          province: [personal, "province"],
          password: [LAST, "password"],
        };
        const first = Object.keys(fe).find((k) => where[k]);
        if (first) {
          const [sec, key] = where[first];
          goTo(sec);
          setTimeout(() => showErrors({ [key]: fe[first] }), 60);
        }
        setFormError(data.error || "We could not submit your enrollment. Please try again.");
        setLoading(false);
        return;
      }
      await uploadAll(data.data.redirectTo);
    } catch {
      setFormError(navigator.onLine ? "Network error. Please try again." : "You are offline. Your answers are saved. Please try again when the internet is back.");
      setLoading(false);
    }
  }

  /* ---------- submit ke baad ---------- */
  if (upload) {
    const finished = upload.done === upload.total;
    return (
      <div ref={topRef} className="mx-auto w-full max-w-xl border border-neutral-200 bg-white p-6 text-ink shadow-2xl sm:p-8">
        {!finished ? (
          <>
            <p className="text-lg font-bold">Enrollment submitted. Uploading your photo</p>
            <div className="mt-4 h-2 overflow-hidden bg-neutral-100">
              <div className="h-full bg-brand-500 transition-[width]" style={{ width: `${(upload.done / Math.max(1, upload.total)) * 100}%` }} />
            </div>
            <p className="mt-3 text-sm text-neutral-700">
              {upload.done} of {upload.total} done. Please keep this page open.
            </p>
          </>
        ) : upload.failed.length ? (
          <>
            <FontAwesomeIcon icon={faTriangleExclamation} className="h-6 w-6 text-amber-600" />
            <p className="mt-3 text-lg font-bold">Enrollment submitted, your photo did not upload</p>
            <p className="mt-1 text-sm text-neutral-700">Add it from My Profile.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/dashboard/profile" className="inline-flex h-11 items-center bg-brand-500 px-5 text-sm font-bold text-white">
                Add it now
              </Link>
              <Link href={upload.redirectTo} className="inline-flex h-11 items-center border border-neutral-400 px-5 text-sm font-bold">
                Go to dashboard
              </Link>
            </div>
          </>
        ) : (
          <p className="flex items-center gap-3 text-lg font-bold">
            <FontAwesomeIcon icon={faCircleCheck} className="h-5 w-5 text-emerald-600" /> All done. Opening your dashboard
          </p>
        )}
      </div>
    );
  }

  const sec = sections[step];
  const secParts = partsOf(sec);
  const secHas = (k: RegSectionKey) => secParts.includes(k);
  /** Ek step me doosra hissa ho to us ka chhota heading */
  const combined = secParts.length > 1;
  const next = step < LAST ? sections[step + 1] : null;
  const title = `${d.category || form.categories[0].label} Registration`;

  /* ---------- Registering As (har form ka business section) ---------- */
  const registeringAs = (
    <F id="category" label="Registering As" req error={errors.category}>
      <Dropdown
        id="category"
        value={d.category}
        onChange={(v) => {
          set("category", v);
          onCategoryChange(v);
        }}
        options={form.categories.map((c) => c.label)}
        placeholder="Select"
        error={errors.category}
      />
    </F>
  );

  const societiesField = (
    <F id="bSocieties" label="Housing Societies You Work In">
      <MultiSelect id="bSocieties" values={d.bSocieties} onChange={(v) => set("bSocieties", v)} options={[]} groups={businessSocieties} placeholder="e.g. Faisal Town, DHA" allowOther />
    </F>
  );

  return (
    <div ref={topRef} className="mx-auto w-full max-w-[1200px] scroll-mt-3 2xl:max-w-[1360px]">
      <div className="overflow-visible border border-neutral-200 bg-white text-ink shadow-[0_30px_80px_-28px_rgba(0,0,0,0.55)] lg:grid lg:grid-cols-[290px_minmax(0,1fr)] 2xl:grid-cols-[320px_minmax(0,1fr)]">
        {/* ================= Side rail (halki): form, sections, phase 1, help ================= */}
        <aside className="border-b border-neutral-200 bg-[#f6f5f2] lg:border-b-0 lg:border-r">
          <div className="p-4 sm:px-6 lg:sticky lg:top-3 lg:max-h-[calc(calc(100dvh/var(--z))_-_24px)] lg:overflow-y-auto lg:p-6 [scrollbar-width:thin]">
            <div className="flex flex-wrap items-center justify-between gap-3 lg:flex-col lg:items-start">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">Registering as</p>
                <p className="text-[16px] font-extrabold leading-snug text-ink">{d.category || form.title}</p>
              </div>
              <button
                type="button"
                onClick={onChangeForm}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-ink/25 bg-white px-3.5 text-[12.5px] font-bold text-ink shadow-sm transition-colors duration-200 hover:border-brand-500 hover:bg-brand-50 hover:text-brand-700"
              >
                <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" />
                Change category
              </button>
            </div>

            {/* Mobile: progress */}
            <div className="mt-3 lg:hidden">
              <p className="flex items-center justify-between text-[12.5px] font-semibold text-ink">
                <span>
                  Section {step + 1} of {sections.length}: <span className="text-brand-700">{sec.short}</span>
                </span>
                <span className={`inline-flex items-center gap-1.5 font-medium ${online ? "text-neutral-600" : "text-amber-700"}`}>
                  <FontAwesomeIcon icon={online ? faCloud : faWifi} className="h-3 w-3" />
                  {online ? "Saved" : "Offline"}
                </span>
              </p>
              <ol className="mt-2 grid gap-1" style={{ gridTemplateColumns: `repeat(${sections.length}, minmax(0, 1fr))` }} aria-label="Progress">
                {sections.map((s, i) => (
                  <li key={s.key}>
                    <button
                      type="button"
                      aria-label={`Section ${i + 1}: ${s.title}`}
                      disabled={i > reached}
                      onClick={() => goTo(i)}
                      className={`block h-1.5 w-full transition-colors duration-300 ${i < step ? "bg-brand-500" : i === step ? "bg-ink" : i <= reached ? "bg-neutral-400" : "bg-neutral-300"}`}
                    />
                  </li>
                ))}
              </ol>
            </div>

            {/* Desktop: sections */}
            <ol className="mt-6 hidden lg:block" aria-label="Form sections">
              {sections.map((s, i) => {
                const cur = i === step;
                const can = i <= reached;
                const done = can && !cur && i < reached;
                return (
                  <li key={s.key} aria-current={cur ? "step" : undefined} className="relative">
                    {i < LAST && <span aria-hidden="true" className={`absolute left-[13px] top-8 h-[calc(100%-20px)] w-px ${i < reached ? "bg-brand-500" : "bg-neutral-300"}`} />}
                    <button
                      type="button"
                      disabled={!can}
                      onClick={() => goTo(i)}
                      className={`relative flex w-full items-start gap-3 py-2 text-left ${can ? "cursor-pointer" : "cursor-default"}`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center text-[12px] font-bold transition-colors duration-300 ${
                          cur ? "bg-ink text-white" : done ? "bg-brand-500 text-white" : can ? "border border-ink bg-white text-ink" : "border border-neutral-300 bg-white text-neutral-500"
                        }`}
                      >
                        {done ? <FontAwesomeIcon icon={faCheck} className="h-3 w-3" /> : i + 1}
                      </span>
                      <span className="min-w-0 pt-1">
                        <span className={`block text-[13.5px] font-semibold leading-tight ${cur ? "text-ink" : can ? "text-neutral-800" : "text-neutral-500"}`}>{s.short}</span>
                        <span className={`mt-0.5 block text-[11.5px] ${s.tag === "Required" ? "text-neutral-700" : "text-neutral-500"}`}>{s.tag}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="mt-6 hidden border-t border-neutral-300 pt-4 text-[12.5px] leading-relaxed text-neutral-700 lg:block">
              <p className="font-semibold text-ink">Phase 1: general information only.</p>
              <p className="mt-1">After we review your application, we will ask for your legal documents in Phase 2 (CNIC copy, FBR, NTN, company registration, licences and others).</p>
              <p className={`mt-4 flex items-center gap-1.5 font-medium ${online ? "text-neutral-600" : "text-amber-700"}`} aria-live="polite">
                <FontAwesomeIcon icon={online ? faCloud : faWifi} className="h-3 w-3" />
                {online ? (savedAt ? "Saved on this device" : "Auto save is on") : "Offline. Your answers are saved."}
              </p>
              <p className="mt-4 text-[12px] text-neutral-600">
                Help: <a href={`tel:${HELP_PHONE.replace(/-/g, "")}`} className="font-semibold text-ink hover:text-brand-700">{HELP_PHONE}</a>
                <br />
                <a href={`mailto:${HELP_EMAIL}`} className="break-all hover:text-brand-700">{HELP_EMAIL}</a>
              </p>
            </div>
          </div>
        </aside>

        {/* ================= Form ================= */}
        <form onSubmit={submit} noValidate className="flex min-w-0 flex-col px-4 pt-5 sm:px-7 sm:pt-7 lg:px-9 2xl:px-11">
          <StackedLabels>
            {/* Header: sirf pehle section par */}
            {step === 0 && (
              <header className="mb-6">
                <div className="flex items-center justify-between gap-3 border-b border-neutral-200 pb-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <SeasonMark className="h-10 w-10 shrink-0 sm:h-11 sm:w-11" />
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-extrabold leading-tight text-ink sm:text-base">Season Marketing Services</p>
                      <p className="truncate text-[12.5px] text-neutral-700 sm:text-[13px]">Real Estate Marketing Company</p>
                    </div>
                  </div>
                  <div className="hidden shrink-0 text-right text-[12.5px] leading-snug sm:block">
                    <p className="font-bold uppercase tracking-[0.08em] text-brand-700">Free Registration</p>
                    <p className="text-neutral-700">www.seasonmarketing.com.pk</p>
                  </div>
                </div>
                <p className="mt-5 text-[11.5px] font-bold uppercase tracking-[0.16em] text-neutral-600">Form {formId}</p>
                <h1 className="mt-1 font-display text-[1.6rem] font-extrabold leading-[1.1] tracking-tight text-ink sm:text-[2.1rem] 2xl:text-[2.35rem]">{title}</h1>
                <p className="mt-1.5 text-[14px] text-neutral-800">
                  For: {form.categories.map((c) => c.label).join(" · ")}
                </p>
                <p className="mt-1 text-[13.5px] text-neutral-700">
                  Fields marked <span className="font-bold text-brand-600">*</span> are required.
                </p>
                <p className="mt-4 border-l-[3px] border-brand-500 bg-[#fbf8f4] px-3.5 py-2.5 text-[13px] leading-relaxed text-neutral-800 lg:hidden">
                  <span className="font-semibold text-ink">Phase 1 – general information only.</span> After we review your application, we will ask for your legal documents in Phase 2 (CNIC copy, FBR, NTN,
                  company registration, licences and others).
                </p>
              </header>
            )}

            <div className="mb-7 space-y-4">
              {showRestored && (
                <div className="flex items-center justify-between gap-3 border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-[13px] text-emerald-900">
                  <span className="flex items-center gap-2">
                    <FontAwesomeIcon icon={faCircleCheck} className="h-3.5 w-3.5 shrink-0" /> Welcome back. We kept your answers.
                  </span>
                  <span className="flex shrink-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        clearDraft();
                        setD({ ...EMPTY_DRAFT, category });
                        setReached(0);
                        setShowRestored(false);
                        goTo(0);
                      }}
                      className="font-semibold underline-offset-2 hover:underline"
                    >
                      Start over
                    </button>
                    <button type="button" aria-label="Close" onClick={() => setShowRestored(false)}>
                      <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
                    </button>
                  </span>
                </div>
              )}
              {formError && <Alert>{formError}</Alert>}

              <section>
                <SectionHead n={step} s={sec} />

                {/* ================= Personal & Contact ================= */}
                {secHas("personal") && (
                  <div>
                    {hasPhoto && (
                      <div className="mb-5" data-err={!!errors.photo}>
                        <PassportPhotoField value={d.photo} onChange={(v) => set("photo", v)} error={errors.photo} />
                      </div>
                    )}
                    <Grid cols={3}>
                      <F id="name" label="Full Name" req error={errors.name}>
                        <In id="name" autoComplete="name" placeholder="e.g. Ali Ahmed" value={d.name} onValue={txt("name")} ok={d.name.trim().length >= 2} maxLength={100} error={errors.name} />
                      </F>
                      <F id="fatherName" label="Father's Name" req error={errors.fatherName}>
                        <In id="fatherName" placeholder="e.g. Ahmed Khan" value={d.fatherName} onValue={txt("fatherName")} ok={d.fatherName.trim().length >= 2} maxLength={100} error={errors.fatherName} />
                      </F>
                      <F id="cnic" label="CNIC Number" req error={errors.cnic} hint="13 digits, as printed on your CNIC">
                        <In
                          id="cnic"
                          inputMode="numeric"
                          placeholder="00000-0000000-0"
                          value={d.cnic}
                          onValue={(v) => {
                            const c = fmtCnic(v);
                            set("cnic", c);
                            if (CNIC_RE.test(c) && !d.province) {
                              const p = provinceFromCnic(c);
                              if (p) {
                                setD((x) => ({ ...x, cnic: c, province: p }));
                                clearErr("province");
                              }
                            }
                          }}
                          maxLength={15}
                          error={errors.cnic}
                          ok={CNIC_RE.test(d.cnic)}
                        />
                      </F>
                    </Grid>

                    <SubHead title="Contact & Address" text="Your mobile and WhatsApp are used to send you leads." />
                    <Grid cols={3}>
                      <F id="phone" label="Personal Mobile Number" req error={errors.phone} hint="Leads are sent to this number">
                        <In
                          id="phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          placeholder="03XX XXXXXXX"
                          value={d.phone}
                          onValue={(v) => set("phone", fmtMobile(v))}
                          ok={MOBILE_RE.test(normMobile(d.phone))}
                          error={errors.phone}
                          icon={faPhone}
                        />
                      </F>
                      <F
                        id="whatsapp"
                        label="WhatsApp Number"
                        error={errors.whatsapp}
                        hint={
                          <label className="inline-flex cursor-pointer select-none items-center gap-1.5 whitespace-nowrap text-[12px] font-semibold text-ink">
                            <span className="relative inline-flex">
                              <input type="checkbox" checked={d.sameWhatsapp} onChange={(e) => set("sameWhatsapp", e.target.checked)} className="peer sr-only" />
                              <span className="h-5 w-9 rounded-full bg-neutral-300 transition-colors peer-checked:bg-brand-500 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-500/25" />
                              <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
                            </span>
                            Same as personal mobile number
                          </label>
                        }
                      >
                        <In
                          id="whatsapp"
                          type="tel"
                          inputMode="tel"
                          placeholder="03XX XXXXXXX"
                          value={d.sameWhatsapp ? d.phone : d.whatsapp}
                          onValue={(v) => set("whatsapp", fmtMobile(v))}
                          disabled={d.sameWhatsapp}
                          error={errors.whatsapp}
                          ok={!d.sameWhatsapp && MOBILE_RE.test(normMobile(d.whatsapp))}
                          lead={<WhatsAppIcon className="h-[18px] w-[18px] text-[#25D366]" />}
                        />
                      </F>
                      <F id="email" label={formId === "E" ? "Email" : "Business Email"} req error={errors.email}>
                        <In
                          id="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          placeholder="name@example.com"
                          value={d.email}
                          onValue={txt("email")}
                          ok={EMAIL_RE.test(d.email.trim())}
                          maxLength={254}
                          error={errors.email}
                          icon={faEnvelope}
                        />
                      </F>
                      <F id="province" label="Province" req error={errors.province}>
                        <Dropdown
                          id="province"
                          value={provinceText(d.province)}
                          onChange={(label) => {
                            setD((p) => ({ ...p, province: provinceValue(label), district: "", city: "" }));
                            clearErr("province");
                          }}
                          options={PROVINCE_LABELS}
                          placeholder="Select"
                          error={errors.province}
                        />
                      </F>
                      <F id="district" label="District" req error={errors.district}>
                        <Dropdown
                          id="district"
                          value={d.district}
                          onChange={(v) => {
                            setD((p) => ({ ...p, district: v, city: cityFromDistrict(p.province, v) }));
                            clearErr("district");
                          }}
                          options={districts}
                          placeholder={d.province ? "Select district" : "Select province first"}
                          disabled={!d.province}
                          error={errors.district}
                        />
                      </F>
                      <F id="address" label="Complete Current Address" req error={errors.address}>
                        <In
                          id="address"
                          autoComplete="street-address"
                          placeholder="House, street, area, city"
                          value={d.address}
                          onValue={txt("address")}
                          ok={d.address.trim().length >= 5}
                          maxLength={250}
                          error={errors.address}
                        />
                      </F>
                    </Grid>
                  </div>
                )}

                {/* ================= Business Information ================= */}
                {secHas("business") && formId === "A" && (
                  <Grid cols={3}>
                    {registeringAs}
                    <F id="bName" label="Business Name / Working Under" hint="Sub-dealers, sales and referral agents: name of your dealer">
                      <In id="bName" placeholder="Your business, or the dealer you work under" value={d.bName} onValue={txt("bName")} maxLength={150} />
                    </F>
                    <F id="bEstYear" label="Established Since (Year)" error={errors.bEstYear}>
                      <In id="bEstYear" inputMode="numeric" placeholder="e.g. 2018" value={d.bEstYear} onValue={(v) => set("bEstYear", digits(v, 4))} maxLength={4} error={errors.bEstYear} ok={yearOk(d.bEstYear)} />
                    </F>
                    <F id="bAddress" label="Business Address">
                      <In id="bAddress" placeholder="Office no., building, road" value={d.bAddress} onValue={txt("bAddress")} maxLength={250} />
                    </F>
                    <F id="bWorkArea" label="Business Work Area">
                      <In id="bWorkArea" placeholder="e.g. F-6, F-7, Faisal Town" value={d.bWorkArea} onValue={txt("bWorkArea")} maxLength={250} />
                    </F>
                    {societiesField}
                  </Grid>
                )}

                {secHas("business") && formId === "B" && (
                  <Grid cols={3}>
                    {registeringAs}
                    <F id="bName" label="Company Name" req error={errors.bName}>
                      <In id="bName" placeholder="Registered name" value={d.bName} onValue={txt("bName")} maxLength={150} error={errors.bName} ok={d.bName.trim().length >= 2} />
                    </F>
                    <F id="bEstYear" label="Established Since (Year)" req error={errors.bEstYear}>
                      <In id="bEstYear" inputMode="numeric" placeholder="e.g. 2015" value={d.bEstYear} onValue={(v) => set("bEstYear", digits(v, 4))} maxLength={4} error={errors.bEstYear} ok={yearOk(d.bEstYear)} />
                    </F>
                    <F id="bAddress" label="Head Office Address" req error={errors.bAddress}>
                      <In id="bAddress" placeholder="Office no., building, road" value={d.bAddress} onValue={txt("bAddress")} maxLength={250} error={errors.bAddress} ok={d.bAddress.trim().length >= 5} />
                    </F>
                    <F id="bCity" label="City" req error={errors.bCity}>
                      <Dropdown id="bCity" value={d.bCity} onChange={(v) => set("bCity", v)} options={ALL_CITIES} placeholder="Select city" allowOther error={errors.bCity} />
                    </F>
                    <F id="bStaff" label="Number of Agents / Staff">
                      <In id="bStaff" inputMode="numeric" placeholder="e.g. 12" value={d.bStaff} onValue={(v) => set("bStaff", digits(v, 6))} maxLength={6} />
                    </F>
                  </Grid>
                )}

                {secHas("business") && formId === "C" && (
                  <Grid cols={3}>
                    {registeringAs}
                    <F id="bName" label="Company / Society Name" req error={errors.bName}>
                      <In id="bName" placeholder="Registered name" value={d.bName} onValue={txt("bName")} maxLength={150} error={errors.bName} ok={d.bName.trim().length >= 2} />
                    </F>
                    <F id="bEstYear" label="Established Since (Year)" req error={errors.bEstYear}>
                      <In id="bEstYear" inputMode="numeric" placeholder="e.g. 2010" value={d.bEstYear} onValue={(v) => set("bEstYear", digits(v, 4))} maxLength={4} error={errors.bEstYear} ok={yearOk(d.bEstYear)} />
                    </F>
                    <F id="bAddress" label="Head Office Address" req error={errors.bAddress} wide>
                      <In id="bAddress" placeholder="Office no., building, road" value={d.bAddress} onValue={txt("bAddress")} maxLength={250} error={errors.bAddress} ok={d.bAddress.trim().length >= 5} />
                    </F>
                    <F id="bCity" label="City" req error={errors.bCity}>
                      <Dropdown id="bCity" value={d.bCity} onChange={(v) => set("bCity", v)} options={ALL_CITIES} placeholder="Select city" allowOther error={errors.bCity} />
                    </F>
                  </Grid>
                )}

                {secHas("business") && formId === "D" && (
                  <Grid cols={3}>
                    {registeringAs}
                    <F id="bName" label="Dealer / Firm Name" req error={errors.bName}>
                      <In id="bName" placeholder="Name used with the developer" value={d.bName} onValue={txt("bName")} maxLength={150} error={errors.bName} ok={d.bName.trim().length >= 2} />
                    </F>
                    <F id="bEstYear" label="Established Since (Year)" error={errors.bEstYear}>
                      <In id="bEstYear" inputMode="numeric" placeholder="e.g. 2016" value={d.bEstYear} onValue={(v) => set("bEstYear", digits(v, 4))} maxLength={4} error={errors.bEstYear} ok={yearOk(d.bEstYear)} />
                    </F>
                    <F id="bAddress" label="Office Address" req error={errors.bAddress}>
                      <In id="bAddress" placeholder="Office no., building, road" value={d.bAddress} onValue={txt("bAddress")} maxLength={250} error={errors.bAddress} ok={d.bAddress.trim().length >= 5} />
                    </F>
                    <F id="bWorkArea" label="Business Work Area">
                      <In id="bWorkArea" placeholder="e.g. Project site office, Bahria Town" value={d.bWorkArea} onValue={txt("bWorkArea")} maxLength={250} />
                    </F>
                    {societiesField}
                  </Grid>
                )}

                {/* ================= Social Media ================= */}
                {secHas("social") && combined && <SubHead title="Social Media Accounts" text="Optional, add links to the accounts you use for your business." />}
                {secHas("social") && (
                  <Grid>
                    {SOCIAL_FIELDS.map((f) => {
                      const err = errors[`link.${f.value}`];
                      return (
                        <F
                          key={f.value}
                          id={`link-${f.value}`}
                          label={f.label}
                          error={err}
                          badge={
                            <span className="flex items-center gap-1">
                              {f.icons.map((ic) => (
                                <SocialBadge key={ic} platform={ic} size={18} />
                              ))}
                            </span>
                          }
                        >
                          <In
                            id={`link-${f.value}`}
                            inputMode="url"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            placeholder={f.placeholder}
                            value={d.links[f.value]}
                            onValue={(v) => {
                              set("links", { ...d.links, [f.value]: v });
                              clearErr(`link.${f.value}`);
                            }}
                            maxLength={300}
                            error={err}
                            ok={!!d.links[f.value]?.trim() && LINK_RE.test(d.links[f.value].trim())}
                          />
                        </F>
                      );
                    })}
                  </Grid>
                )}

                {/* ================= Professional Experience (+ Form D: Project Authorisation) ================= */}
                {/* ================= Form C: What do you build? + Your Main Projects ================= */}
                {secHas("experience") && formId === "C" && (
                  <div className="space-y-7">
                    <div>
                      <p className="mb-2.5 px-0.5 text-[13px] font-semibold text-ink sm:text-[13.5px]">
                        What do you build? <span className="text-brand-600">*</span>
                      </p>
                      <CheckChips id="buildTypes" label="What do you build?" options={BUILD_TYPES} values={d.buildTypes} onChange={(v) => set("buildTypes", v)} error={errors.buildTypes} />
                      {errors.buildTypes && <p className="mt-1.5 px-0.5 text-[12.5px] font-medium text-red-700">{errors.buildTypes}</p>}
                    </div>

                    <div>
                      <SubHead title="Your Main Projects" />
                      {errors.mainProjects && <p className="-mt-2 mb-3 px-0.5 text-[12.5px] font-medium text-red-700" data-err="true">{errors.mainProjects}</p>}
                      {/* Desktop par table ke column naam */}
                      <div className="hidden grid-cols-[1.3fr_1fr_1.05fr_40px] gap-3 border-b border-neutral-300 bg-[#f6f5f2] px-3 py-2.5 text-[12px] font-bold uppercase tracking-[0.06em] text-neutral-600 md:grid">
                        <span>Project Name</span>
                        <span>Location</span>
                        <span>Status</span>
                        <span />
                      </div>
                      <div className="divide-y divide-neutral-200 border border-neutral-200 md:border-t-0">
                        {d.mainProjects.map((m, i) => (
                          <div key={i} className="grid gap-3 p-3 md:grid-cols-[1.3fr_1fr_1.05fr_40px] md:items-start">
                            <div className="flex items-center justify-between md:hidden">
                              <p className="text-[13px] font-bold text-ink">Project {i + 1}</p>
                            </div>
                            <F id={`m${i}-name`} label="Project Name" error={errors[`m${i}.name`]} srLabel>
                              <In id={`m${i}-name`} placeholder="Project name" value={m.name} onValue={(v) => setMainProject(i, { name: v })} maxLength={150} error={errors[`m${i}.name`]} />
                            </F>
                            <F id={`m${i}-loc`} label="Location" srLabel>
                              <Combo id={`m${i}-loc`} value={m.location} onChange={(v) => setMainProject(i, { location: v })} options={ALL_CITIES} placeholder="City / location" maxLength={150} />
                            </F>
                            <F id={`m${i}-status`} label="Status" srLabel>
                              <Dropdown id={`m${i}-status`} value={m.status} onChange={(v) => setMainProject(i, { status: v })} options={[...BUILD_PROJECT_STATUS]} placeholder="Status" />
                            </F>
                            <div className="flex md:h-12 md:items-center md:justify-center">
                              {d.mainProjects.length > 1 && (
                                <button
                                  type="button"
                                  aria-label={`Remove project ${i + 1}`}
                                  onClick={() => setD((x) => ({ ...x, mainProjects: x.mainProjects.filter((_, j) => j !== i) }))}
                                  className="inline-flex h-9 items-center gap-1.5 px-1 text-[12.5px] font-semibold text-neutral-500 transition-colors hover:text-red-700 md:w-9 md:justify-center"
                                >
                                  <FontAwesomeIcon icon={faTrashCan} className="h-3.5 w-3.5" />
                                  <span className="md:sr-only">Remove</span>
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                      {d.mainProjects.length < 20 && (
                        <button
                          type="button"
                          onClick={() => setD((x) => ({ ...x, mainProjects: [...x.mainProjects, EMPTY_MAIN_PROJECT] }))}
                          className="mt-3 inline-flex h-11 items-center gap-2 border border-dashed border-ink px-4 text-[14px] font-bold text-ink transition-colors duration-300 hover:border-brand-500 hover:bg-brand-50"
                        >
                          <FontAwesomeIcon icon={faPlus} className="h-3 w-3" /> Add project
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* ================= Form C: Services Needed + Social Media (ek hi step, taake khaali jagah na bache) ================= */}
                {secHas("socialServices") && (
                  <div>
                    <p className="mb-2.5 px-0.5 text-[13px] font-semibold text-ink sm:text-[13.5px]">
                      Choose all that apply <span className="text-brand-600">*</span>
                    </p>
                    <CheckChips id="servicesNeeded" label="Services Needed" options={SERVICES_NEEDED} values={d.servicesNeeded} onChange={(v) => set("servicesNeeded", v)} error={errors.servicesNeeded} />
                    {errors.servicesNeeded && <p className="mt-1.5 px-0.5 text-[12.5px] font-medium text-red-700">{errors.servicesNeeded}</p>}

                    <SubHead title="Social Media Accounts" text="Optional, add links to the accounts you use for your business." />
                    <Grid>
                      {SOCIAL_FIELDS.map((f) => {
                        const err = errors[`link.${f.value}`];
                        return (
                          <F
                            key={f.value}
                            id={`link-${f.value}`}
                            label={f.label}
                            error={err}
                            badge={
                              <span className="flex items-center gap-1">
                                {f.icons.map((ic) => (
                                  <SocialBadge key={ic} platform={ic} size={18} />
                                ))}
                              </span>
                            }
                          >
                            <In
                              id={`link-${f.value}`}
                              inputMode="url"
                              autoCapitalize="none"
                              autoCorrect="off"
                              spellCheck={false}
                              placeholder={f.placeholder}
                              value={d.links[f.value]}
                              onValue={(v) => {
                                set("links", { ...d.links, [f.value]: v });
                                clearErr(`link.${f.value}`);
                              }}
                              maxLength={300}
                              error={err}
                              ok={!!d.links[f.value]?.trim() && LINK_RE.test(d.links[f.value].trim())}
                            />
                          </F>
                        );
                      })}
                    </Grid>
                  </div>
                )}

                {secHas("experience") && formId !== "C" && (
                  <div>
                    <EnrolExperience value={d.exp} onChange={(v) => set("exp", v)} />

                    {formId === "D" && (
                      <div className="mt-2">
                        <SubHead title="Project Authorisation" text="The project you are authorised to sell" />
                        <div className="space-y-5">
                          {d.projects.map((p, i) => (
                            <div key={i} className={i > 0 ? "border-t border-dashed border-neutral-300 pt-5" : ""}>
                              {i > 0 && (
                                <div className="mb-3 flex items-center justify-between">
                                  <p className="text-[13.5px] font-bold text-ink">Authorised project {i + 1}</p>
                                  <button
                                    type="button"
                                    onClick={() => setD((x) => ({ ...x, projects: x.projects.filter((_, j) => j !== i) }))}
                                    className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-red-700 hover:underline"
                                  >
                                    <FontAwesomeIcon icon={faTrashCan} className="h-3 w-3" /> Remove
                                  </button>
                                </div>
                              )}
                              <div className="space-y-4">
                                <Grid cols={3}>
                                  <F id={`p${i}-name`} label="Project / Society Name" req error={errors[`p${i}.name`]}>
                                    <Combo id={`p${i}-name`} value={p.name} onChange={(v) => setProject(i, { name: v })} options={flatSocieties} placeholder="e.g. Faisal Town Phase 2" error={errors[`p${i}.name`]} maxLength={150} />
                                  </F>
                                  <F id={`p${i}-developer`} label="Developer Name" req error={errors[`p${i}.developer`]}>
                                    <In
                                      id={`p${i}-developer`}
                                      placeholder="Company that authorised you"
                                      value={p.developer}
                                      onValue={(v) => setProject(i, { developer: v })}
                                      maxLength={150}
                                      error={errors[`p${i}.developer`]}
                                      ok={p.developer.trim().length >= 2}
                                    />
                                  </F>
                                  <F id={`p${i}-code`} label="Dealer Code (If Any)">
                                    <In id={`p${i}-code`} placeholder="Code given by the developer" value={p.code} onValue={(v) => setProject(i, { code: v })} maxLength={60} />
                                  </F>
                                </Grid>
                                <div>
                                  <p className="mb-2 px-0.5 text-[13px] font-semibold text-ink sm:text-[13.5px]">Authorised for</p>
                                  <div className="flex flex-wrap gap-2" role="group" aria-label="Authorised for">
                                    {PROJECT_AUTHORISED_FOR.map((opt) => {
                                      const on = p.authorisedFor.includes(opt);
                                      return (
                                        <button
                                          key={opt}
                                          type="button"
                                          aria-pressed={on}
                                          onClick={() => setProject(i, { authorisedFor: on ? p.authorisedFor.filter((x) => x !== opt) : [...p.authorisedFor, opt] })}
                                          className={`inline-flex h-10 items-center gap-2 border px-3.5 text-[13.5px] font-semibold transition-colors duration-300 ${
                                            on ? "border-ink bg-ink text-white" : "border-[#8f8f8f] bg-white text-ink hover:border-brand-500"
                                          }`}
                                        >
                                          <span className={`flex h-4 w-4 items-center justify-center border ${on ? "border-brand-500 bg-brand-500" : "border-neutral-500"}`}>
                                            {on && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5 text-white" />}
                                          </span>
                                          {opt}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                                <Grid cols={3}>
                                  <F id={`p${i}-units`} label="Units / Files Sold in This Project" req error={errors[`p${i}.unitsSold`]}>
                                    <In
                                      id={`p${i}-units`}
                                      inputMode="numeric"
                                      placeholder="e.g. 85"
                                      value={p.unitsSold}
                                      onValue={(v) => setProject(i, { unitsSold: digits(v, 6) })}
                                      maxLength={6}
                                      error={errors[`p${i}.unitsSold`]}
                                      ok={!!p.unitsSold}
                                    />
                                  </F>
                                  <F id={`p${i}-staff`} label="Sales Staff">
                                    <In id={`p${i}-staff`} inputMode="numeric" placeholder="e.g. 6" value={p.salesStaff} onValue={(v) => setProject(i, { salesStaff: digits(v, 5) })} maxLength={5} />
                                  </F>
                                  <F id={`p${i}-site`} label="Site Office in the Project?">
                                    <Dropdown id={`p${i}-site`} value={p.siteOffice} onChange={(v) => setProject(i, { siteOffice: v })} options={[...SITE_OFFICE_OPTIONS]} placeholder="Select" />
                                  </F>
                                </Grid>
                                {i === 0 && (
                                  <F id="otherProjects" label="Other Projects You Are Authorised For">
                                    <MultiSelect
                                      id="otherProjects"
                                      values={d.otherProjects}
                                      onChange={(v) => set("otherProjects", v)}
                                      options={[]}
                                      groups={allSocieties}
                                      placeholder="e.g. Capital Smart City, Blue World City"
                                      allowOther
                                      max={30}
                                    />
                                  </F>
                                )}
                              </div>
                            </div>
                          ))}
                          {d.projects.length < 10 && (
                            <button
                              type="button"
                              onClick={() => setD((x) => ({ ...x, projects: [...x.projects, EMPTY_PROJECT] }))}
                              className="inline-flex h-11 items-center gap-2 border border-dashed border-ink px-4 text-[14px] font-bold text-ink transition-colors duration-300 hover:border-brand-500 hover:bg-brand-50"
                            >
                              <FontAwesomeIcon icon={faPlus} className="h-3 w-3" /> Add another authorised project
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ================= Future Business Interests ================= */}
                {secHas("interests") && (
                  <Grid cols={3}>
                    <F id="iCity" label="City" req error={errors.iCities}>
                      <MultiSelect id="iCity" values={d.iCities} onChange={(v) => set("iCities", v)} options={ALL_CITIES} placeholder="Select city" allowOther max={40} error={errors.iCities} />
                    </F>
                    <F id="iSocieties" label="Housing Societies" req error={errors.iSocieties}>
                      <MultiSelect
                        id="iSocieties"
                        values={d.iSocieties}
                        onChange={(v) => set("iSocieties", v)}
                        options={[]}
                        groups={interestSocieties}
                        placeholder="e.g. Faisal Town, DHA, Bahria Town"
                        allowOther
                        error={errors.iSocieties}
                      />
                    </F>
                    <F id="iTypes" label={formId === "E" ? "Property Type" : "Business Interest Type"} req error={errors.iTypes}>
                      <MultiSelect
                        id="iTypes"
                        values={d.iTypes}
                        onChange={(v) => set("iTypes", v)}
                        options={[]}
                        groups={BUSINESS_INTEREST_GROUPS}
                        placeholder="e.g. Plots, houses, rent, construction"
                        allowOther
                        max={20}
                        error={errors.iTypes}
                      />
                    </F>
                  </Grid>
                )}

                {/* ================= Educational Qualification (Form A) ================= */}
                {secHas("education") && combined && <SubHead title="Educational Qualification" text="Your highest completed qualification." />}
                {secHas("education") && (
                  <Grid cols={3}>
                    <F id="qualLevel" label="Highest Qualification" req error={errors.qualLevel}>
                      <Dropdown
                        id="qualLevel"
                        value={d.qualLevel}
                        onChange={(v) => {
                          setD((p) => ({ ...p, qualLevel: v, qualSubject: "" }));
                          clearErr("qualLevel");
                        }}
                        options={QUALIFICATIONS.map((q) => q.level)}
                        placeholder="Select"
                        error={errors.qualLevel}
                      />
                    </F>
                    <F id="qualSubject" label="Major Subjects">
                      <Combo
                        id="qualSubject"
                        value={d.qualSubject}
                        onChange={txt("qualSubject")}
                        options={subjects}
                        placeholder={d.qualLevel ? "Choose or type your subjects" : "Choose qualification first"}
                        emptyText={d.qualLevel ? "No list for this level. Type your subjects." : "First choose your Highest Qualification, then the subjects list opens here."}
                      />
                    </F>
                    <F id="qualYear" label="Passing Year" error={errors.qualYear}>
                      <In id="qualYear" inputMode="numeric" placeholder="e.g. 2018" value={d.qualYear} onValue={(v) => set("qualYear", digits(v, 4))} ok={yearOk(d.qualYear)} maxLength={4} error={errors.qualYear} />
                    </F>
                  </Grid>
                )}

                {/* ================= Declaration ================= */}
                {secHas("declaration") && combined && <SubHead title="Declaration" text="Please read and tick before you submit." />}
                {secHas("declaration") && (
                  <div>
                    <label
                      data-err={!!errors.agreeTruth}
                      className={`flex cursor-pointer items-start gap-3.5 border bg-white px-4 py-4 text-[14px] leading-relaxed transition-colors duration-300 sm:text-[14.5px] ${
                        errors.agreeTruth ? "border-red-500" : d.agreeTruth ? "border-brand-500 bg-[#fffaf5]" : "border-[#8f8f8f] hover:border-brand-500"
                      }`}
                    >
                      <input type="checkbox" checked={d.agreeTruth} onChange={(e) => set("agreeTruth", e.target.checked)} className="peer sr-only" />
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] border transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-brand-500/20 ${
                          d.agreeTruth ? "border-brand-500 bg-brand-500 text-white" : "border-neutral-600 bg-white"
                        }`}
                      >
                        {d.agreeTruth && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />}
                      </span>
                      <span className="text-ink">
                        I confirm that the information I have given is true and that I am allowed to market the properties I list. I will follow the Season Marketing{" "}
                        <Link href="/legal/listing-rules" target="_blank" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
                          Code of Conduct
                        </Link>{" "}
                        (no fake listings, honest prices, fair commission sharing), I agree to the{" "}
                        <Link href="/legal/terms" target="_blank" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
                          Terms
                        </Link>{" "}
                        and{" "}
                        <Link href="/legal/privacy" target="_blank" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
                          Privacy Policy
                        </Link>
                        , I allow my CNIC to be used only for verification, and I agree to receive leads and updates on WhatsApp.
                        {errors.agreeTruth && <span className="mt-1 block text-[12.5px] font-medium text-red-700">{errors.agreeTruth}</span>}
                      </span>
                    </label>
                    <p className="mt-2.5 flex items-center gap-2 text-[13px] text-neutral-700">
                      <FontAwesomeIcon icon={faLock} className="h-3 w-3 text-neutral-600" /> Your details are kept private and used only for verification.
                    </p>

                    <div className="mt-6 border-t border-neutral-200 pt-5">
                      <p className="text-[15px] font-bold text-ink">Create your password</p>
                      <p className="mb-3.5 mt-0.5 text-[13.5px] text-neutral-800">You will sign in with your email and this password.</p>
                      <Grid>
                        <F id="password" label="Password" req error={errors.password}>
                          <PasswordField id="password" placeholder="Create a password" value={password} onValue={setPassword} error={errors.password} />
                        </F>
                        <F id="confirm" label="Confirm Password" req error={errors.confirm}>
                          <PasswordField id="confirm" placeholder="Type it again" value={confirm} onValue={setConfirm} error={errors.confirm} />
                        </F>
                        <div className="sm:col-span-2">
                          <PasswordRules password={password} />
                        </div>
                      </Grid>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </StackedLabels>

          {/* ---------- Back / Save as draft / Next: hamesha neeche ---------- */}
          <div className="sticky bottom-0 z-30 -mx-4 mt-auto border-t border-neutral-200 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:-mx-7 sm:px-7 lg:-mx-9 lg:px-9 2xl:-mx-11 2xl:px-11">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => goTo(step - 1)}
                disabled={loading || step === 0}
                aria-label="Back"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 border border-[#8f8f8f] px-3.5 text-[15px] font-semibold text-ink transition-colors duration-300 hover:border-ink hover:bg-neutral-100 disabled:hidden sm:px-5"
              >
                <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" />
                <span className="max-[400px]:hidden">Back</span>
              </button>
              <button
                type="button"
                onClick={saveNow}
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 px-2.5 text-[14px] font-semibold text-ink underline decoration-neutral-400 underline-offset-4 transition-colors hover:decoration-brand-500 sm:px-3"
              >
                <FontAwesomeIcon icon={savedFlash ? faCircleCheck : faFloppyDisk} className={`h-3.5 w-3.5 ${savedFlash ? "text-emerald-600" : "text-neutral-700"}`} />
                <span className="max-[420px]:hidden">{savedFlash ? "Draft saved" : "Save as draft"}</span>
                <span className="min-[421px]:hidden">{savedFlash ? "Saved" : "Save"}</span>
              </button>
              <span className="hidden flex-1 text-center text-[13px] font-medium text-neutral-700 xl:block">
                Section {step + 1} of {sections.length}
                {next && <span className="text-neutral-500"> · Next: {next.short}</span>}
              </span>
              <button
                type="submit"
                disabled={loading}
                className="ml-auto inline-flex h-12 flex-1 items-center justify-center gap-2 bg-brand-500 px-5 text-[15px] font-bold text-white transition-colors duration-300 hover:bg-brand-600 disabled:opacity-60 sm:flex-none sm:px-7"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent" />
                    Submitting
                  </>
                ) : step === LAST ? (
                  <>
                    <FontAwesomeIcon icon={faPaperPlane} className="h-3.5 w-3.5" /> Submit enrollment
                  </>
                ) : (
                  <>
                    Next <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
      <p className="mt-4 px-2 text-center text-[12px] text-white/75">
        Season Marketing Services SMS (Private) Limited · Help: {HELP_PHONE} · {HELP_EMAIL}
      </p>
    </div>
  );
}