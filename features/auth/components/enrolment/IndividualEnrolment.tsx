// FILE PATH: features/auth/components/enrolment/IndividualEnrolment.tsx   (REPLACE)
// Individuals ka sign up (Buyer, Property / Direct Owner, Agent, Consultant, Online Individual).
//   Step 1  Personal information
//   Step 2  Business experience (buyer / owner ke liye optional, "Skip" button)
//   Step 3  Interests
//   Finish  Password + agreements  ->  "Create account"
// - Right side live preview (mobile par "Preview" button).
// - Har tabdeeli is device par khud save hoti hai (bijli / internet jaye to bhi data rehta hai).
// - CNIC front se Name, Father name, CNIC no. khud bharte hain (user badal sakta hai).
"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faArrowRight,
  faBuilding,
  faCartShopping,
  faCheck,
  faCircleCheck,
  faCloud,
  faEnvelope,
  faGraduationCap,
  faHammer,
  faHandshake,
  faHouse,
  faIdCard,
  faLocationDot,
  faMapLocationDot,
  faShareNodes,
  faStar,
  faWallet,
  faHandHoldingDollar,
  faKey,
  faLock,
  faPhone,
  faPlus,
  faTrashCan,
  faTriangleExclamation,
  faWifi,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { Alert, PasswordInput, PasswordRules, WhatsAppIcon, passwordOk, uploadDocument } from "@/features/auth/components/AuthUI";
import { ROLE_ICONS } from "@/features/auth/components/RoleSelector";
import { ROLE_META, type PublicRoleId } from "@/lib/auth/role-config";
import { INTERESTS, JOB_ROLES, PROVINCES, ROLE_FORMS, isBusinessRole } from "@/lib/auth/role-fields";
import { citiesOf, districtsOf, provinceFromCnic, ALL_CITIES } from "@/lib/constants/pakistan-locations";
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
  societiesFor,
  subjectsOf,
  type DealKey,
} from "@/lib/constants/enrolment-options";
import { Dropdown, F, Group, In, MultiSelect, OTHER, OptionCard, Pill } from "./EnrolUI";
import { BusinessDocsField, CnicPhotos, PassportPhotoField } from "./EnrolMedia";
import EnrolPreview, { PreviewStrip } from "./EnrolPreview";
import { SocialBadge } from "./SocialIcons";
import { ENROL_STEPS } from "./CategoryPicker";
import { dataUrlToFile } from "./imageTools";
import { EMPTY_DRAFT, clearDraft, saveDraft, type EnrolDraft } from "./types";
import { dealsInFrom, socialFields } from "./mapping";

const MOBILE_RE = /^03\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CNIC_RE = /^\d{5}-\d{7}-\d$/;
const URL_RE = /^https?:\/\/\S+\.\S+$/i;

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

const PROVINCE_LABELS = sortAZ(PROVINCES.map((p) => p.label));
const provinceValue = (label: string) => PROVINCES.find((p) => p.label === label)?.value ?? "";
const provinceText = (value: string) => PROVINCES.find((p) => p.value === value)?.label ?? "";

const DEAL_ICONS: Record<DealKey, IconDefinition> = {
  buying: faCartShopping,
  selling: faHandHoldingDollar,
  rent: faKey,
  construction: faHammer,
};
type Errors = Record<string, string>;

export default function IndividualEnrolment({
  role,
  initial,
  initialStep = 0,
  restored,
  onChangeRole,
}: {
  role: PublicRoleId;
  initial?: EnrolDraft;
  initialStep?: number;
  restored?: boolean;
  onChangeRole: () => void;
}) {
  const router = useRouter();
  const topRef = useRef<HTMLDivElement>(null);
  const [d, setD] = useState<EnrolDraft>(initial ?? EMPTY_DRAFT);
  const [step, setStep] = useState(initialStep);
  /** Business registration documents (optional). Files draft me save nahi hoteen, account banne ke baad upload hoti hain. */
  const [bizDocs, setBizDocs] = useState<File[]>([]);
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
  const bizOptional = businessStepOptional(role);
  const TOTAL = 4; // 3 steps + finish

  /* ---------- auto save (har tabdeeli ke 400ms baad, aur page chhodte waqt) ---------- */
  const latest = useRef({ d, step });
  latest.current = { d, step };
  const persist = useCallback(() => {
    if (saveDraft({ role, step: latest.current.step, data: latest.current.d, savedAt: Date.now() })) setSavedAt(Date.now());
  }, [role]);

  useEffect(() => {
    const t = setTimeout(persist, 400);
    return () => clearTimeout(t);
  }, [d, step, persist]);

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

  const fromCnic = <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700">From your CNIC</span>;
  const badgeFor = (k: string) => (autoFilled.includes(k) ? fromCnic : undefined);

  const districts = useMemo(() => districtsOf(d.province), [d.province]);
  const cities = useMemo(() => citiesOf(d.province, d.district), [d.province, d.district]);
  const subjects = useMemo(() => subjectsOf(d.qualLevel), [d.qualLevel]);
  const allSocieties = useMemo(
    () => Object.entries(SOCIETIES_BY_CITY).sort(([a], [b]) => a.localeCompare(b)).map(([label, options]) => ({ label, options })),
    []
  );
  // Chuni hui cities ki societies upar, phir baqi sab (search poore Pakistan me chalti hai)
  const interestSocieties = useMemo(() => {
    const chosen = societiesFor(d.iCities).map((g) => ({ label: g.city, options: g.names }));
    const rest = allSocieties.filter((g) => !d.iCities.includes(g.label));
    return [...chosen, ...rest];
  }, [d.iCities, allSocieties]);

  const cityValue = d.city === OTHER ? d.cityText.trim() : d.city;
  const subjectValue = d.qualSubject === OTHER ? d.qualSubjectText.trim() : d.qualSubject;

  /* ---------- validation ---------- */
  function validate(s: number): Errors {
    const e: Errors = {};
    if (s === 0) {
      if (!d.photo) e.photo = "Please add your profile picture.";
      if (d.name.trim().length < 2) e.name = "Enter your full name as on your CNIC.";
      if (d.fatherName.trim().length < 2) e.fatherName = "Enter your father's name.";
      if (!CNIC_RE.test(d.cnic)) e.cnic = "Enter your CNIC as 00000-0000000-0.";
      if (!d.cnicFront) e.cnicFront = "Add the front photo.";
      if (!d.cnicBack) e.cnicBack = "Add the back photo.";
      if (!MOBILE_RE.test(normMobile(d.phone))) e.phone = "Enter a valid mobile number, like 0300 1234567.";
      if (!d.sameWhatsapp && !MOBILE_RE.test(normMobile(d.whatsapp))) e.whatsapp = "Enter a valid WhatsApp number.";
      if (d.businessPhone.trim() && !MOBILE_RE.test(normMobile(d.businessPhone))) e.businessPhone = "Enter a valid number or leave it empty.";
      if (!EMAIL_RE.test(d.email.trim())) e.email = "Enter a valid email address.";
      if (!d.province) e.province = "Choose your province.";
      if (!d.district) e.district = "Choose your district.";
      if (!d.city) e.city = "Choose your city.";
      else if (d.city === OTHER && d.cityText.trim().length < 2) e.cityText = "Type your city name.";
      if (d.address.trim().length < 5) e.address = "Enter your address.";
      if (!d.qualLevel) e.qualLevel = "Choose your qualification.";
    }
    if (s === 1) {
      if (d.bEmail.trim() && !EMAIL_RE.test(d.bEmail.trim())) e.bEmail = "Enter a valid email or leave it empty.";
      if (!bizOptional) {
        if (!d.bRole) e.bRole = "Choose your role.";
        if (!Object.keys(d.deals).length) e.deals = "Choose at least one: Buying, Selling, Rent or Construction.";
      }
      d.social.forEach((s2, i) => {
        if (s2.url.trim() && !URL_RE.test(s2.url.trim())) e[`social.${i}`] = "Link must start with https://";
      });
    }
    if (s === 2) {
      if (!d.iCities.length) e.iCities = "Choose at least one city.";
      if (!d.iTypes.length) e.iTypes = "Choose at least one property type.";
    }
    if (s === 3) {
      if (!passwordOk(password)) e.password = "Your password does not meet all the rules.";
      if (password !== confirm) e.confirm = "Passwords do not match.";
      if (!d.agreeTruth) e.agreeTruth = "Please confirm this.";
      if (!d.agreeConduct) e.agreeConduct = "Please accept the Code of Conduct.";
      if (!d.acceptTerms) e.acceptTerms = "Please accept the terms to continue.";
    }
    return e;
  }

  const goTo = (i: number) => {
    setStep(i);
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

  /* ---------- CNIC se auto details ---------- */
  const onDetected = (x: { name?: string; fatherName?: string; cnic?: string }) => {
    const filled: string[] = [];
    setD((p) => {
      const n = { ...p };
      if (x.name && !p.name.trim()) {
        n.name = x.name;
        filled.push("name");
      }
      if (x.fatherName && !p.fatherName.trim()) {
        n.fatherName = x.fatherName;
        filled.push("fatherName");
      }
      if (x.cnic && !p.cnic) {
        n.cnic = x.cnic;
        filled.push("cnic");
      }
      const prov = provinceFromCnic(n.cnic);
      if (prov && !p.province) {
        n.province = prov;
        filled.push("province");
      }
      return n;
    });
    setTimeout(() => setAutoFilled((a) => Array.from(new Set([...a, ...filled]))), 0);
  };

  /* ---------- submit ---------- */
  async function uploadAll(redirectTo: string) {
    const queue: { kind: "profile_photo" | "cnic" | "licence_doc"; file: File; label: string }[] = [];
    if (d.photo) queue.push({ kind: "profile_photo", file: dataUrlToFile(d.photo, "passport-photo.jpg"), label: "Profile picture" });
    if (d.cnicFront) queue.push({ kind: "cnic", file: dataUrlToFile(d.cnicFront, "cnic-front.jpg"), label: "CNIC front" });
    if (d.cnicBack) queue.push({ kind: "cnic", file: dataUrlToFile(d.cnicBack, "cnic-back.jpg"), label: "CNIC back" });
    bizDocs.forEach((f, i) => queue.push({ kind: "licence_doc", file: f, label: `Registration document ${i + 1}` }));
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
    if (step < TOTAL - 1) return goTo(step + 1);

    for (let i = 0; i < TOTAL; i++) {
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
    const social = d.social.filter((s) => s.url.trim()).map((s) => ({ platform: s.platform, url: s.url.trim() }));
    const sf = socialFields(social);
    const deals = Object.fromEntries(Object.entries(d.deals).map(([k, v]) => [k, v ?? []]));

    const payload = {
      role,
      name: d.name.trim(),
      email: d.email.trim().toLowerCase(),
      phone: normMobile(d.phone),
      password,
      whatsapp: normMobile(d.sameWhatsapp ? d.phone : d.whatsapp),
      cnic: d.cnic,
      province: d.province,
      city: cityValue,
      businessName: cfg.businessName ? t(d.bName) : undefined,
      jobRole: business && (JOB_ROLES as readonly string[]).includes(d.bRole) ? d.bRole : undefined,
      officeAddress: business ? t(d.bOffice || d.bAddress) : undefined,
      areas: cfg.areas && d.bSocieties.length ? d.bSocieties.join(", ").slice(0, 300) : undefined,
      dealsIn: cfg.showDealsIn && Object.keys(d.deals).length ? dealsInFrom(d.deals) : undefined,
      ...(business ? sf : {}),
      interests: d.services.length ? d.services : undefined,
      whatsappUpdates: d.whatsappUpdates,
      agreeTruth: d.agreeTruth,
      agreeConduct: d.agreeConduct,
      acceptTerms: d.acceptTerms,
      enrolment: {
        version: 1,
        fatherName: d.fatherName.trim(),
        district: d.district,
        address: d.address.trim(),
        businessPhone: d.businessPhone.trim() ? normMobile(d.businessPhone) : undefined,
        qualification: d.qualLevel ? { level: d.qualLevel, subject: subjectValue || undefined } : undefined,
        business: {
          name: t(d.bName),
          establishedOn: t(d.bEstablished),
          email: t(d.bEmail.toLowerCase()),
          role: t(d.bRole),
          address: t(d.bAddress),
          officeAddress: t(d.bOffice),
          societies: d.bSocieties.length ? d.bSocieties : undefined,
        },
        deals,
        social: social.length ? social : undefined,
        interest: {
          cities: d.iCities,
          propertyTypes: d.iTypes,
          societies: d.iSocieties.length ? d.iSocieties : undefined,
          budget: t(d.budget),
        },
      },
    };

    try {
      const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        const fe: Errors = data.fieldErrors ?? {};
        const map: Record<string, string> = { phone: "phone", whatsapp: "whatsapp", email: "email", cnic: "cnic", name: "name" };
        const first = Object.keys(fe)[0];
        if (first && map[first]) {
          goTo(0);
          setTimeout(() => showErrors({ [map[first]]: fe[first] }), 60);
        }
        setFormError(data.error || "We could not create your account. Please try again.");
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
            <p className="text-lg font-bold">Account created. Uploading your photos</p>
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
            <p className="mt-3 text-lg font-bold">Account created, some photos did not upload</p>
            <p className="mt-1 text-sm text-neutral-600">Add them from My Profile: {upload.failed.join(", ")}.</p>
            <div className="mt-5 flex gap-3">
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

  /* ---------- UI parts ---------- */
  const stepTitle = [
    { t: "Personal information", s: "As written on your CNIC. Only our team sees your CNIC." },
    { t: "Business experience", s: bizOptional ? "Fill this only if you run a property business, otherwise press Skip." : "Tell buyers and owners what you deal in." },
    { t: "Your interests", s: "We use this to send you the right properties and leads." },
    { t: "Secure your account", s: "Last step. You will sign in with your email and this password." },
  ][step];

  const deals = d.deals;
  const toggleDeal = (k: DealKey, on: boolean) => {
    const n = { ...deals };
    if (on) n[k] = n[k] ?? [];
    else delete n[k];
    set("deals", n);
    if (errors.deals) setErrors((p) => ({ ...p, deals: "" }));
  };
  const toggleDealOption = (k: DealKey, opt: string) => {
    const cur = deals[k] ?? [];
    set("deals", { ...deals, [k]: cur.includes(opt) ? cur.filter((x) => x !== opt) : [...cur, opt] });
  };

  return (
    <div ref={topRef} className="mx-auto w-full max-w-[1180px] scroll-mt-3">
      <div className="rounded-3xl bg-[#eeece7] text-ink shadow-[0_30px_80px_-24px_rgba(0,0,0,0.6)] lg:grid lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* ---------- Sidebar (dark): steps + live preview ---------- */}
        <aside className="relative overflow-hidden rounded-t-3xl bg-ink text-white lg:rounded-l-3xl lg:rounded-tr-none">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-500/15 blur-2xl" />
          <div className="relative p-4 sm:p-5 lg:sticky lg:top-3 lg:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white">
                  <FontAwesomeIcon icon={ROLE_ICONS[role]} className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{meta.label}</p>
                  <button type="button" onClick={onChangeRole} className="text-xs font-semibold text-brand-400 hover:underline">
                    Change category
                  </button>
                </div>
              </div>
              <span className={`inline-flex shrink-0 items-center gap-1.5 text-[11px] font-medium lg:hidden ${online ? "text-white/55" : "text-amber-300"}`}>
                <FontAwesomeIcon icon={online ? faCloud : faWifi} className="h-3 w-3" />
                {online ? "Auto saved" : "Offline"}
              </span>
            </div>

            {/* Live preview: desktop par poora card, mobile par patli strip */}
            <div className="mt-5 hidden lg:block">
              <p className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-white/50">
                Live preview <span className="font-semibold normal-case tracking-normal text-white/40">updates as you type</span>
              </p>
              <EnrolPreview d={d} role={role} />
            </div>
            <div className="mt-3.5 lg:hidden">
              <PreviewStrip d={d} onOpen={() => setPreviewOpen(true)} />
            </div>

            {/* Mobile: patli progress */}
            <ol className="mt-4 grid grid-cols-4 gap-1.5 lg:hidden" aria-label="Progress">
              {["Personal", "Business", "Interests", "Finish"].map((label, i) => (
                <li key={label} aria-current={i === step ? "step" : undefined}>
                  <button type="button" disabled={i >= step} onClick={() => goTo(i)} className="w-full text-left disabled:cursor-default">
                    <span className={`block h-1.5 rounded-full transition-colors duration-300 ${i < step ? "bg-brand-500" : i === step ? "bg-white" : "bg-white/15"}`} />
                    <span className={`mt-1.5 block truncate text-[11px] font-semibold ${i === step ? "text-white" : i < step ? "text-brand-400" : "text-white/45"}`}>{label}</span>
                  </button>
                </li>
              ))}
            </ol>

            {/* Desktop: steps list */}
            <ol className="mt-5 hidden space-y-0.5 lg:block" aria-label="Progress">
              {[
                { t: ENROL_STEPS[0], s: "Identity, contact, location" },
                { t: ENROL_STEPS[1], s: "Your work and deals" },
                { t: ENROL_STEPS[2], s: "Cities, types, budget" },
                { t: "Finish", s: "Password and agreements" },
              ].map((x, i) => {
                const done = i < step;
                const cur = i === step;
                return (
                  <li key={x.t} aria-current={cur ? "step" : undefined}>
                    <button
                      type="button"
                      disabled={!done}
                      onClick={() => goTo(i)}
                      className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-1.5 text-left transition-colors ${cur ? "bg-white/10" : done ? "hover:bg-white/5" : ""}`}
                    >
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-bold transition-colors ${
                          done ? "bg-brand-500 text-white" : cur ? "bg-white text-ink" : "border border-white/25 text-white/50"
                        }`}
                      >
                        {done ? <FontAwesomeIcon icon={faCheck} className="h-3 w-3" /> : i < 3 ? i + 1 : <FontAwesomeIcon icon={faLock} className="h-3 w-3" />}
                      </span>
                      <span className="min-w-0">
                        <span className={`block text-sm font-semibold ${cur ? "text-white" : done ? "text-white/85" : "text-white/55"}`}>{x.t}</span>
                        <span className="block text-[12px] text-white/50">{x.s}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>


            <p className={`mt-4 hidden items-center gap-1.5 text-xs font-medium lg:flex ${online ? "text-white/55" : "text-amber-300"}`} aria-live="polite">
              <FontAwesomeIcon icon={online ? faCloud : faWifi} className="h-3 w-3" />
              {online ? (savedAt ? "Saved on this device" : "Auto save is on") : "Offline. Your answers are saved."}
            </p>
          </div>
        </aside>

          {/* ---------- Form ---------- */}
          <form onSubmit={submit} noValidate className="min-w-0 px-3 pb-0 pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pt-7">
            <div className="mb-4 px-1 sm:mb-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-600">{step < 3 ? `Step ${step + 1} of 3` : "Last step"}</p>
              <h1 className="mt-1 font-display text-[1.375rem] font-extrabold leading-tight tracking-tight sm:text-[1.7rem]">{stepTitle.t}</h1>
              <p className="mt-1 text-[13.5px] text-neutral-600">{stepTitle.s}</p>
            </div>

            {showRestored && (
              <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[13px] text-emerald-900">
                <span className="flex items-center gap-2">
                  <FontAwesomeIcon icon={faCircleCheck} className="h-3.5 w-3.5" /> Welcome back. We kept your answers.
                </span>
                <span className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      clearDraft();
                      setD(EMPTY_DRAFT);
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

            {formError && (
              <div className="mb-5">
                <Alert>{formError}</Alert>
              </div>
            )}

            {/* ================= STEP 1 ================= */}
            {step === 0 && (
              <div className="space-y-5 sm:space-y-6">
                <Group icon={faIdCard} title="Identity">
                  <div className="sm:col-span-2" data-err={!!errors.photo}>
                    <PassportPhotoField value={d.photo} onChange={(v) => set("photo", v)} error={errors.photo} />
                  </div>
                  <F id="name" label="Full name" error={errors.name} badge={badgeFor("name")}>
                    <In id="name" autoComplete="name" placeholder="e.g. Muhammad Ali" value={d.name} onValue={txt("name")} ok={d.name.trim().length >= 2} maxLength={100} error={errors.name} />
                  </F>
                  <F id="fatherName" label="Father's name" error={errors.fatherName} badge={badgeFor("fatherName")}>
                    <In id="fatherName" placeholder="e.g. Muhammad Akram" value={d.fatherName} onValue={txt("fatherName")} ok={d.fatherName.trim().length >= 2} maxLength={100} error={errors.fatherName} />
                  </F>
                  <F id="cnic" label="CNIC number" error={errors.cnic} badge={badgeFor("cnic")} hint="Upload your CNIC below and we fill your name and number for you." wide>
                    <In
                      id="cnic"
                      inputMode="numeric"
                      placeholder="35202-1234567-1"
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
                      icon={faLock}
                      ok={CNIC_RE.test(d.cnic)}
                    />
                  </F>
                  <div className="sm:col-span-2" data-err={!!(errors.cnicFront || errors.cnicBack)}>
                    <CnicPhotos
                      front={d.cnicFront}
                      back={d.cnicBack}
                      onFront={(v) => set("cnicFront", v)}
                      onBack={(v) => set("cnicBack", v)}
                      onDetected={onDetected}
                      errors={{ front: errors.cnicFront, back: errors.cnicBack }}
                    />
                  </div>
                </Group>

                <Group icon={faPhone} title="Contact">
                  <F id="phone" label="Personal number" error={errors.phone}>
                    <In id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" value={d.phone} onValue={(v) => set("phone", fmtMobile(v))} ok={MOBILE_RE.test(normMobile(d.phone))} error={errors.phone} icon={faPhone} />
                  </F>
                  <F
                    id="whatsapp"
                    label="WhatsApp number"
                    error={errors.whatsapp}
                    hint={
                      <label className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-semibold text-neutral-700">
                        <input type="checkbox" checked={d.sameWhatsapp} onChange={(e) => set("sameWhatsapp", e.target.checked)} className="h-3.5 w-3.5 accent-[#ff6a00]" />
                        Same as my personal number
                      </label>
                    }
                  >
                    <In
                      id="whatsapp"
                      type="tel"
                      inputMode="tel"
                      placeholder="0300 1234567"
                      value={d.sameWhatsapp ? d.phone : d.whatsapp}
                      onValue={(v) => set("whatsapp", fmtMobile(v))}
                      disabled={d.sameWhatsapp}
                      error={errors.whatsapp}
                      icon={faPhone}
                      suffix={<WhatsAppIcon className="h-4 w-4 text-[#25D366]" />}
                    />
                  </F>
                  <F id="businessPhone" label="Business number" optional error={errors.businessPhone}>
                    <In id="businessPhone" type="tel" inputMode="tel" placeholder="0300 1234567" value={d.businessPhone} onValue={(v) => set("businessPhone", fmtMobile(v))} ok={MOBILE_RE.test(normMobile(d.businessPhone))} error={errors.businessPhone} icon={faPhone} />
                  </F>
                  <F id="email" label="Email address" error={errors.email}>
                    <In id="email" type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" value={d.email} onValue={txt("email")} ok={EMAIL_RE.test(d.email.trim())} maxLength={254} error={errors.email} icon={faEnvelope} />
                  </F>
                </Group>

                <Group icon={faLocationDot} title="Location">
                  <F id="province" label="Province" error={errors.province} badge={badgeFor("province")}>
                    <Dropdown
                      id="province"
                      value={provinceText(d.province)}
                      onChange={(label) => {
                        setD((p) => ({ ...p, province: provinceValue(label), district: "", city: "" }));
                        setErrors((p) => ({ ...p, province: "" }));
                      }}
                      options={PROVINCE_LABELS}
                      placeholder="Select province"
                      error={errors.province}
                    />
                  </F>
                  <F id="district" label="District" error={errors.district}>
                    <Dropdown
                      id="district"
                      value={d.district}
                      onChange={(v) => {
                        setD((p) => ({ ...p, district: v, city: citiesOf(p.province, v).length === 1 ? citiesOf(p.province, v)[0] : "" }));
                        setErrors((p) => ({ ...p, district: "" }));
                      }}
                      options={districts}
                      placeholder={d.province ? "Select district" : "Choose province first"}
                      disabled={!d.province}
                      error={errors.district}
                    />
                  </F>
                  <F id="city" label="City" error={errors.city}>
                    <Dropdown
                      id="city"
                      value={d.city}
                      onChange={txt("city")}
                      options={cities}
                      placeholder={d.district ? "Select city" : "Choose district first"}
                      disabled={!d.district}
                      allowOther
                      withOtherOption
                      error={errors.city}
                    />
                  </F>
                  {d.city === OTHER && (
                    <F id="cityText" label="Your city / town" error={errors.cityText}>
                      <In id="cityText" value={d.cityText} onValue={txt("cityText")} maxLength={60} error={errors.cityText} ok={d.cityText.trim().length >= 2} autoFocus />
                    </F>
                  )}
                  <F id="address" label="Address" error={errors.address}>
                    <In id="address" autoComplete="street-address" placeholder="House no, street no, town, society" value={d.address} onValue={txt("address")} ok={d.address.trim().length >= 5} maxLength={250} error={errors.address} />
                  </F>
                </Group>

                <Group icon={faGraduationCap} title="Education">
                  <F id="qualLevel" label="Qualification" error={errors.qualLevel}>
                    <Dropdown
                      id="qualLevel"
                      value={d.qualLevel}
                      onChange={(v) => setD((p) => ({ ...p, qualLevel: v, qualSubject: "", qualSubjectText: "" }))}
                      options={QUALIFICATIONS.map((q) => q.level)}
                      placeholder="Select qualification"
                      error={errors.qualLevel}
                    />
                  </F>
                  <F id="qualSubject" label="Subject / program" optional>
                    <Dropdown
                      id="qualSubject"
                      value={d.qualSubject}
                      onChange={txt("qualSubject")}
                      options={subjects}
                      placeholder={!d.qualLevel ? "Choose qualification first" : "Select subject"}
                      disabled={!d.qualLevel}
                      allowOther
                      withOtherOption
                    />
                  </F>
                  {d.qualSubject === OTHER && (
                    <F id="qualSubjectText" label="Your subject / program" optional>
                      <In id="qualSubjectText" value={d.qualSubjectText} onValue={txt("qualSubjectText")} maxLength={80} ok={d.qualSubjectText.trim().length >= 2} autoFocus />
                    </F>
                  )}
                </Group>
              </div>
            )}

            {/* ================= STEP 2 ================= */}
            {step === 1 && (
              <div className="space-y-5 sm:space-y-6">
                <Group icon={faBuilding} title="Your business">
                  <F id="bName" label={role === "online_seller" ? "Business / page name" : "Business name"}>
                    <In id="bName" autoComplete="organization" placeholder="e.g. Ali Estate" value={d.bName} onValue={txt("bName")} ok maxLength={150} icon={faBuilding} />
                  </F>
                  <F id="bEstablished" label="Date of establishment">
                    <In id="bEstablished" type="date" max={new Date().toISOString().slice(0, 10)} value={d.bEstablished} onValue={txt("bEstablished")} />
                  </F>
                  <F id="bEmail" label="Business email" error={errors.bEmail}>
                    <In id="bEmail" type="email" inputMode="email" placeholder="office@business.com" value={d.bEmail} onValue={txt("bEmail")} ok={EMAIL_RE.test(d.bEmail.trim())} maxLength={254} error={errors.bEmail} icon={faEnvelope} />
                  </F>
                  <F id="bRole" label="Your role" error={errors.bRole}>
                    <Dropdown id="bRole" value={d.bRole} onChange={txt("bRole")} options={sortAZ(BUSINESS_ROLES)} placeholder="Select your role" error={errors.bRole} />
                  </F>
                  <F id="bAddress" label="Business address">
                    <In id="bAddress" placeholder="Building, street, area, city" value={d.bAddress} onValue={txt("bAddress")} ok maxLength={250} />
                  </F>
                  <F id="bOffice" label="Business area / office location">
                    <In id="bOffice" placeholder="e.g. Office 12, Block B, Gulberg Greens" value={d.bOffice} onValue={txt("bOffice")} ok maxLength={250} />
                  </F>
                  <F id="bSocieties" label="Societies you work in">
                    <MultiSelect id="bSocieties" values={d.bSocieties} onChange={(v) => set("bSocieties", v)} options={[]} groups={allSocieties} placeholder="Select societies" allowOther />
                  </F>
                  <div id="bDocsBox" className="sm:col-span-2">
                    <p className="mb-1.5 px-1 text-[13px] font-bold text-ink">
                      Business registration documents <span className="font-normal text-neutral-400">(optional)</span>
                    </p>
                    <p className="mb-2 px-1 text-[12.5px] leading-snug text-neutral-600">
                      If your business is registered, kindly upload your registration certificate (SECP, NTN, chamber of commerce or society licence).
                    </p>
                    <BusinessDocsField files={bizDocs} onChange={setBizDocs} />
                  </div>
                </Group>

                <Group icon={faHandshake} title="What do you deal in?" text="Select all that apply. Options open for what you pick.">
                  <div className="grid grid-cols-2 gap-2.5 sm:col-span-2 lg:grid-cols-4" data-err={!!errors.deals}>
                    {DEAL_KINDS.map((k) => (
                      <OptionCard key={k.key} checked={!!deals[k.key]} onChange={(on) => toggleDeal(k.key, on)} title={k.label} text={k.text} icon={DEAL_ICONS[k.key]} />
                    ))}
                  </div>
                  {errors.deals && <p className="text-[13px] font-medium text-red-600 sm:col-span-2">{errors.deals}</p>}
                  {DEAL_KINDS.filter((k) => deals[k.key]).map((k) => {
                    const cur = deals[k.key] ?? [];
                    const all = cur.length === k.options.length;
                    return (
                      <div key={k.key} className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 sm:col-span-2">
                        <div className="mb-2.5 flex items-center justify-between gap-2">
                          <p className="flex items-center gap-2 text-[13px] font-bold">
                            <FontAwesomeIcon icon={DEAL_ICONS[k.key]} className="h-3 w-3 text-brand-600" />
                            {k.key === "construction" ? "Construction services" : `${k.label}: property types`}
                          </p>
                          <button
                            type="button"
                            onClick={() => set("deals", { ...deals, [k.key]: all ? [] : [...k.options] })}
                            className="text-[12px] font-semibold text-brand-700 hover:underline"
                          >
                            {all ? "Clear" : "Select all"}
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {k.options.map((o) => (
                            <Pill key={o} on={cur.includes(o)} onClick={() => toggleDealOption(k.key, o)}>
                              {o}
                            </Pill>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </Group>

                <Group icon={faShareNodes} title="Social media" text="Add only the ones you use.">
                  <div className="flex flex-wrap gap-1.5 sm:col-span-2">
                    {SOCIAL_PLATFORMS.filter((p) => !d.social.some((s) => s.platform === p.value)).map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => set("social", [...d.social, { platform: p.value, url: "" }])}
                        className="inline-flex h-9 items-center gap-2 rounded-full border border-dashed border-neutral-300 px-3.5 text-[13px] font-semibold text-ink transition-colors hover:border-ink hover:bg-neutral-50"
                      >
                        <FontAwesomeIcon icon={faPlus} className="h-2.5 w-2.5 text-brand-500" />
                        <SocialBadge platform={p.value} size={18} />
                        {p.label}
                      </button>
                    ))}
                  </div>
                  {d.social.map((s, i) => {
                    const p = SOCIAL_PLATFORMS.find((x) => x.value === s.platform)!;
                    return (
                      <F key={s.platform} id={`social-${i}`} label={p.label} error={errors[`social.${i}`]}>
                        <div className="flex gap-2">
                          <div className="min-w-0 flex-1">
                            <In
                              id={`social-${i}`}
                              type="url"
                              inputMode="url"
                              placeholder={p.placeholder}
                              value={s.url}
                              onValue={(v) => set("social", d.social.map((x, j) => (j === i ? { ...x, url: v } : x)))}
                              error={errors[`social.${i}`]}
                              ok={URL_RE.test(s.url.trim())}
                              suffix={<SocialBadge platform={s.platform} size={24} />}
                            />
                          </div>
                          <button
                            type="button"
                            aria-label={`Remove ${p.label}`}
                            onClick={() => set("social", d.social.filter((_, j) => j !== i))}
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-neutral-300 text-neutral-500 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                          >
                            <FontAwesomeIcon icon={faTrashCan} className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </F>
                    );
                  })}
                </Group>
              </div>
            )}

            {/* ================= STEP 3 ================= */}
            {step === 2 && (
              <div className="space-y-5 sm:space-y-6">
                <Group icon={faStar} title="Season Marketing services you are interested in" text="Tick all that apply.">
                  <div className="grid gap-2 sm:col-span-2 sm:grid-cols-2">
                    {INTERESTS.map((s) => (
                      <OptionCard
                        key={s.value}
                        checked={d.services.includes(s.value)}
                        onChange={(on) => set("services", on ? [...d.services, s.value] : d.services.filter((x) => x !== s.value))}
                        title={s.label}
                      />
                    ))}
                  </div>
                </Group>

                <Group icon={faMapLocationDot} title="Where are you interested?">
                  <F id="iCities" label="Cities" error={errors.iCities}>
                    <MultiSelect
                      id="iCities"
                      values={d.iCities}
                      onChange={(v) => {
                        set("iCities", v);
                      }}
                      options={ALL_CITIES}
                      placeholder="Select cities"
                      error={errors.iCities}
                    />
                  </F>
                  <F id="iSocieties" label="Societies" optional hint="Search any society. Your chosen cities show first.">
                    <MultiSelect
                      id="iSocieties"
                      values={d.iSocieties}
                      onChange={(v) => set("iSocieties", v)}
                      options={[]}
                      groups={interestSocieties}
                      placeholder="Select societies"
                      allowOther
                    />
                  </F>
                </Group>

                <Group icon={faHouse} title="Property types" text="Select all that you are interested in.">
                  <div className="flex flex-wrap gap-1.5 sm:col-span-2" data-err={!!errors.iTypes}>
                    {sortAZ(PROPERTY_TYPES).map((t) => (
                      <Pill key={t} on={d.iTypes.includes(t)} onClick={() => set("iTypes", d.iTypes.includes(t) ? d.iTypes.filter((x) => x !== t) : [...d.iTypes, t])}>
                        {t}
                      </Pill>
                    ))}
                  </div>
                  {errors.iTypes && <p className="text-[13px] font-medium text-red-600 sm:col-span-2">{errors.iTypes}</p>}
                </Group>

                <Group icon={faWallet} title="Budget range" text="Optional. Helps us show the right price.">
                  <div className="flex flex-wrap gap-1.5 sm:col-span-2">
                    {BUDGET_RANGES.map((b) => (
                      <Pill key={b} on={d.budget === b} onClick={() => set("budget", d.budget === b ? "" : b)}>
                        {b}
                      </Pill>
                    ))}
                  </div>
                </Group>
              </div>
            )}

            {/* ================= FINISH ================= */}
            {step === 3 && (
              <div className="space-y-5 sm:space-y-6">
                <Group icon={faLock} title="Password">
                  <F id="password" label="Password" error={errors.password}>
                    <PasswordInput id="password" autoComplete="new-password" value={password} onValue={setPassword} error={errors.password} />
                  </F>
                  <F id="confirm" label="Confirm password" error={errors.confirm}>
                    <PasswordInput id="confirm" autoComplete="new-password" value={confirm} onValue={setConfirm} error={errors.confirm} />
                  </F>
                  <div className="sm:col-span-2">
                    <PasswordRules password={password} />
                  </div>
                </Group>

                <section className="space-y-2.5 border-t border-neutral-100 pt-5">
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
                      ["whatsappUpdates", <>Send me leads and updates on WhatsApp.</>],
                    ] as const
                  ).map(([key, label]) => {
                    const on = d[key];
                    const err = errors[key];
                    return (
                      <label
                        key={key}
                        data-err={!!err}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 text-[13.5px] leading-relaxed transition-colors ${
                          err ? "border-red-300 bg-red-50/50" : on ? "border-brand-200 bg-brand-50/50" : "border-neutral-200 hover:border-neutral-400"
                        }`}
                      >
                        <input type="checkbox" checked={on} onChange={(e) => set(key, e.target.checked)} className="peer sr-only" />
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-brand-500/20 ${
                            on ? "border-brand-500 bg-brand-500 text-white" : "border-neutral-300 bg-white"
                          }`}
                        >
                          {on && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />}
                        </span>
                        <span className="text-neutral-800">
                          {label}
                          {err && <span className="mt-0.5 block text-[12.5px] font-medium text-red-600">{err}</span>}
                        </span>
                      </label>
                    );
                  })}
                </section>

                {meta.needsReview && (
                  <p className="rounded-xl bg-neutral-50 px-3.5 py-3 text-[13px] leading-relaxed text-neutral-700">
                    Our team checks every {meta.label.toLowerCase()} account. You can use your dashboard straight away, and your public profile goes live after approval.
                  </p>
                )}
              </div>
            )}

            {/* ---------- Navigation (mobile par neeche chipka) ---------- */}
            <div className="sticky bottom-0 z-20 -mx-3 mt-5 flex items-center justify-between gap-3 rounded-b-3xl border-t border-neutral-200 bg-[#eeece7]/95 px-3 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:rounded-bl-none lg:px-8">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => goTo(step - 1)}
                  disabled={loading}
                  className="inline-flex h-12 items-center gap-2 rounded-xl px-3 text-[15px] font-semibold text-neutral-700 transition-colors hover:bg-neutral-100 disabled:opacity-50"
                >
                  <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" />
                  Back
                </button>
              ) : (
                <span className="hidden items-center gap-1.5 text-[12.5px] font-medium text-neutral-500 sm:flex">
                  <FontAwesomeIcon icon={online ? faCloud : faWifi} className="h-3 w-3" />
                  {online ? "Auto saved" : "Offline, saved"}
                </span>
              )}
              <div className="flex flex-1 items-center justify-end gap-2">
                {step === 1 && bizOptional && (
                  <button
                    type="button"
                    onClick={() => goTo(2)}
                    className="inline-flex h-12 items-center rounded-xl px-4 text-[15px] font-semibold text-neutral-700 transition-colors hover:bg-neutral-100"
                  >
                    Skip
                  </button>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex h-12 min-w-[150px] items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-[15px] font-bold text-white shadow-lg shadow-brand-500/25 transition-all hover:-translate-y-px hover:bg-brand-600 disabled:translate-y-0 disabled:opacity-60 max-sm:flex-1"
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent" />
                      Creating account
                    </>
                  ) : step === TOTAL - 1 ? (
                    <>
                      <FontAwesomeIcon icon={faLock} className="h-3.5 w-3.5" /> Create account
                    </>
                  ) : (
                    <>
                      {step === 2 ? "Last step" : "Continue"} <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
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
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-3xl bg-ink p-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-ink">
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