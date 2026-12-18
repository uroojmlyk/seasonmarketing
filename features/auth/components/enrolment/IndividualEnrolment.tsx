// FILE PATH: features/auth/components/enrolment/IndividualEnrolment.tsx   (REPLACE)
// Season Marketing Services: Enrollment Form (individual categories: Investor / Buyer, Property / Direct Owner,
// Agent, Consultant, Online Individual). 8 sections, ek waqt me ek:
//   1 Personal Information        2 Contact Details & Address   3 Educational Qualification
//   4 Business Information (opt)  5 Professional Experience     6 Social Media Accounts (opt)
//   7 Future Business Interests   8 Declaration + password  ->  "Submit enrollment"
// - Category form ke andar hi badal sakte hain (bhara hua data rehta hai).
// - Har tabdeeli is device par khud save hoti hai (bijli / internet jaye to bhi data rehta hai).
// - Upar wali details (logo, title, "Fill the 8 sections...") sirf pehle section par. Baqi sections seedha form se shuru.
// - Back / Next hamesha neeche chipke rehte hain (mobile par bhi).
// - Fields: seedhe kone, har waqt dikhne wala border, hover par orange (EnrolUI ke StackedLabels).
"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faArrowRight,
  faBuilding,
  faCheck,
  faChevronDown,
  faCircleCheck,
  faCloud,
  faEnvelope,
  faLock,
  faPaperPlane,
  faPhone,
  faTriangleExclamation,
  faWifi,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { Alert, PasswordRules, WhatsAppIcon, passwordOk, uploadDocument } from "@/features/auth/components/AuthUI";
import { ROLE_ICONS } from "@/features/auth/components/RoleSelector";
import { ROLE_META, type PublicRoleId } from "@/lib/auth/role-config";
import { JOB_ROLES, PROVINCES, ROLE_FORMS, isBusinessRole } from "@/lib/auth/role-fields";
import { ALL_CITIES, districtsOf, provinceFromCnic } from "@/lib/constants/pakistan-locations";
import {
  BUSINESS_INTEREST_GROUPS,
  BUSINESS_ROLES,
  INDIVIDUAL_ENROL_ROLES,
  QUALIFICATIONS,
  SOCIAL_FIELDS,
  SOCIETIES_BY_CITY,
  sortAZ,
  subjectsOf,
  type IndividualEnrolRole,
} from "@/lib/constants/enrolment-options";
import { Combo, Dropdown, F, In, MultiSelect, PasswordField, StackedLabels } from "./EnrolUI";
import { PassportPhotoField } from "./EnrolMedia";
import EnrolExperience from "./EnrolExperience";
import EnrolPreview, { PreviewStrip } from "./EnrolPreview";
import { SocialBadge } from "./SocialIcons";
import { dataUrlToFile } from "./imageTools";
import { EMPTY_DRAFT, ENROL_SECTIONS, clearDraft, saveDraft, type EnrolDraft } from "./types";
import { cityFromDistrict, dealsInFromExperience, experiencePayload, socialFields, socialFromLinks } from "./mapping";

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
const validDob = (v: string) => {
  const t = Date.parse(v);
  return !Number.isNaN(t) && t < Date.now() && t > Date.parse("1900-01-01");
};

const PROVINCE_LABELS = sortAZ(PROVINCES.map((p) => p.label));
const provinceValue = (label: string) => PROVINCES.find((p) => p.label === label)?.value ?? "";
const provinceText = (value: string) => PROVINCES.find((p) => p.value === value)?.label ?? "";
const LAST = ENROL_SECTIONS.length - 1;

type Errors = Record<string, string>;

/* ---------------- Brand ---------------- */

/** Season Marketing ka nishan: kaala dabba, orange chhat, "SM" */
export function SeasonMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#0a0a0a" />
      <path d="M9.5 17.5 20 9.5l10.5 8" fill="none" stroke="#ff6a00" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <text x="20" y="30.5" textAnchor="middle" fontFamily="inherit" fontSize="12.5" fontWeight="800" letterSpacing="0.5" fill="#fff">
        SM
      </text>
    </svg>
  );
}

/* ---------------- Category switch (form ke andar) ---------------- */

function CategorySwitch({ role, onChange, onOther, compact }: { role: IndividualEnrolRole; onChange: (r: IndividualEnrolRole) => void; onOther: () => void; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", off);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", off);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative min-w-0 max-w-full">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        title="Change category"
        className={`inline-flex max-w-full items-center gap-2 border border-[#8f8f8f] bg-white pl-1 pr-3 text-left transition-colors duration-300 hover:border-brand-500 ${compact ? "h-9" : "h-10"}`}
      >
        <span className={`flex shrink-0 items-center justify-center bg-brand-500 text-white ${compact ? "h-7 w-7" : "h-8 w-8"}`}>
          <FontAwesomeIcon icon={ROLE_ICONS[role]} className="h-3 w-3" />
        </span>
        <span className="min-w-0 truncate text-[13px]">
          <span className={`text-neutral-700 ${compact ? "hidden" : "max-[379px]:hidden"}`}>Registering as </span>
          <span className="font-bold text-ink">{ROLE_META[role].label}</span>
        </span>
        <FontAwesomeIcon icon={faChevronDown} className={`h-2.5 w-2.5 shrink-0 text-ink transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className={`absolute top-[calc(100%+4px)] z-50 w-[min(320px,calc(100vw-2rem))] overflow-hidden border border-neutral-400 bg-white p-1 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.3)] ${compact ? "right-0" : "left-0"}`}>
          <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.08em] text-neutral-700">Change category. Your answers stay.</p>
          <ul role="listbox" aria-label="Category">
            {INDIVIDUAL_ENROL_ROLES.map((r) => (
              <li key={r}>
                <button
                  type="button"
                  role="option"
                  aria-selected={r === role}
                  onClick={() => {
                    onChange(r);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-[14px] transition-colors ${r === role ? "bg-brand-50 font-semibold text-brand-800" : "text-ink hover:bg-neutral-100"}`}
                >
                  <FontAwesomeIcon icon={ROLE_ICONS[r]} className="h-3.5 w-4 text-neutral-700" />
                  <span className="flex-1">{ROLE_META[r].label}</span>
                  {r === role && <FontAwesomeIcon icon={faCheck} className="h-3 w-3 text-brand-600" />}
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onOther}
            className="mt-1 flex w-full items-center justify-between gap-2 border-t border-neutral-200 px-3 py-2.5 text-left text-[13px] font-semibold text-brand-700 hover:bg-brand-50"
          >
            <span className="flex items-center gap-2">
              <FontAwesomeIcon icon={faBuilding} className="h-3.5 w-3.5" /> A company or business? See all categories
            </span>
            <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Section card (PDF jaisa: number, title, line) ---------------- */

function Section({ n, children, action }: { n: number; children: ReactNode; action?: ReactNode }) {
  const s = ENROL_SECTIONS[n];
  return (
    <section className="border border-neutral-300 bg-[#f7f6f3] p-4 sm:p-6 2xl:p-7">
      <div className="mb-4 flex flex-wrap items-start gap-x-3 gap-y-3 border-b border-neutral-300 pb-3.5 sm:mb-5 sm:gap-x-3.5 sm:pb-4">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center bg-brand-600 text-[15px] font-bold text-white sm:h-10 sm:w-10">{n + 1}</span>
        <div className="min-w-0 flex-1 basis-[200px]">
          <h2 className="font-display text-[1.2rem] font-extrabold leading-tight tracking-tight text-ink sm:text-[1.45rem]">
            {s.title}
            {"optional" in s && s.optional && <span className="ml-1.5 align-middle text-[13px] font-semibold text-neutral-700">(optional)</span>}
          </h2>
          <p className="mt-0.5 text-[13.5px] leading-snug text-neutral-800 sm:text-[14px]">{s.text}</p>
        </div>
        {action && <div className="shrink-0 max-sm:w-full">{action}</div>}
      </div>
      {children}
    </section>
  );
}

const Grid = ({ cols = 2, children }: { cols?: 2 | 3 | 4; children: ReactNode }) => (
  <div
    className={`grid gap-x-3 gap-y-3.5 sm:gap-x-4 sm:gap-y-4 ${
      cols === 4 ? "sm:grid-cols-2 xl:grid-cols-4" : cols === 3 ? "sm:grid-cols-2 xl:grid-cols-3" : "sm:grid-cols-2"
    }`}
  >
    {children}
  </div>
);

/* ================================================================= */

export default function IndividualEnrolment({
  role,
  initial,
  initialStep = 0,
  restored,
  onRoleChange,
  onChangeRole,
}: {
  role: IndividualEnrolRole;
  initial?: EnrolDraft;
  initialStep?: number;
  restored?: boolean;
  /** Form ke andar category badli (data wahi rehta hai) */
  onRoleChange: (r: IndividualEnrolRole) => void;
  /** Sab categories wali screen (company / business ke liye) */
  onChangeRole: () => void;
}) {
  const router = useRouter();
  const topRef = useRef<HTMLDivElement>(null);
  const [d, setD] = useState<EnrolDraft>(initial ?? EMPTY_DRAFT);
  const [step, setStep] = useState(Math.min(initialStep, LAST));
  const [reached, setReached] = useState(Math.min(initialStep, LAST));
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [autoFilled, setAutoFilled] = useState<string[]>([]);
  const [savedAt, setSavedAt] = useState<number | null>(restored ? Date.now() : null);
  const [online, setOnline] = useState(true);
  const [showRestored, setShowRestored] = useState(!!restored);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [upload, setUpload] = useState<{ done: number; total: number; failed: string[]; redirectTo: string } | null>(null);

  const meta = ROLE_META[role];
  const cfg = ROLE_FORMS[role];

  /* ---------- auto save (har tabdeeli ke 400ms baad, aur page chhodte waqt) ---------- */
  const latest = useRef({ d, step, role });
  latest.current = { d, step, role };
  const persist = useCallback(() => {
    const { d: data, step: s, role: r } = latest.current;
    if (saveDraft({ role: r, step: s, data, savedAt: Date.now() })) setSavedAt(Date.now());
  }, []);

  useEffect(() => {
    const t = setTimeout(persist, 400);
    return () => clearTimeout(t);
  }, [d, step, role, persist]);

  // Category screen par jane (unmount) se pehle bhi save
  useEffect(() => () => persist(), [persist]);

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

  /* ---------- helpers ---------- */
  const set = <K extends keyof EnrolDraft>(key: K, value: EnrolDraft[K]) => {
    setD((p) => ({ ...p, [key]: value }));
    if (errors[key as string]) setErrors((p) => ({ ...p, [key as string]: "" }));
    if (autoFilled.includes(key as string)) setAutoFilled((a) => a.filter((x) => x !== key));
  };
  const txt = (key: keyof EnrolDraft) => (v: string) => set(key, v as never);

  const fromCnic = <span className="bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-800">From your CNIC</span>;
  const badgeFor = (k: string) => (autoFilled.includes(k) ? fromCnic : undefined);

  const districts = useMemo(() => districtsOf(d.province), [d.province]);
  const subjects = useMemo(() => subjectsOf(d.qualLevel), [d.qualLevel]);
  /** Sab cities ki societies, city wise aur A to Z */
  const allSocieties = useMemo(
    () => Object.entries(SOCIETIES_BY_CITY).sort(([a], [b]) => a.localeCompare(b)).map(([label, options]) => ({ label, options })),
    []
  );
  /** Section 7: chuni hui city ki societies sab se upar */
  const interestSocieties = useMemo(() => {
    const top = allSocieties.filter((g) => d.iCities.includes(g.label));
    return [...top, ...allSocieties.filter((g) => !d.iCities.includes(g.label))];
  }, [allSocieties, d.iCities]);
  /** Section 4: apne district / city ki societies upar */
  const businessSocieties = useMemo(() => {
    const mine = [d.city, d.district].filter(Boolean);
    const top = allSocieties.filter((g) => mine.includes(g.label));
    return [...top, ...allSocieties.filter((g) => !mine.includes(g.label))];
  }, [allSocieties, d.city, d.district]);

  /* ---------- validation (har section) ---------- */
  function validate(s: number): Errors {
    const e: Errors = {};
    if (s === 0) {
      if (!d.photo) e.photo = "Please add your profile picture.";
      if (d.name.trim().length < 2) e.name = "Enter your full name as on your CNIC.";
      if (d.fatherName.trim().length < 2) e.fatherName = "Enter your father's name.";
      if (!CNIC_RE.test(d.cnic)) e.cnic = "Enter your CNIC as 00000-0000000-0.";
      if (!validDob(d.dob)) e.dob = "Enter your date of birth.";
    }
    if (s === 1) {
      if (!MOBILE_RE.test(normMobile(d.phone))) e.phone = "Enter a valid mobile number, like 0300 1234567.";
      if (!d.sameWhatsapp && !MOBILE_RE.test(normMobile(d.whatsapp))) e.whatsapp = "Enter a valid WhatsApp number.";
      if (!EMAIL_RE.test(d.email.trim())) e.email = "Enter a valid email address.";
      if (!d.province) e.province = "Choose your province.";
      if (!d.district) e.district = "Choose your district.";
      if (d.address.trim().length < 5) e.address = "Enter your complete current address.";
    }
    if (s === 2) {
      if (!d.qualLevel) e.qualLevel = "Choose your highest qualification.";
      if (!d.qualSubject.trim()) e.qualSubject = "Type or choose your major subjects.";
      if (!/^(19|20)\d{2}$/.test(d.qualYear) || +d.qualYear > THIS_YEAR) e.qualYear = "Enter the year you passed, like 2018.";
    }
    if (s === 3) {
      if (d.bYears && !/^\d{1,2}$/.test(d.bYears)) e.bYears = "Enter years as a number, like 5.";
    }
    if (s === 5) {
      SOCIAL_FIELDS.forEach((f) => {
        const v = d.links[f.value]?.trim();
        if (v && !LINK_RE.test(v)) e[`link.${f.value}`] = "Remove spaces from the link.";
      });
    }
    if (s === 6) {
      if (!d.iCities.length) e.iCities = "Choose at least one city.";
      if (!d.iSocieties.length) e.iSocieties = "Choose or type at least one housing society.";
      if (!d.iTypes.length) e.iTypes = "Choose or type at least one business interest.";
    }
    if (s === 7) {
      if (!d.agreeTruth) e.agreeTruth = "Please confirm this.";
      if (!d.agreeConduct) e.agreeConduct = "Please accept the Code of Conduct.";
      if (!d.acceptTerms) e.acceptTerms = "Please accept the terms to continue.";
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
    const queue: { kind: "profile_photo"; file: File; label: string }[] = [];
    if (d.photo) queue.push({ kind: "profile_photo", file: dataUrlToFile(d.photo, "passport-photo.jpg"), label: "Profile picture" });
    const failed: string[] = [];
    setUpload({ done: 0, total: queue.length, failed, redirectTo });
    for (let i = 0; i < queue.length; i++) {
      const r = await uploadDocument(queue[i].kind, queue[i].file);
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
    const business = isBusinessRole(role);
    const social = socialFromLinks(d.links);
    const experience = experiencePayload(d.exp);
    const dealsIn = dealsInFromExperience(d.exp);
    const city = d.city || cityFromDistrict(d.province, d.district);

    const payload = {
      role,
      name: d.name.trim(),
      email: d.email.trim().toLowerCase(),
      phone: normMobile(d.phone),
      password,
      whatsapp: normMobile(d.sameWhatsapp ? d.phone : d.whatsapp),
      cnic: d.cnic,
      province: d.province,
      city,
      businessName: cfg.businessName ? t(d.bName) : undefined,
      jobRole: business && (JOB_ROLES as readonly string[]).includes(d.bRole) ? d.bRole : undefined,
      officeAddress: business ? t(d.bAddress) : undefined,
      areas: cfg.areas ? t([d.bWorkArea.trim(), ...d.bSocieties].filter(Boolean).join(", ").slice(0, 300)) : undefined,
      dealsIn: cfg.showDealsIn && dealsIn.length ? dealsIn : undefined,
      ...(business ? socialFields(d.links) : {}),
      whatsappUpdates: d.whatsappUpdates,
      agreeTruth: d.agreeTruth,
      agreeConduct: d.agreeConduct,
      acceptTerms: d.acceptTerms,
      enrolment: {
        version: 2,
        fatherName: d.fatherName.trim(),
        dob: d.dob,
        district: d.district,
        address: d.address.trim(),
        qualification: { level: d.qualLevel, subject: t(d.qualSubject), year: d.qualYear },
        business: {
          name: t(d.bName),
          establishedOn: t(d.bEstablished),
          yearsExperience: t(d.bYears),
          role: t(d.bRole),
          address: t(d.bAddress),
          workArea: t(d.bWorkArea),
          societies: d.bSocieties.length ? d.bSocieties : undefined,
        },
        experience,
        social: social.length ? social : undefined,
        interest: { cities: d.iCities, societies: d.iSocieties, types: d.iTypes },
      },
    };

    try {
      const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        const fe: Errors = data.fieldErrors ?? {};
        // Server ka error sahi section par le jao
        const where: Record<string, [number, string]> = {
          name: [0, "name"],
          cnic: [0, "cnic"],
          phone: [1, "phone"],
          whatsapp: [1, "whatsapp"],
          email: [1, "email"],
          city: [1, "district"],
          province: [1, "province"],
          password: [7, "password"],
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

  /* ---------- after submit ---------- */
  if (upload) {
    const finished = upload.done === upload.total;
    return (
      <div ref={topRef} className="mx-auto w-full max-w-xl rounded-3xl bg-white p-6 text-ink shadow-2xl sm:p-8">
        {!finished ? (
          <>
            <p className="text-lg font-bold">Enrollment submitted. Uploading your photo</p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-neutral-100">
              <div className="h-full rounded-full bg-brand-500 transition-[width]" style={{ width: `${(upload.done / Math.max(1, upload.total)) * 100}%` }} />
            </div>
            <p className="mt-3 text-sm text-neutral-600">
              {upload.done} of {upload.total} done. Please keep this page open.
            </p>
          </>
        ) : upload.failed.length ? (
          <>
            <FontAwesomeIcon icon={faTriangleExclamation} className="h-6 w-6 text-amber-600" />
            <p className="mt-3 text-lg font-bold">Enrollment submitted, some files did not upload</p>
            <p className="mt-1 text-sm text-neutral-700">Add them from My Profile: {upload.failed.join(", ")}.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/dashboard/profile" className="inline-flex h-11 items-center rounded-xl bg-brand-500 px-5 text-sm font-bold text-white">
                Add them now
              </Link>
              <Link href={upload.redirectTo} className="inline-flex h-11 items-center rounded-xl border border-neutral-300 px-5 text-sm font-bold">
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

  const next = step < LAST ? ENROL_SECTIONS[step + 1] : null;
  /** Pehle section ke baad category badalne ka chhota button (section ke heading ke saath) */
  const switchBtn = step > 0 ? <CategorySwitch compact role={role} onChange={onRoleChange} onOther={onChangeRole} /> : undefined;
  const savedLine = online ? (savedAt ? "Saved on this device" : "Auto save is on") : "Offline. Your answers are saved.";

  return (
    <div ref={topRef} className="mx-auto w-full max-w-[1200px] scroll-mt-3 2xl:max-w-[1360px]">
      <div className="overflow-visible rounded-3xl bg-white text-ink shadow-[0_30px_80px_-24px_rgba(0,0,0,0.6)] lg:grid lg:grid-cols-[310px_minmax(0,1fr)] 2xl:grid-cols-[340px_minmax(0,1fr)]">
        {/* ================= Sidebar (dark): sections + live preview ================= */}
        <aside className="relative rounded-t-3xl bg-ink text-white lg:rounded-l-3xl lg:rounded-tr-none">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-500/15 blur-2xl" />
          </div>
          <div className="relative p-4 sm:p-5 lg:sticky lg:top-3 lg:max-h-[calc(calc(100dvh/var(--z))_-_24px)] lg:overflow-y-auto lg:p-5 2xl:p-6 [scrollbar-width:thin]">
            {/* Mobile: preview strip + 8 hisson ki progress */}
            <div className="lg:hidden">
              <PreviewStrip d={d} onOpen={() => setPreviewOpen(true)} />
              <div className="mt-3.5 flex items-center justify-between text-[12px] font-semibold">
                <span className="text-white">
                  Section {step + 1} of {ENROL_SECTIONS.length}: <span className="text-brand-400">{ENROL_SECTIONS[step].short}</span>
                </span>
                <span className={`inline-flex items-center gap-1.5 font-medium ${online ? "text-white/55" : "text-amber-300"}`}>
                  <FontAwesomeIcon icon={online ? faCloud : faWifi} className="h-3 w-3" />
                  {online ? "Saved" : "Offline"}
                </span>
              </div>
              <ol className="mt-2 grid grid-cols-8 gap-1" aria-label="Progress">
                {ENROL_SECTIONS.map((s, i) => (
                  <li key={s.title}>
                    <button
                      type="button"
                      aria-label={`Section ${i + 1}: ${s.title}`}
                      disabled={i > reached}
                      onClick={() => goTo(i)}
                      className={`block h-1.5 w-full rounded-full transition-colors duration-300 ${i < step ? "bg-brand-500" : i === step ? "bg-white" : i <= reached ? "bg-white/40" : "bg-white/15"}`}
                    />
                  </li>
                ))}
              </ol>
            </div>

            {/* Desktop: sections list */}
            <p className="hidden text-[11px] font-bold uppercase tracking-[0.12em] text-white/50 lg:block">Form sections</p>
            <ol className="mt-2 hidden space-y-0.5 lg:block" aria-label="Progress">
              {ENROL_SECTIONS.map((x, i) => {
                const done = i < step || (i <= reached && i !== step);
                const cur = i === step;
                const can = i <= reached;
                return (
                  <li key={x.title} aria-current={cur ? "step" : undefined}>
                    <button
                      type="button"
                      disabled={!can}
                      onClick={() => goTo(i)}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors ${cur ? "bg-white/10" : can ? "hover:bg-white/5" : ""}`}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors ${
                          cur ? "bg-brand-500 text-white" : done ? "bg-white text-ink" : "border border-white/25 text-white/50"
                        }`}
                      >
                        {done && !cur ? <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" /> : i + 1}
                      </span>
                      <span className={`min-w-0 text-[13px] font-semibold leading-tight ${cur ? "text-white" : can ? "text-white/80" : "text-white/45"}`}>
                        {x.title}
                        {"optional" in x && x.optional && <span className="whitespace-nowrap font-normal text-white/40"> (optional)</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="mt-5 hidden lg:block">
              <p className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-white/50">
                Live preview <span className="font-semibold normal-case tracking-normal text-white/40">updates as you type</span>
              </p>
              <EnrolPreview d={d} role={role} />
            </div>

            <p className={`mt-4 hidden items-center gap-1.5 text-xs font-medium lg:flex ${online ? "text-white/55" : "text-amber-300"}`} aria-live="polite">
              <FontAwesomeIcon icon={online ? faCloud : faWifi} className="h-3 w-3" />
              {savedLine}
            </p>
          </div>
        </aside>

        {/* ================= Form ================= */}
        <form onSubmit={submit} noValidate className="min-w-0 px-3 pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pt-7 2xl:px-10">
          <StackedLabels>
            {/* Header (PDF jaisa): sirf pehle section par. Baqi sections seedha form se shuru hote hain. */}
            {step === 0 && (
              <header className="mb-5 px-0.5 sm:mb-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <SeasonMark className="h-10 w-10 shrink-0 sm:h-11 sm:w-11" />
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-extrabold leading-tight text-ink sm:text-base">Season Marketing Services</p>
                      <p className="truncate text-[12.5px] text-neutral-700 sm:text-[13px]">Real Estate Marketing Company</p>
                    </div>
                  </div>
                  <p className="hidden shrink-0 text-[13px] font-medium text-neutral-800 sm:block">Free registration · about 5 minutes</p>
                </div>
                <h1 className="mt-4 font-display text-[1.5rem] font-extrabold leading-[1.12] tracking-tight text-ink sm:mt-5 sm:text-[2rem] 2xl:text-[2.25rem]">{meta.label} Enrollment Form</h1>
                <p className="mt-1 text-[14px] text-neutral-800 sm:text-[15px]">Fill the 8 sections below in order. Fields marked optional can be left empty.</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <CategorySwitch role={role} onChange={onRoleChange} onOther={onChangeRole} />
                  <span className="text-[12.5px] font-medium text-neutral-700 sm:hidden">Free · about 5 minutes</span>
                </div>
              </header>
            )}

            <div className="space-y-4">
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
                        setD(EMPTY_DRAFT);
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

              {/* ================= 1. Personal Information ================= */}
              {step === 0 && (
                <Section n={0}>
                  <div className="space-y-4 sm:space-y-5">
                    <div data-err={!!errors.photo}>
                      <PassportPhotoField value={d.photo} onChange={(v) => set("photo", v)} error={errors.photo} />
                    </div>
                    <Grid cols={3}>
                      <F id="name" label="Full name" error={errors.name} badge={badgeFor("name")}>
                        <In id="name" autoComplete="name" placeholder="e.g. Ali Ahmed" value={d.name} onValue={txt("name")} ok={d.name.trim().length >= 2} maxLength={100} error={errors.name} />
                      </F>
                      <F id="fatherName" label="Father's name" error={errors.fatherName} badge={badgeFor("fatherName")}>
                        <In id="fatherName" placeholder="e.g. Ahmed Khan" value={d.fatherName} onValue={txt("fatherName")} ok={d.fatherName.trim().length >= 2} maxLength={100} error={errors.fatherName} />
                      </F>
                      <F id="cnic" label="CNIC number" error={errors.cnic} badge={badgeFor("cnic")}>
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
                              if (p) setD((x) => ({ ...x, cnic: c, province: p }));
                            }
                          }}
                          maxLength={15}
                          error={errors.cnic}
                          ok={CNIC_RE.test(d.cnic)}
                        />
                      </F>
                      <F id="dob" label="Date of birth" error={errors.dob}>
                        <In id="dob" type="date" max={new Date().toISOString().slice(0, 10)} min="1900-01-01" value={d.dob} onValue={txt("dob")} error={errors.dob} />
                      </F>
                    </Grid>
                  </div>
                </Section>
              )}

              {/* ================= 2. Contact Details & Address ================= */}
              {step === 1 && (
                <Section n={1} action={switchBtn}>
                  <div className="space-y-4 sm:space-y-5">
                    <Grid>
                      <F id="phone" label="Personal mobile number" error={errors.phone}>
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
                        label="WhatsApp number"
                        error={errors.whatsapp}
                        aside={
                          <label className="inline-flex shrink-0 cursor-pointer select-none items-center gap-1.5 whitespace-nowrap text-[12px] font-semibold text-ink sm:gap-2 sm:text-[12.5px]">
                            <span className="relative inline-flex">
                              <input type="checkbox" checked={d.sameWhatsapp} onChange={(e) => set("sameWhatsapp", e.target.checked)} className="peer sr-only" />
                              <span className="h-5 w-9 rounded-full bg-neutral-300 transition-colors peer-checked:bg-brand-500 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-500/25" />
                              <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
                            </span>
                            Same as personal number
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
                      <F id="email" label="Email (Gmail)" error={errors.email}>
                        <In
                          id="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          placeholder="name@gmail.com"
                          value={d.email}
                          onValue={txt("email")}
                          ok={EMAIL_RE.test(d.email.trim())}
                          maxLength={254}
                          error={errors.email}
                          icon={faEnvelope}
                        />
                      </F>
                    </Grid>
                    <div className="grid gap-x-3 gap-y-3.5 sm:grid-cols-2 sm:gap-x-4 sm:gap-y-4 xl:grid-cols-4">
                      <F id="province" label="Province" error={errors.province} badge={badgeFor("province")}>
                        <Dropdown
                          id="province"
                          value={provinceText(d.province)}
                          onChange={(label) => {
                            setD((p) => ({ ...p, province: provinceValue(label), district: "", city: "" }));
                            setErrors((p) => ({ ...p, province: "" }));
                          }}
                          options={PROVINCE_LABELS}
                          placeholder="Select"
                          error={errors.province}
                        />
                      </F>
                      <F id="district" label="District" error={errors.district}>
                        <Dropdown
                          id="district"
                          value={d.district}
                          onChange={(v) => {
                            setD((p) => ({ ...p, district: v, city: cityFromDistrict(p.province, v) }));
                            setErrors((p) => ({ ...p, district: "" }));
                          }}
                          options={districts}
                          placeholder="Select district"
                          disabled={!d.province}
                          error={errors.district}
                        />
                      </F>
                      <F id="address" label="Complete current address" error={errors.address} wide>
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
                    </div>
                  </div>
                </Section>
              )}

              {/* ================= 3. Educational Qualification ================= */}
              {step === 2 && (
                <Section n={2} action={switchBtn}>
                  <Grid>
                    <F id="qualLevel" label="Highest qualification" error={errors.qualLevel}>
                      <Dropdown
                        id="qualLevel"
                        value={d.qualLevel}
                        onChange={(v) => {
                          setD((p) => ({ ...p, qualLevel: v, qualSubject: "" }));
                          setErrors((p) => ({ ...p, qualLevel: "", qualSubject: "" }));
                        }}
                        options={QUALIFICATIONS.map((q) => q.level)}
                        placeholder="Select"
                        error={errors.qualLevel}
                      />
                    </F>
                    <F id="qualSubject" label="Major subjects" error={errors.qualSubject}>
                      <Combo id="qualSubject" value={d.qualSubject} onChange={txt("qualSubject")} options={subjects} placeholder="e.g. Civil Technology" error={errors.qualSubject} />
                    </F>
                    <F id="qualYear" label="Passing year" error={errors.qualYear}>
                      <In
                        id="qualYear"
                        inputMode="numeric"
                        placeholder="e.g. 2018"
                        value={d.qualYear}
                        onValue={(v) => set("qualYear", v.replace(/\D/g, "").slice(0, 4))}
                        ok={/^(19|20)\d{2}$/.test(d.qualYear) && +d.qualYear <= THIS_YEAR}
                        maxLength={4}
                        error={errors.qualYear}
                      />
                    </F>
                  </Grid>
                </Section>
              )}

              {/* ================= 4. Business Information (optional) ================= */}
              {step === 3 && (
                <Section n={3} action={switchBtn}>
                  <div className="space-y-4 sm:space-y-5">
                    <Grid cols={4}>
                      <F id="bName" label="Business name">
                        <In id="bName" placeholder="e.g. ABC Estate" value={d.bName} onValue={txt("bName")} maxLength={150} />
                      </F>
                      <F id="bEstablished" label="Date of establishment">
                        <In id="bEstablished" type="date" max={new Date().toISOString().slice(0, 10)} value={d.bEstablished} onValue={txt("bEstablished")} />
                      </F>
                      <F id="bYears" label="Years of experience" error={errors.bYears}>
                        <In id="bYears" inputMode="numeric" placeholder="e.g. 5" value={d.bYears} onValue={(v) => set("bYears", v.replace(/\D/g, "").slice(0, 2))} maxLength={2} error={errors.bYears} />
                      </F>
                      <F id="bRole" label="Your role">
                        <Dropdown id="bRole" value={d.bRole} onChange={txt("bRole")} options={sortAZ(BUSINESS_ROLES)} placeholder="Select" />
                      </F>
                    </Grid>
                    <Grid cols={3}>
                      <F id="bAddress" label="Business address">
                        <In id="bAddress" placeholder="Office no., building, road" value={d.bAddress} onValue={txt("bAddress")} maxLength={250} />
                      </F>
                      <F id="bWorkArea" label="Business work area">
                        <In id="bWorkArea" placeholder="e.g. F-6, F-7, Faisal Town" value={d.bWorkArea} onValue={txt("bWorkArea")} maxLength={250} />
                      </F>
                      <F id="bSocieties" label="Housing societies you work in">
                        <MultiSelect
                          id="bSocieties"
                          values={d.bSocieties}
                          onChange={(v) => set("bSocieties", v)}
                          options={[]}
                          groups={businessSocieties}
                          placeholder="e.g. Faisal Town, DHA, Bahria Town"
                          allowOther
                        />
                      </F>
                    </Grid>
                  </div>
                </Section>
              )}

              {/* ================= 5. Professional Experience ================= */}
              {step === 4 && (
                <Section n={4} action={switchBtn}>
                  <EnrolExperience value={d.exp} onChange={(v) => set("exp", v)} />
                </Section>
              )}

              {/* ================= 6. Social Media Accounts (optional) ================= */}
              {step === 5 && (
                <Section n={5} action={switchBtn}>
                  <div className="grid gap-x-3 gap-y-3.5 sm:grid-cols-2 sm:gap-x-4 sm:gap-y-4 2xl:grid-cols-4">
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
                              if (err) setErrors((p) => ({ ...p, [`link.${f.value}`]: "" }));
                            }}
                            maxLength={300}
                            error={err}
                            ok={!!d.links[f.value]?.trim() && LINK_RE.test(d.links[f.value].trim())}
                          />
                        </F>
                      );
                    })}
                  </div>
                </Section>
              )}

              {/* ================= 7. Future Business Interests ================= */}
              {step === 6 && (
                <Section n={6} action={switchBtn}>
                  <Grid cols={3}>
                    <F id="iCity" label="City" error={errors.iCities}>
                      <MultiSelect id="iCity" values={d.iCities} onChange={(v) => set("iCities", v)} options={ALL_CITIES} placeholder="Select city" allowOther max={40} error={errors.iCities} />
                    </F>
                    <F id="iSocieties" label="Housing societies" error={errors.iSocieties}>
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
                    <F id="iTypes" label="Business interest type" error={errors.iTypes}>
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
                </Section>
              )}

              {/* ================= 8. Declaration ================= */}
              {step === 7 && (
                <Section n={7} action={switchBtn}>
                  <div className="space-y-2.5">
                    {(
                      [
                        ["agreeTruth", <>I confirm the information is true and I am allowed to market the properties I list.</>],
                        [
                          "agreeConduct",
                          <>
                            I follow the Season Marketing{" "}
                            <Link href="/legal/listing-rules" target="_blank" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
                              Code of Conduct
                            </Link>
                            : no fake listings, honest prices, fair commission sharing.
                          </>,
                        ],
                        [
                          "acceptTerms",
                          <>
                            I agree to the{" "}
                            <Link href="/legal/terms" target="_blank" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
                              Terms
                            </Link>{" "}
                            and{" "}
                            <Link href="/legal/privacy" target="_blank" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
                              Privacy Policy
                            </Link>
                            , and allow my CNIC to be used only for verification.
                          </>,
                        ],
                        [
                          "whatsappUpdates",
                          <>
                            Send me leads and updates on WhatsApp <span className="text-neutral-700">(optional)</span>.
                          </>,
                        ],
                      ] as const
                    ).map(([key, label]) => {
                      const on = d[key];
                      const err = errors[key];
                      return (
                        <label
                          key={key}
                          data-err={!!err}
                          className={`flex cursor-pointer items-start gap-3 border bg-white px-3.5 py-3 text-[14px] leading-relaxed transition-colors duration-300 sm:text-[14.5px] ${
                            err ? "border-red-500" : on ? "border-brand-500 bg-brand-50/50" : "border-[#8f8f8f] hover:border-brand-500"
                          }`}
                        >
                          <input type="checkbox" checked={on} onChange={(e) => set(key, e.target.checked)} className="peer sr-only" />
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] border transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-brand-500/20 ${
                              on ? "border-brand-500 bg-brand-500 text-white" : "border-neutral-600 bg-white"
                            }`}
                          >
                            {on && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />}
                          </span>
                          <span className="text-ink">
                            {label}
                            {err && <span className="mt-0.5 block text-[12.5px] font-medium text-red-700">{err}</span>}
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="mt-5 border-t border-neutral-300 pt-5">
                    <p className="flex items-center gap-2 text-[15px] font-bold text-ink">
                      <FontAwesomeIcon icon={faLock} className="h-3.5 w-3.5 text-brand-600" /> Create your password
                    </p>
                    <p className="mb-3 mt-0.5 text-[13.5px] text-neutral-800">You will sign in with your email and this password.</p>
                    <Grid>
                      <F id="password" label="Password" error={errors.password}>
                        <PasswordField id="password" placeholder="Create a password" value={password} onValue={setPassword} error={errors.password} />
                      </F>
                      <F id="confirm" label="Confirm password" error={errors.confirm}>
                        <PasswordField id="confirm" placeholder="Type it again" value={confirm} onValue={setConfirm} error={errors.confirm} />
                      </F>
                      <div className="sm:col-span-2">
                        <PasswordRules password={password} />
                      </div>
                    </Grid>
                  </div>

                  {meta.needsReview && (
                    <p className="mt-4 border border-neutral-300 bg-white px-3.5 py-3 text-[13.5px] leading-relaxed text-neutral-800">
                      Our team checks every {meta.label.toLowerCase()} enrollment. You can use your dashboard straight away, and your public profile goes live after approval.
                    </p>
                  )}
                </Section>
              )}
            </div>
          </StackedLabels>

          {/* ---------- Back / Next: hamesha neeche chipke ---------- */}
          <div className="sticky bottom-0 z-30 -mx-3 mt-5 border-t border-neutral-200 bg-white/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:rounded-br-3xl lg:px-8 2xl:-mx-10 2xl:px-10 max-lg:rounded-b-3xl">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => goTo(step - 1)}
                disabled={loading || step === 0}
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 border border-[#8f8f8f] px-3.5 text-[15px] font-semibold text-ink transition-colors duration-300 hover:border-ink hover:bg-neutral-100 disabled:invisible sm:px-5"
              >
                <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" />
                Back
              </button>
              <span className="hidden flex-1 text-center text-[13px] font-medium text-neutral-800 md:block">
                Section {step + 1} of {ENROL_SECTIONS.length}
                {next && <span className="text-neutral-600"> · Next: {next.title}</span>}
              </span>
              <button
                type="submit"
                disabled={loading}
                className="ml-auto inline-flex h-12 flex-1 items-center justify-center gap-2 bg-brand-500 px-6 text-[15px] font-bold text-white transition-colors duration-300 hover:bg-brand-600 disabled:opacity-60 md:max-w-[260px]"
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

      {/* ---------- Preview (mobile sheet) ---------- */}
      {previewOpen && (
        <div className="fixed inset-0 z-[150] lg:hidden" role="dialog" aria-label="Preview">
          <button type="button" aria-label="Close preview" className="absolute inset-0 bg-black/55" onClick={() => setPreviewOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[calc(85dvh/var(--z))] overflow-y-auto rounded-t-3xl bg-ink p-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-ink">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-base font-bold text-white">Your profile preview</p>
              <button type="button" onClick={() => setPreviewOpen(false)} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white" aria-label="Close">
                <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
              </button>
            </div>
            <EnrolPreview d={d} role={role} />
          </div>
        </div>
      )}
    </div>
  );
}