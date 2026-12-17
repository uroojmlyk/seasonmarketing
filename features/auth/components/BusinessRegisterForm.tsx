// FILE PATH: features/auth/components/BusinessRegisterForm.tsx   (NEW)
// Companies aur businesses ka sign up (Agency, Marketing company, Builder, Contractor, Property manager,
// Finance & Legal, Service provider). Ye pehle wala RegisterForm hi hai, logic bilkul wahi:
// category ab naye CategoryPicker se aati hai, is liye form seedha "Contact" step se shuru hota hai.
// (Businesses ka naya design baad me banega.)
// Steps role ke hisab se: Account type, Contact, Profile, Team (sirf team wale roles),
// Documents (business roles), Plan and password.
// Account banne ke baad documents ek ek karke /api/account/documents par upload hote hain.
"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faCheck,
  faCircleCheck,
  faLock,
  faPlus,
  faShieldHalved,
  faTrashCan,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import RoleSelector, { ROLE_ICONS } from "@/features/auth/components/RoleSelector";
import {
  Accent,
  Alert,
  AuthCard,
  Checkbox,
  ChipGroup,
  Field,
  FilePicker,
  PasswordInput,
  PasswordRules,
  PrimaryButton,
  SelectInput,
  Spinner,
  TextArea,
  TextInput,
  WhatsAppIcon,
  passwordOk,
  uploadDocument,
} from "@/features/auth/components/AuthUI";
import type { PublicRole } from "@/features/auth/types/auth.types";
import { ROLE_META } from "@/lib/auth/role-config";
import {
  DEALS_IN,
  DOC_KINDS,
  INTERESTS,
  JOB_ROLES,
  LANGUAGES,
  PLANS,
  PROVINCES,
  ROLE_FORMS,
  SOURCE_OPTIONS,
  TEAM_MAX,
  TEAM_ROLES,
  YEARS_OPTIONS,
  isBusinessRole,
  showsPlan,
  type DocKind,
  type RoleField,
} from "@/lib/auth/role-fields";

interface RegisterFormProps {
  initialRole?: PublicRole;
  /** "Change" dabane par category screen par wapas */
  onChangeRole?: () => void;
}

type StepId = "type" | "contact" | "profile" | "team" | "documents" | "finish";

const CITIES = [
  "Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta",
  "Gujranwala", "Sialkot", "Bahawalpur", "Sargodha", "Hyderabad", "Abbottabad", "Gwadar",
];

/** Server ka error kis step par dikhana hai */
const FIELD_STEP: Record<string, StepId> = {
  role: "type",
  name: "contact", businessName: "contact", jobRole: "contact", phone: "contact", whatsapp: "contact", email: "contact",
  province: "contact", city: "contact", officeAddress: "contact", areas: "contact", dealsIn: "contact",
  yearsExperience: "profile", details: "profile", about: "profile", specialities: "profile", mapLink: "profile",
  officeHours: "profile", languages: "profile", facebook: "profile", instagramTiktok: "profile", youtube: "profile", website: "profile",
  team: "team",
  cnic: "documents", praNo: "documents", reraNo: "documents",
  plan: "finish", interests: "finish", password: "finish", source: "finish", referralCode: "finish",
  agreeTruth: "finish", agreeConduct: "finish", acceptTerms: "finish",
};

const MOBILE_RE = /^03\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CNIC_RE = /^\d{5}-\d{7}-\d$/;
const URL_RE = /^https?:\/\/\S+\.\S+$/i;

const SUPPORT_WA = "923405728128";

function normalizeMobile(value: string) {
  let s = value.replace(/[\s-]/g, "");
  if (s.startsWith("+92")) s = "0" + s.slice(3);
  else if (s.startsWith("92") && s.length === 12) s = "0" + s.slice(2);
  return s;
}

function formatCnic(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 13);
  if (d.length <= 5) return d;
  if (d.length <= 12) return `${d.slice(0, 5)}-${d.slice(5)}`;
  return `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12)}`;
}

const opts = (list: readonly string[]) => list.map((x) => ({ value: x, label: x }));

/* ---------------- small parts ---------------- */

function SectionHead({ index, total, title, text }: { index: number; total: number; title: string; text?: string }) {
  return (
    <div className="sm:col-span-2">
      <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-brand-600">
        Step {index + 1} of {total}
      </p>
      <h1 className="mt-1.5 text-[1.5rem] font-bold leading-tight tracking-tight text-ink sm:text-[1.65rem]">{title}</h1>
      {text && <p className="mt-1.5 text-[15px] leading-relaxed text-neutral-600">{text}</p>}
    </div>
  );
}

function GroupTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-t border-neutral-200 pt-6 sm:col-span-2">
      <h2 className="text-base font-semibold text-ink">{children}</h2>
    </div>
  );
}

/** Left (dark) panel ki steps list */
function SideSteps({ steps, labels, step, onGo }: { steps: StepId[]; labels: Record<StepId, string>; step: number; onGo: (i: number) => void }) {
  return (
    <>
      {/* Mobile: progress bar */}
      <div className="lg:hidden">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-white">{labels[steps[step]]}</span>
          <span className="text-white/60">
            {step + 1} / {steps.length}
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-brand-500 transition-[width]" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
        </div>
      </div>

      {/* Desktop: list */}
      <ol className="hidden space-y-1 lg:block" aria-label="Sign up progress">
        {steps.map((id, i) => {
          const done = i < step;
          const current = i === step;
          return (
            <li key={id} aria-current={current ? "step" : undefined}>
              <button
                type="button"
                disabled={!done}
                onClick={() => onGo(i)}
                className={`flex w-full items-center gap-3.5 rounded-xl px-3 py-2.5 text-left transition-colors ${current ? "bg-white/10" : done ? "hover:bg-white/5" : ""}`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
                    done ? "bg-brand-500 text-white" : current ? "bg-white text-ink" : "border border-white/30 text-white/60"
                  }`}
                >
                  {done ? <FontAwesomeIcon icon={faCheck} className="h-3 w-3" /> : i + 1}
                </span>
                <span className={`text-[15px] ${current ? "font-semibold text-white" : done ? "text-white/85" : "text-white/55"}`}>{labels[id]}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <a
        href={`https://wa.me/${SUPPORT_WA}?text=${encodeURIComponent("Hello, I need help creating my Season Marketing account.")}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 hidden items-center gap-3 rounded-xl border border-white/15 px-4 py-3 text-sm text-white/80 transition-colors hover:bg-white/10 lg:flex"
      >
        <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
        <span>
          Need help? <span className="font-semibold text-white">WhatsApp 0340 5728128</span>
        </span>
      </a>
    </>
  );
}

type TeamRow = { name: string; mobile: string; role: string };
type Files = Record<DocKind, File[]>;
const NO_FILES: Files = { profile_photo: [], cnic: [], visiting_card: [], logo: [], licence_doc: [] };

/* ---------------- main ---------------- */

export default function BusinessRegisterForm({ initialRole, onChangeRole }: RegisterFormProps) {
  const router = useRouter();
  const topRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState(initialRole ? 1 : 0);
  const [role, setRole] = useState<PublicRole | undefined>(initialRole);

  const [v, setV] = useState({
    name: "", businessName: "", jobRole: "", phone: "", whatsapp: "", email: "", province: "", city: "",
    officeAddress: "", areas: "", yearsExperience: "", cnic: "", about: "", specialities: "", mapLink: "",
    officeHours: "", facebook: "", instagramTiktok: "", youtube: "", website: "", praNo: "", reraNo: "",
    plan: "free_6m", password: "", confirmPassword: "", source: "", referralCode: "",
  });
  const [sameWhatsapp, setSameWhatsapp] = useState(true);
  const [dealsIn, setDealsIn] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [details, setDetails] = useState<Record<string, string>>({});
  const [team, setTeam] = useState<TeamRow[]>([{ name: "", mobile: "", role: "agent" }]);
  const [teamShareLeads, setTeamShareLeads] = useState(true);
  const [files, setFiles] = useState<Files>(NO_FILES);
  const [agreeTruth, setAgreeTruth] = useState(false);
  const [agreeConduct, setAgreeConduct] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [whatsappUpdates, setWhatsappUpdates] = useState(true);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [upload, setUpload] = useState<{ done: number; total: number; failed: string[]; redirectTo: string } | null>(null);

  const cfg = role ? ROLE_FORMS[role] : null;
  const meta = role ? ROLE_META[role] : null;
  const business = role ? isBusinessRole(role) : true;
  const hasTeam = !!meta?.team;
  const hasPlan = role ? showsPlan(role) : true;

  const steps: StepId[] = useMemo(() => {
    const list: StepId[] = ["type", "contact", "profile"];
    if (hasTeam) list.push("team");
    if (business) list.push("documents");
    list.push("finish");
    return list;
  }, [hasTeam, business]);

  const labels: Record<StepId, string> = {
    type: "Account type",
    contact: "Contact details",
    profile: cfg?.profileTitle ?? "Profile",
    team: "Your team",
    documents: "Documents",
    finish: hasPlan ? "Plan and password" : "Password",
  };

  const current = steps[Math.min(step, steps.length - 1)];
  const whatsappNumber = normalizeMobile(sameWhatsapp ? v.phone : v.whatsapp);

  const set = (key: keyof typeof v) => (value: string) => {
    setV((p) => ({ ...p, [key]: value }));
    if (errors[key]) setErrors((p) => ({ ...p, [key]: "" }));
  };
  const setDetail = (name: string, value: string) => {
    setDetails((p) => ({ ...p, [name]: value }));
    const k = `details.${name}`;
    if (errors[k]) setErrors((p) => ({ ...p, [k]: "" }));
  };
  const setFile = (kind: DocKind) => (list: File[]) => {
    setFiles((p) => ({ ...p, [kind]: list }));
    if (errors[`file.${kind}`]) setErrors((p) => ({ ...p, [`file.${kind}`]: "" }));
  };

  const provinceOptions = useMemo(() => PROVINCES.map((p) => ({ value: p.value, label: p.label })), []);
  const teamRows = team.filter((r) => r.name.trim() || r.mobile.trim());

  /* ---------- per-step checks ---------- */
  function validate(id: StepId): Record<string, string> {
    const e: Record<string, string> = {};
    if (id === "type" && !role) e.role = "Please choose the option that best describes you.";
    if (!cfg) return e;

    if (id === "contact") {
      if (v.name.trim().length < 2) e.name = "Enter your full name.";
      if (cfg.businessName?.required && !v.businessName.trim()) e.businessName = `Enter your ${cfg.businessName.label.toLowerCase()}.`;
      if (!EMAIL_RE.test(v.email.trim())) e.email = "Enter a valid email address.";
      if (!MOBILE_RE.test(normalizeMobile(v.phone))) e.phone = "Enter a valid mobile number, for example 0300 1234567.";
      if (!sameWhatsapp && !MOBILE_RE.test(normalizeMobile(v.whatsapp))) e.whatsapp = "Enter a valid WhatsApp number, for example 0300 1234567.";
      if (!v.province) e.province = "Choose your province.";
      if (v.city.trim().length < 2) e.city = "Enter your city.";
      else if (!/^[A-Za-z .'-]+$/.test(v.city.trim())) e.city = "City can only contain letters.";
      if (cfg.areas?.required && !v.areas.trim()) e.areas = "Please fill this in.";
    }

    if (id === "profile") {
      for (const f of cfg.fields) {
        const val = (details[f.name] ?? "").trim();
        if (f.required && !val) e[`details.${f.name}`] = "Please fill this in.";
        else if (val && f.type === "url" && !/^https:\/\/\S+\.\S+$/.test(val)) e[`details.${f.name}`] = "Link must start with https://";
      }
      if (business) {
        for (const k of ["mapLink", "facebook", "instagramTiktok", "youtube", "website"] as const) {
          if (v[k].trim() && !URL_RE.test(v[k].trim())) e[k] = "Link must start with https://";
        }
      }
    }

    if (id === "team") {
      teamRows.forEach((r, i) => {
        if (r.name.trim().length < 2) e[`team.${i}.name`] = "Enter a name.";
        if (!MOBILE_RE.test(normalizeMobile(r.mobile))) e[`team.${i}.mobile`] = "Enter a valid mobile.";
      });
    }

    if (id === "documents") {
      if (!files.profile_photo.length) e["file.profile_photo"] = "Please add a profile photo.";
      if (cfg.cnicRequired) {
        if (!CNIC_RE.test(v.cnic)) e.cnic = "Enter your CNIC as 00000-0000000-0.";
        if (!files.cnic.length) e["file.cnic"] = "Please add your CNIC (front and back).";
      }
    }

    if (id === "finish") {
      if (hasPlan && !v.plan) e.plan = "Please choose a plan.";
      if (!passwordOk(v.password)) e.password = "Your password does not meet all the rules.";
      if (v.password !== v.confirmPassword) e.confirmPassword = "Passwords do not match.";
      if (!agreeTruth) e.agreeTruth = "Please confirm this.";
      if (!agreeConduct) e.agreeConduct = "Please accept the Code of Conduct.";
      if (!acceptTerms) e.acceptTerms = "Please accept the terms to continue.";
    }
    return e;
  }

  function goTo(i: number) {
    setStep(i);
    setFormError("");
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function showErrors(e: Record<string, string>) {
    setErrors(e);
    requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
  }

  async function uploadAll(redirectTo: string) {
    const queue: { kind: DocKind; file: File }[] = [];
    for (const kind of Object.keys(files) as DocKind[]) for (const file of files[kind]) queue.push({ kind, file });
    if (!queue.length) {
      router.push(redirectTo);
      router.refresh();
      return;
    }
    const failed: string[] = [];
    setUpload({ done: 0, total: queue.length, failed, redirectTo });
    for (let i = 0; i < queue.length; i++) {
      const { kind, file } = queue[i];
      const r = await uploadDocument(kind, file);
      if (!r.ok) failed.push(`${DOC_KINDS[kind].label}: ${file.name}${r.error ? ` (${r.error})` : ""}`);
      setUpload({ done: i + 1, total: queue.length, failed: [...failed], redirectTo });
    }
    if (!failed.length) {
      router.push(redirectTo);
      router.refresh();
    }
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    const now = validate(current);
    if (Object.keys(now).length) return showErrors(now);
    setErrors({});
    if (step < steps.length - 1) return goTo(step + 1);

    for (let i = 0; i < steps.length; i++) {
      const e = validate(steps[i]);
      if (Object.keys(e).length) {
        goTo(i);
        return showErrors(e);
      }
    }
    if (!role || !cfg) return;

    setLoading(true);
    setFormError("");

    const cleanDetails: Record<string, string> = {};
    for (const f of cfg.fields) {
      const val = (details[f.name] ?? "").trim();
      if (val) cleanDetails[f.name] = val;
    }
    const t = (x: string) => x.trim() || undefined;

    const payload = {
      role,
      name: v.name.trim(),
      email: v.email.trim().toLowerCase(),
      phone: normalizeMobile(v.phone),
      password: v.password,
      whatsapp: whatsappNumber,
      businessName: cfg.businessName ? t(v.businessName) : undefined,
      jobRole: business ? t(v.jobRole) : undefined,
      province: v.province,
      city: v.city.trim(),
      officeAddress: business ? t(v.officeAddress) : undefined,
      areas: cfg.areas ? t(v.areas) : undefined,
      dealsIn: cfg.showDealsIn && dealsIn.length ? dealsIn : undefined,
      yearsExperience: cfg.showExperience ? t(v.yearsExperience) : undefined,
      details: Object.keys(cleanDetails).length ? cleanDetails : undefined,
      specialities: business ? t(v.specialities) : undefined,
      mapLink: business ? t(v.mapLink) : undefined,
      officeHours: business ? t(v.officeHours) : undefined,
      languages: business && languages.length ? languages : undefined,
      facebook: business ? t(v.facebook) : undefined,
      instagramTiktok: business ? t(v.instagramTiktok) : undefined,
      youtube: business ? t(v.youtube) : undefined,
      website: business ? t(v.website) : undefined,
      about: t(v.about),
      cnic: cfg.cnicRequired ? v.cnic : undefined,
      praNo: business ? t(v.praNo) : undefined,
      reraNo: business ? t(v.reraNo) : undefined,
      team: hasTeam && teamRows.length ? teamRows.map((r) => ({ name: r.name.trim(), mobile: normalizeMobile(r.mobile), role: r.role })) : undefined,
      teamShareLeads: hasTeam ? teamShareLeads : undefined,
      plan: hasPlan ? v.plan : undefined,
      interests: interests.length ? interests : undefined,
      source: t(v.source),
      referralCode: t(v.referralCode),
      whatsappUpdates,
      agreeTruth,
      agreeConduct,
      acceptTerms,
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        const fe: Record<string, string> = data.fieldErrors ?? {};
        if (Object.keys(fe).length) {
          setErrors(fe);
          const target = FIELD_STEP[Object.keys(fe)[0].split(".")[0]];
          const idx = target ? steps.indexOf(target) : -1;
          if (idx >= 0 && idx !== step) goTo(idx);
        }
        setFormError(data.error || "We could not create your account. Please try again.");
        setLoading(false);
        return;
      }

      // Account ban gaya (aur sign in bhi). Ab documents.
      await uploadAll(data.data.redirectTo);
    } catch {
      setFormError("Network error. Please check your connection and try again.");
      setLoading(false);
    }
  }

  /* ---------- render helpers ---------- */

  const renderRoleField = (f: RoleField) => {
    const id = `d-${f.name}`;
    const err = errors[`details.${f.name}`];
    return (
      <Field key={f.name} id={id} label={f.label} required={f.required ? undefined : false} error={err} wide={f.wide}>
        {f.type === "select" ? (
          <SelectInput id={id} value={details[f.name] ?? ""} onValue={(val) => setDetail(f.name, val)} options={opts(f.options ?? [])} error={err} />
        ) : (
          <TextInput
            id={id}
            type={f.type === "url" ? "url" : "text"}
            inputMode={f.name === "year_established" ? "numeric" : f.type === "url" ? "url" : undefined}
            value={details[f.name] ?? ""}
            onValue={(val) => setDetail(f.name, f.name === "year_established" ? val.replace(/\D/g, "") : val)}
            placeholder={f.placeholder}
            maxLength={f.max ?? 120}
            error={err}
          />
        )}
      </Field>
    );
  };

  const text = (key: keyof typeof v, label: string, o: { placeholder?: string; max?: number; optional?: boolean; type?: string; wide?: boolean; hint?: string } = {}) => (
    <Field id={key} label={label} required={o.optional === false ? undefined : false} error={errors[key]} wide={o.wide} hint={o.hint}>
      <TextInput
        id={key}
        type={o.type ?? "text"}
        inputMode={o.type === "url" ? "url" : undefined}
        value={v[key]}
        onValue={set(key)}
        placeholder={o.placeholder}
        maxLength={o.max ?? 120}
        error={errors[key]}
        hasHint={!!o.hint}
      />
    </Field>
  );

  const doc = (kind: DocKind, required: boolean, wide = false) => (
    <FilePicker
      id={`file-${kind}`}
      label={DOC_KINDS[kind].label}
      hint={DOC_KINDS[kind].hint}
      files={files[kind]}
      onFiles={setFile(kind)}
      max={DOC_KINDS[kind].max}
      pdf={DOC_KINDS[kind].pdf}
      required={required ? undefined : false}
      error={errors[`file.${kind}`]}
      wide={wide}
    />
  );

  /* ---------- side panel title ---------- */
  const sideTitle = !role ? (
    <>
      Tell us about <Accent>yourself</Accent>
    </>
  ) : role === "buyer_tenant" ? (
    <>
      Tell us about <Accent>the right property</Accent>
    </>
  ) : role === "owner" ? (
    <>
      Tell us about <Accent>your property</Accent>
    </>
  ) : (
    <>
      Tell us about <Accent>your business</Accent>
    </>
  );

  /* ---------- after submit: uploading screen ---------- */
  if (upload) {
    const finished = upload.done === upload.total;
    return (
      <div ref={topRef} className="scroll-mt-4">
        <AuthCard eyebrow="Almost done" title={<>Setting up your <Accent>account</Accent></>} text="Your account is created. We are uploading your photo and documents.">
          {!finished ? (
            <div className="py-6">
              <div className="flex items-center gap-3 text-[15px] font-semibold text-ink">
                <Spinner className="text-brand-500" />
                Uploading {Math.min(upload.done + 1, upload.total)} of {upload.total}
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-neutral-100">
                <div className="h-full rounded-full bg-brand-500 transition-[width]" style={{ width: `${(upload.done / upload.total) * 100}%` }} />
              </div>
              <p className="mt-4 text-sm text-neutral-600">Please keep this page open.</p>
            </div>
          ) : upload.failed.length ? (
            <div>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <FontAwesomeIcon icon={faTriangleExclamation} className="h-5 w-5" />
              </span>
              <h1 className="mt-5 text-[1.5rem] font-bold text-ink">Account created, some files did not upload</h1>
              <p className="mt-2 text-[15px] leading-relaxed text-neutral-600">
                You can add these from <span className="font-semibold text-ink">My Profile</span> in your dashboard. Our team reviews your account once they are added.
              </p>
              <ul className="mt-4 space-y-1.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                {upload.failed.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/dashboard/profile"
                  className="inline-flex h-12 items-center justify-center rounded-lg bg-brand-500 px-6 text-[15px] font-semibold text-white hover:bg-brand-600"
                >
                  Add them now
                </Link>
                <Link
                  href={upload.redirectTo}
                  className="inline-flex h-12 items-center justify-center rounded-lg border border-neutral-300 px-6 text-[15px] font-semibold text-ink hover:bg-neutral-50"
                >
                  Go to dashboard
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 py-6 text-[15px] font-semibold text-ink">
              <FontAwesomeIcon icon={faCircleCheck} className="h-5 w-5 text-emerald-600" />
              All done. Opening your dashboard
            </div>
          )}
        </AuthCard>
      </div>
    );
  }

  return (
    <div ref={topRef} className="scroll-mt-4">
      <AuthCard
        wide
        eyebrow="Join Season Marketing"
        title={sideTitle}
        text="It takes about 5 minutes. Every partner is checked by our team before the Verified badge appears."
        aside={<SideSteps steps={steps} labels={labels} step={step} onGo={goTo} />}
      >
        {step > 0 && role && meta && (
          <div className="mb-7 flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink text-brand-500">
              <FontAwesomeIcon icon={ROLE_ICONS[role]} className="h-4 w-4" />
            </span>
            <p className="min-w-0 flex-1 truncate text-sm text-neutral-600">
              Signing up as <span className="font-semibold text-ink">{meta.label}</span>
            </p>
            <button type="button" onClick={() => (onChangeRole ? onChangeRole() : goTo(0))} className="shrink-0 text-sm font-semibold text-brand-700 hover:underline">
              Change
            </button>
          </div>
        )}

        {formError && (
          <div className="mb-6">
            <Alert>{formError}</Alert>
          </div>
        )}

        <form onSubmit={submit} noValidate>
          {/* ACCOUNT TYPE */}
          {current === "type" && (
            <div>
              <SectionHead index={step} total={steps.length} title="What best describes you?" text="Pick one. The next questions change to ask only what you need." />
              <div className="mt-6">
                <RoleSelector
                  value={role}
                  onChange={(r) => {
                    setRole(r);
                    setDetails({});
                    setDealsIn([]);
                    setErrors({});
                  }}
                  error={errors.role}
                />
              </div>
              <p className="mt-6 text-[15px] text-neutral-600">
                Already have an account?{" "}
                <Link href="/sign-in" className="font-semibold text-brand-700 hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          )}

          {/* CONTACT */}
          {current === "contact" && cfg && (
            <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
              <SectionHead index={step} total={steps.length} title="Basic and contact details" text="Buyers see your name and WhatsApp number. Your email is used to sign in." />

              <Field id="name" label="Full name" hint="As written on your CNIC" error={errors.name}>
                <TextInput id="name" autoComplete="name" placeholder="e.g. Muhammad Ali" value={v.name} onValue={set("name")} maxLength={100} error={errors.name} hasHint />
              </Field>

              {cfg.businessName ? (
                <Field id="businessName" label={cfg.businessName.label} required={cfg.businessName.required ? undefined : false} error={errors.businessName}>
                  <TextInput id="businessName" autoComplete="organization" placeholder="e.g. Ali Estate and Builders" value={v.businessName} onValue={set("businessName")} maxLength={150} error={errors.businessName} />
                </Field>
              ) : (
                <div className="hidden sm:block" />
              )}

              {business && (
                <Field id="jobRole" label="Your role" required={false}>
                  <SelectInput id="jobRole" value={v.jobRole} onValue={set("jobRole")} options={opts(JOB_ROLES)} />
                </Field>
              )}

              <Field id="email" label="Email address" error={errors.email}>
                <TextInput id="email" type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" value={v.email} onValue={set("email")} maxLength={254} error={errors.email} />
              </Field>

              <Field id="phone" label="Mobile (for calls)" error={errors.phone}>
                <TextInput id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" value={v.phone} onValue={set("phone")} maxLength={16} error={errors.phone} />
              </Field>

              {!business && <div className="hidden sm:block" />}

              <div className="space-y-4 sm:col-span-2">
                <Checkbox id="sameWhatsapp" checked={sameWhatsapp} onChange={setSameWhatsapp}>
                  I use WhatsApp on this mobile number
                </Checkbox>
                {!sameWhatsapp && (
                  <div className="sm:max-w-[calc(50%-10px)]">
                    <Field id="whatsapp" label="WhatsApp number" error={errors.whatsapp}>
                      <TextInput id="whatsapp" type="tel" inputMode="tel" placeholder="0300 1234567" value={v.whatsapp} onValue={set("whatsapp")} maxLength={16} error={errors.whatsapp} />
                    </Field>
                  </div>
                )}
              </div>

              <Field id="province" label="Province" error={errors.province}>
                <SelectInput id="province" value={v.province} onValue={set("province")} options={provinceOptions} error={errors.province} placeholder="Select province" />
              </Field>

              <Field id="city" label="City" error={errors.city}>
                <TextInput id="city" list="pk-cities" autoComplete="address-level2" placeholder="e.g. Lahore" value={v.city} onValue={set("city")} maxLength={60} error={errors.city} />
                <datalist id="pk-cities">
                  {CITIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </Field>

              {business && text("officeAddress", "Office address", { placeholder: "Shop / office no., block, society", max: 200, wide: true })}

              {cfg.areas && (
                <Field id="areas" label={cfg.areas.label} required={cfg.areas.required ? undefined : false} error={errors.areas} wide>
                  <TextInput id="areas" placeholder="e.g. Etihad Town, Union Town, Citi Housing, DHA Phase 6" value={v.areas} onValue={set("areas")} maxLength={300} error={errors.areas} />
                </Field>
              )}

              {cfg.showDealsIn && <ChipGroup label="You deal in" options={DEALS_IN} value={dealsIn} onChange={setDealsIn} />}
            </div>
          )}

          {/* PROFILE */}
          {current === "profile" && cfg && (
            <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
              <SectionHead
                index={step}
                total={steps.length}
                title={cfg.profileTitle}
                text={business ? "A complete profile is approved faster and appears higher in search." : "This helps us show you the right properties and people."}
              />

              {cfg.showExperience && (
                <Field id="yearsExperience" label="Years in real estate" required={false}>
                  <SelectInput id="yearsExperience" value={v.yearsExperience} onValue={set("yearsExperience")} options={opts(YEARS_OPTIONS)} />
                </Field>
              )}

              {cfg.fields.map(renderRoleField)}

              {business && (
                <>
                  <GroupTitle>Office and specialities</GroupTitle>
                  {text("specialities", "Top 3 specialities", { placeholder: "e.g. DHA plots, Etihad Town files, rentals", max: 200, wide: true })}
                  {text("mapLink", "Office location (Google Maps pin)", { placeholder: "Paste Google Maps link", max: 500, type: "url" })}
                  {text("officeHours", "Office hours", { placeholder: "e.g. Mon to Sat, 11am to 8pm", max: 100 })}
                  <ChipGroup label="Languages you speak" options={LANGUAGES} value={languages} onChange={setLanguages} />

                  <GroupTitle>Social media and website</GroupTitle>
                  {text("facebook", "Facebook page", { placeholder: "https://facebook.com/...", max: 300, type: "url" })}
                  {text("instagramTiktok", "Instagram / TikTok", { placeholder: "https://", max: 300, type: "url" })}
                  {text("youtube", "YouTube", { placeholder: "https://youtube.com/...", max: 300, type: "url" })}
                  {text("website", "Website", { placeholder: "https://", max: 300, type: "url" })}
                </>
              )}

              {!business && doc("profile_photo", false, true)}

              <Field id="about" label={business ? "About your business (short)" : "Anything else we should know"} required={false} wide>
                <TextArea
                  id="about"
                  value={v.about}
                  onValue={set("about")}
                  maxLength={600}
                  placeholder={business ? "What you do, your strongest areas and what makes you different" : ""}
                />
              </Field>
            </div>
          )}

          {/* TEAM */}
          {current === "team" && cfg && (
            <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
              <SectionHead
                index={step}
                total={steps.length}
                title="Add your team"
                text="Add your agents and staff by mobile number. After approval each person gets their own login and leads under your company. You can skip this and add people later."
              />

              <div className="space-y-3 sm:col-span-2">
                {team.map((r, i) => (
                  <div key={i} className="grid gap-3 rounded-xl border border-neutral-200 p-3 sm:grid-cols-[1fr_1fr_130px_auto] sm:items-start sm:border-0 sm:p-0">
                    <Field id={`team-${i}-name`} label={i === 0 ? "Name" : `Name (person ${i + 1})`} error={errors[`team.${i}.name`]}>
                      <TextInput
                        id={`team-${i}-name`}
                        value={r.name}
                        placeholder="Full name"
                        maxLength={100}
                        error={errors[`team.${i}.name`]}
                        onValue={(val) => setTeam((p) => p.map((x, j) => (j === i ? { ...x, name: val } : x)))}
                      />
                    </Field>
                    <Field id={`team-${i}-mobile`} label="Mobile" error={errors[`team.${i}.mobile`]}>
                      <TextInput
                        id={`team-${i}-mobile`}
                        type="tel"
                        inputMode="tel"
                        value={r.mobile}
                        placeholder="0300 1234567"
                        maxLength={16}
                        error={errors[`team.${i}.mobile`]}
                        onValue={(val) => setTeam((p) => p.map((x, j) => (j === i ? { ...x, mobile: val } : x)))}
                      />
                    </Field>
                    <Field id={`team-${i}-role`} label="Access">
                      <SelectInput
                        id={`team-${i}-role`}
                        value={r.role}
                        placeholder="Choose"
                        options={TEAM_ROLES}
                        onValue={(val) => setTeam((p) => p.map((x, j) => (j === i ? { ...x, role: val || "agent" } : x)))}
                      />
                    </Field>
                    <button
                      type="button"
                      aria-label="Remove this person"
                      onClick={() => setTeam((p) => (p.length === 1 ? [{ name: "", mobile: "", role: "agent" }] : p.filter((_, j) => j !== i)))}
                      className="flex h-12 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-neutral-500 hover:bg-red-50 hover:text-red-600 sm:mt-[30px] sm:w-12"
                    >
                      <FontAwesomeIcon icon={faTrashCan} className="h-4 w-4" />
                      <span className="sm:hidden">Remove</span>
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                <button
                  type="button"
                  disabled={team.length >= TEAM_MAX}
                  onClick={() => setTeam((p) => [...p, { name: "", mobile: "", role: "agent" }])}
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-neutral-300 px-4 text-sm font-semibold text-ink hover:bg-neutral-50 disabled:opacity-50"
                >
                  <FontAwesomeIcon icon={faPlus} className="h-3 w-3" />
                  Add another person
                </button>
                <span className="text-[13px] text-neutral-500">Up to {TEAM_MAX} people. Admin can manage everything, Agent gets leads, Viewer can only see.</span>
              </div>

              <div className="sm:col-span-2">
                <Checkbox id="teamShareLeads" checked={teamShareLeads} onChange={setTeamShareLeads}>
                  Share incoming leads with my team automatically
                </Checkbox>
              </div>
            </div>
          )}

          {/* DOCUMENTS */}
          {current === "documents" && cfg && (
            <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
              <SectionHead
                index={step}
                total={steps.length}
                title="Verification documents"
                text="Our team checks these before your Verified badge appears. CNIC and licence documents are never shown publicly."
              />

              {doc("profile_photo", true)}
              {doc("logo", false)}

              {cfg.cnicRequired && (
                <>
                  <Field id="cnic" label="CNIC number" error={errors.cnic} hint="Used only to verify you.">
                    <div className="relative">
                      <TextInput
                        id="cnic"
                        inputMode="numeric"
                        placeholder="35202-1234567-1"
                        value={v.cnic}
                        onValue={(val) => set("cnic")(formatCnic(val))}
                        maxLength={15}
                        error={errors.cnic}
                        hasHint
                        className="pr-10!"
                      />
                      <FontAwesomeIcon icon={faLock} className="pointer-events-none absolute right-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                    </div>
                  </Field>
                  <div className="hidden sm:block" />
                  {doc("cnic", true, true)}
                </>
              )}

              {doc("visiting_card", false)}
              {doc("licence_doc", false)}

              {text("praNo", "PRA / tax registration no.", { placeholder: "If registered", max: 60 })}
              {text("reraNo", "Regulator licence no. (RERA)", { placeholder: "When available in your province", max: 60 })}

              <div className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm leading-relaxed text-neutral-700 sm:col-span-2">
                <FontAwesomeIcon icon={faShieldHalved} className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                Files are uploaded securely after you press Create account. Images are resized automatically, PDFs can be up to 4MB.
              </div>
            </div>
          )}

          {/* FINISH */}
          {current === "finish" && cfg && (
            <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
              <SectionHead
                index={step}
                total={steps.length}
                title={hasPlan ? "Choose a plan and create a password" : "Create a password"}
                text="You will sign in with your email and this password."
              />

              {hasPlan && (
                <fieldset className="sm:col-span-2">
                  <legend className="mb-2 text-sm font-semibold text-neutral-800">Choose your plan</legend>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {PLANS.map((p) => {
                      const on = v.plan === p.value;
                      return (
                        <label
                          key={p.value}
                          className={`relative flex cursor-pointer flex-col rounded-xl border-2 p-4 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-500/20 ${
                            on ? "border-brand-500 bg-brand-50/50" : "border-neutral-200 hover:border-neutral-300"
                          }`}
                        >
                          <input type="radio" name="plan" value={p.value} checked={on} onChange={() => set("plan")(p.value)} className="sr-only" />
                          <span className="flex items-center justify-between gap-2">
                            <span className="text-[15px] font-semibold text-ink">{p.label}</span>
                            <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${on ? "border-brand-500 bg-brand-500 text-white" : "border-neutral-300"}`}>
                              {on && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />}
                            </span>
                          </span>
                          <span className="mt-1.5 text-[13px] leading-relaxed text-neutral-600">{p.text}</span>
                          <span className="mt-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">{p.price === "Free" ? "Free" : "Price shared by our team"}</span>
                        </label>
                      );
                    })}
                  </div>
                  {errors.plan && <p className="mt-1.5 text-[13px] font-medium text-red-600">{errors.plan}</p>}
                </fieldset>
              )}

              <ChipGroup label="Season Marketing services you are interested in" options={INTERESTS} value={interests} onChange={setInterests} />

              <Field id="source" label="How did you hear about us?" required={false}>
                <SelectInput id="source" value={v.source} onValue={set("source")} options={opts(SOURCE_OPTIONS)} />
              </Field>

              <Field id="referralCode" label="Referral code" required={false} error={errors.referralCode}>
                <TextInput
                  id="referralCode"
                  value={v.referralCode}
                  onValue={(val) => set("referralCode")(val.replace(/[^A-Za-z0-9-]/g, ""))}
                  maxLength={40}
                  placeholder="e.g. SM-1234"
                  error={errors.referralCode}
                />
              </Field>

              <GroupTitle>Password</GroupTitle>

              <Field id="password" label="Password" error={errors.password}>
                <PasswordInput id="password" autoComplete="new-password" value={v.password} onValue={set("password")} error={errors.password} />
              </Field>

              <Field id="confirmPassword" label="Confirm password" error={errors.confirmPassword}>
                <PasswordInput id="confirmPassword" autoComplete="new-password" value={v.confirmPassword} onValue={set("confirmPassword")} error={errors.confirmPassword} />
              </Field>

              <div className="sm:col-span-2">
                <PasswordRules password={v.password} />
              </div>

              <div className="space-y-3 border-t border-neutral-200 pt-5 sm:col-span-2">
                <Checkbox id="agreeTruth" checked={agreeTruth} onChange={setAgreeTruth} error={errors.agreeTruth}>
                  I confirm the information is true and I am allowed to market the properties I list.
                </Checkbox>
                <Checkbox id="agreeConduct" checked={agreeConduct} onChange={setAgreeConduct} error={errors.agreeConduct}>
                  I follow the Season Marketing{" "}
                  <Link href="/legal/listing-rules" target="_blank" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
                    Code of Conduct
                  </Link>
                  : no fake listings, honest prices, fair commission sharing.
                </Checkbox>
                <Checkbox id="acceptTerms" checked={acceptTerms} onChange={setAcceptTerms} error={errors.acceptTerms}>
                  I agree to the{" "}
                  <Link href="/legal/terms" target="_blank" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link href="/legal/privacy" target="_blank" className="font-semibold text-brand-700 underline-offset-2 hover:underline">
                    Privacy Policy
                  </Link>
                  , and allow my CNIC to be used only for verification.
                </Checkbox>
                <Checkbox id="whatsappUpdates" checked={whatsappUpdates} onChange={setWhatsappUpdates}>
                  Send me leads and updates on WhatsApp.
                </Checkbox>
              </div>

              {meta?.needsReview && (
                <div className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm leading-relaxed text-neutral-700 sm:col-span-2">
                  <FontAwesomeIcon icon={faShieldHalved} className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  Our team checks every {meta.label.toLowerCase()} account. You can use your dashboard straight away, and your public profile goes live after approval.
                </div>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="mt-10 flex flex-col-reverse gap-3 border-t border-neutral-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => (step === 1 && onChangeRole ? onChangeRole() : goTo(step - 1))}
                disabled={loading}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg px-4 text-[15px] font-semibold text-neutral-700 hover:bg-neutral-100 disabled:opacity-50"
              >
                <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" />
                Back
              </button>
            ) : (
              <span />
            )}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
              {current === "team" && teamRows.length === 0 && <span className="text-center text-[13px] text-neutral-500">You can skip this step</span>}
              <PrimaryButton type="submit" loading={loading} loadingText="Creating your account" className="w-full sm:w-auto sm:min-w-[190px]">
                {step === steps.length - 1 ? "Create account" : current === "team" && teamRows.length === 0 ? "Skip for now" : "Continue"}
              </PrimaryButton>
            </div>
          </div>
        </form>
      </AuthCard>
    </div>
  );
}