// FILE PATH: features/dashboard/components/ProfileManager.tsx   (NEW)
// Dashboard > My Profile. Upar profile header, neeche alag alag sections (har section ka apna Edit),
// side me profile completeness, verification aur password change.
// Naye sign up form wale users: upar "member card" + naye form ke sections (Identity, Education,
// Business experience, Interests) edit ke saath; purane business / office / role sections un ke liye chhupe.
"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendar,
  faCircleCheck,
  faClock,
  faCloudArrowUp,
  faFileLines,
  faIdCard,
  faLocationDot,
  faLock,
  faPen,
  faPhone,
} from "@fortawesome/free-solid-svg-icons";
import { isPublicRoleId } from "@/lib/auth/role-config";
import {
  DEALS_IN,
  DOC_KINDS,
  JOB_ROLES,
  LANGUAGES,
  PLANS,
  PROVINCES,
  ROLE_FORMS,
  YEARS_OPTIONS,
  dealsLabel,
  isBusinessRole,
  labelOf,
  provinceLabel,
  showsPlan,
  type DocKind,
  type RoleField,
} from "@/lib/auth/role-fields";
import {
  Alert,
  ChipGroup,
  Field,
  Spinner,
  uploadDocument,
  PasswordInput,
  PasswordRules,
  SelectInput,
  TextInput,
  WhatsAppIcon,
  formatPkMobile,
  inputCls,
  passwordOk,
} from "@/features/auth/components/AuthUI";
import { ErrorBlock, LoadingBlock, Panel } from "@/features/dashboard/components/DashUI";
import { profileCompleteness, useAccountProfile, type AccountProfile, type ProfileSectionId } from "./BusinessProfile";
import EnrolmentProfile from "./EnrolmentProfile";
import EnrolPreview from "@/features/auth/components/enrolment/EnrolPreview";
import { draftFromProfile } from "@/features/auth/components/enrolment/mapping";
import { dataUrlToFile } from "@/features/auth/components/enrolment/imageTools";

const MOBILE_RE = /^03\d{9}$/;

/** +92 / 92 / spaces / dash wala number 03XXXXXXXXX bana do */
function normalizeMobile(value: string) {
  let s = value.replace(/[\s-]/g, "");
  if (s.startsWith("+92")) s = "0" + s.slice(3);
  else if (s.startsWith("92") && s.length === 12) s = "0" + s.slice(2);
  return s;
}

/* ---------------- small parts ---------------- */

function Item({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) {
  const empty = children === "" || children === null || children === undefined || (Array.isArray(children) && children.length === 0);
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-[13px] font-medium text-neutral-500">{label}</dt>
      <dd className="mt-1 break-words text-[15px] font-medium text-ink">{empty ? <span className="font-normal text-neutral-400">Not added yet</span> : children}</dd>
    </div>
  );
}

function Section({
  id,
  title,
  description,
  editing,
  onEdit,
  onCancel,
  onSave,
  saving,
  error,
  canSave = true,
  editable = true,
  view,
  edit,
}: {
  id: ProfileSectionId | "security";
  title: string;
  description?: string;
  editing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  saving: boolean;
  error?: string;
  canSave?: boolean;
  editable?: boolean;
  view: ReactNode;
  edit?: ReactNode;
}) {
  return (
    <section id={`section-${id}`} className="scroll-mt-24 overflow-hidden rounded-xl border border-neutral-200 bg-white">
      <div className="flex items-start justify-between gap-4 border-b border-neutral-100 px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-ink">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-neutral-500">{description}</p>}
        </div>
        {editable && !editing && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-neutral-300 px-3.5 text-sm font-semibold text-ink hover:bg-neutral-50"
          >
            <FontAwesomeIcon icon={faPen} className="h-3 w-3" />
            Edit
          </button>
        )}
      </div>

      <div className="px-5 py-5 sm:px-6">
        {editing ? (
          <form
            noValidate
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              onSave();
            }}
          >
            {error && (
              <div className="mb-5">
                <Alert>{error}</Alert>
              </div>
            )}
            {edit}
            <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-neutral-100 pt-5">
              <button
                type="button"
                onClick={onCancel}
                disabled={saving}
                className="inline-flex h-10 items-center rounded-lg border border-neutral-300 bg-white px-4 text-sm font-semibold text-ink hover:bg-neutral-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !canSave}
                className="inline-flex h-10 items-center rounded-lg bg-brand-500 px-5 text-sm font-semibold text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving" : "Save changes"}
              </button>
            </div>
          </form>
        ) : (
          view
        )}
      </div>
    </section>
  );
}

function Ring({ pct }: { pct: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative h-16 w-16 shrink-0" role="img" aria-label={`Profile ${pct}% complete`}>
      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" stroke="#f0f0f0" strokeWidth="6" />
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--color-brand-500)" strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-ink">{pct}%</span>
    </div>
  );
}

function VerifyBadge({ p }: { p: AccountProfile }) {
  if (p.verificationStatus === "verified")
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[13px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
        <FontAwesomeIcon icon={faCircleCheck} className="h-3 w-3" /> Verified
      </span>
    );
  if (p.status === "pending_verification")
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[13px] font-semibold text-amber-800 ring-1 ring-amber-200">
        <FontAwesomeIcon icon={faClock} className="h-3 w-3" /> Under review
      </span>
    );
  return (
    <span className="inline-flex items-center rounded-full bg-neutral-100 px-3 py-1 text-[13px] font-semibold capitalize text-neutral-700 ring-1 ring-neutral-200">
      {p.verificationStatus.replace(/_/g, " ")}
    </span>
  );
}

/* ---------------- documents card ---------------- */

const OFFICE_KEYS = ["jobRole", "officeAddress", "specialities", "mapLink", "officeHours", "facebook", "instagramTiktok", "youtube", "website", "praNo", "reraNo"] as const;
type OfficeKey = (typeof OFFICE_KEYS)[number];

function DocumentsCard({ profile, kinds, reload }: { profile: AccountProfile; kinds: DocKind[]; reload: () => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});
  const docs = profile.documents ?? [];

  async function onPick(kind: DocKind, list: FileList | null) {
    if (!list?.length) return;
    setError("");
    setBusy(kind);
    for (const f of Array.from(list).slice(0, DOC_KINDS[kind].max)) {
      if (f.type === "application/pdf" && f.size > 4 * 1024 * 1024) {
        setError("PDF must be 4MB or smaller.");
        continue;
      }
      const r = await uploadDocument(kind, f);
      if (!r.ok) setError(r.error ?? "Upload failed.");
    }
    setBusy(null);
    reload();
  }

  async function remove(id: string) {
    setBusy(id);
    setError("");
    try {
      const res = await fetch(`/api/account/documents?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) setError(json?.error ?? "Could not remove the file.");
    } finally {
      setBusy(null);
      reload();
    }
  }

  return (
    <section id="section-documents" className="scroll-mt-24 overflow-hidden rounded-xl border border-neutral-200 bg-white">
      <div className="border-b border-neutral-100 px-5 py-4 sm:px-6">
        <h2 className="text-base font-bold text-ink">Photo and documents</h2>
        <p className="mt-0.5 text-sm text-neutral-500">Our team checks these before your Verified badge appears. CNIC and licence files stay private.</p>
      </div>
      <div className="px-5 py-5 sm:px-6">
        {error && (
          <div className="mb-4">
            <Alert>{error}</Alert>
          </div>
        )}
        <ul className="divide-y divide-neutral-100">
          {kinds.map((kind) => {
            const cfg = DOC_KINDS[kind];
            const mine = docs.filter((d) => d.kind === kind);
            const accept = cfg.pdf ? "image/jpeg,image/png,image/webp,application/pdf" : "image/jpeg,image/png,image/webp";
            return (
              <li key={kind} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  {mine[0]?.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={mine[0].url} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover ring-1 ring-neutral-200" />
                  ) : (
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${mine.length ? "bg-emerald-50 text-emerald-700" : "bg-neutral-100 text-neutral-500"}`}>
                      <FontAwesomeIcon icon={mine.length ? (cfg.private ? faLock : faCircleCheck) : faFileLines} className="h-4 w-4" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-ink">{cfg.label}</p>
                    <p className="truncate text-[13px] text-neutral-500">
                      {mine.length ? `${mine.length} file${mine.length > 1 ? "s" : ""} uploaded${cfg.private ? ", private" : ""}` : cfg.hint}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {mine.map((d, i) => (
                    <button
                      key={d.id}
                      type="button"
                      disabled={!!busy}
                      onClick={() => remove(d.id)}
                      className="h-9 rounded-lg px-3 text-sm font-medium text-neutral-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      Remove{mine.length > 1 ? ` ${i + 1}` : ""}
                    </button>
                  ))}
                  <input
                    ref={(el) => {
                      inputs.current[kind] = el;
                    }}
                    type="file"
                    accept={accept}
                    multiple={cfg.max > 1}
                    className="sr-only"
                    aria-label={`Upload ${cfg.label}`}
                    onChange={(e) => {
                      onPick(kind, e.target.files);
                      e.target.value = "";
                    }}
                  />
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => inputs.current[kind]?.click()}
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-300 px-3.5 text-sm font-semibold text-ink hover:bg-neutral-50 disabled:opacity-50"
                  >
                    {busy === kind ? <Spinner /> : <FontAwesomeIcon icon={faCloudArrowUp} className="h-3.5 w-3.5" />}
                    {mine.length >= cfg.max ? "Replace" : "Upload"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------------- main ---------------- */

type Draft = {
  name: string;
  whatsapp: string;
  businessName: string;
  province: string;
  city: string;
  areas: string;
  yearsExperience: string;
  dealsIn: string[];
  about: string;
  details: Record<string, string>;
  languages: string[];
} & Record<OfficeKey, string>;

function toDraft(p: AccountProfile): Draft {
  return {
    jobRole: p.business.jobRole ?? "",
    officeAddress: p.business.officeAddress ?? "",
    specialities: p.business.specialities ?? "",
    mapLink: p.business.mapLink ?? "",
    officeHours: p.business.officeHours ?? "",
    facebook: p.business.facebook ?? "",
    instagramTiktok: p.business.instagramTiktok ?? "",
    youtube: p.business.youtube ?? "",
    website: p.business.website ?? "",
    praNo: p.business.praNo ?? "",
    reraNo: p.business.reraNo ?? "",
    languages: p.business.languages ?? [],
    name: p.name,
    whatsapp: p.business.whatsapp,
    businessName: p.business.businessName,
    province: p.business.province,
    city: p.business.city,
    areas: p.business.areas,
    yearsExperience: p.business.yearsExperience,
    dealsIn: p.business.dealsIn,
    about: p.business.about,
    details: { ...(p.business.details ?? {}) },
  };
}

function ProfileView({ profile, reload }: { profile: AccountProfile; reload: () => void }) {
  const role = isPublicRoleId(profile.role) ? profile.role : null;
  const cfg = role ? ROLE_FORMS[role] : null;
  const business = role ? isBusinessRole(role) : false;
  // Naye form wale sab users ka CNIC lazmi hai (owner / buyer bhi)
  const needCnic = !!cfg && (cfg.cnicRequired || !!profile.business.enrolment);
  const docKinds: DocKind[] = !cfg
    ? []
    : business
      ? ["profile_photo", "logo", ...(needCnic ? (["cnic"] as DocKind[]) : []), "visiting_card", "licence_doc"]
      : ["profile_photo", ...(needCnic ? (["cnic"] as DocKind[]) : []), ...(profile.business.enrolment ? (["licence_doc"] as DocKind[]) : [])];

  const enr = profile.business.enrolment ?? null;
  const [editing, setEditing] = useState<ProfileSectionId | null>(null);
  const [draft, setDraft] = useState<Draft>(() => toDraft(profile));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!editing) setDraft(toDraft(profile));
  }, [profile, editing]);

  const { pct, missing } = useMemo(() => profileCompleteness(profile), [profile]);

  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  const memberSince = new Date(profile.createdAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  function open(id: ProfileSectionId) {
    setEditing(id);
    setDraft(toDraft(profile));
    setError("");
    setFieldErrors({});
    setNotice("");
    requestAnimationFrame(() => document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function cancel() {
    setEditing(null);
    setError("");
    setFieldErrors({});
  }

  const setD = <K extends keyof Draft>(k: K, value: Draft[K]) => {
    setDraft((p) => ({ ...p, [k]: value }));
    if (fieldErrors[k as string]) setFieldErrors((e) => ({ ...e, [k as string]: "" }));
  };

  async function save(body: Record<string, unknown>) {
    setSaving(true);
    setError("");
    setFieldErrors({});
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        if (json?.fieldErrors) setFieldErrors(json.fieldErrors);
        setError(json?.error ?? "Could not save your changes.");
        return;
      }
      setEditing(null);
      setNotice("Your changes have been saved.");
      setTimeout(() => setNotice(""), 4000);
      reload();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  /** Naye form ke sections ka save (EnrolmentProfile) */
  async function saveEnrol(body: Record<string, unknown>): Promise<{ ok: boolean; error?: string }> {
    try {
      const res = await fetch("/api/account/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) return { ok: false, error: json?.error ?? "Could not save your changes." };
      setNotice("Your changes have been saved.");
      setTimeout(() => setNotice(""), 4000);
      reload();
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error. Please try again." };
    }
  }

  /** Enrollment users: profile picture foran upload / remove */
  const photoDoc = (profile.documents ?? []).find((x) => x.kind === "profile_photo") ?? null;
  const photoActions = {
    upload: async (dataUrl: string) => {
      const r = await uploadDocument("profile_photo", dataUrlToFile(dataUrl, "passport-photo.jpg"));
      if (r.ok) reload();
      return r;
    },
    remove: async (id: string) => {
      try {
        const res = await fetch(`/api/account/documents?id=${encodeURIComponent(id)}`, { method: "DELETE" });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) return { ok: false, error: json?.error ?? "Could not remove your photo." };
        reload();
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error. Please try again." };
      }
    },
  };

  const sectionProps = (id: ProfileSectionId) => ({
    id,
    editing: editing === id,
    onEdit: () => open(id),
    onCancel: cancel,
    saving,
    error: editing === id ? error : undefined,
  });

  const newWhatsapp = normalizeMobile(draft.whatsapp);
  const waChanged = newWhatsapp !== profile.business.whatsapp;

  const renderDetail = (f: RoleField) => {
    const id = `pf-${f.name}`;
    const val = draft.details[f.name] ?? "";
    const err = fieldErrors[`details.${f.name}`];
    const onValue = (v: string) => setDraft((p) => ({ ...p, details: { ...p.details, [f.name]: v } }));
    return (
      <Field key={f.name} id={id} label={f.label} required={f.required ? undefined : false} error={err} wide={f.wide}>
        {f.type === "select" ? (
          <SelectInput id={id} value={val} onValue={onValue} options={(f.options ?? []).map((o) => ({ value: o, label: o }))} error={err} />
        ) : (
          <TextInput id={id} type={f.type === "url" ? "url" : "text"} value={val} onValue={onValue} maxLength={f.max ?? 120} placeholder={f.placeholder} error={err} />
        )}
      </Field>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            {profile.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profile.avatarUrl} alt="" className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-white" />
            ) : (
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-ink text-xl font-bold text-brand-500">{initials || "U"}</span>
            )}
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-bold tracking-tight text-ink">{profile.name}</h1>
              <p className="mt-0.5 truncate text-[15px] text-neutral-600">
                {profile.roleLabel}
                {profile.business.businessName ? ` at ${profile.business.businessName}` : ""}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-neutral-500">
                {profile.business.city && (
                  <span className="inline-flex items-center gap-1.5">
                    <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3" />
                    {profile.business.city}
                  </span>
                )}
                {profile.phone && (
                  <span className="inline-flex items-center gap-1.5">
                    <FontAwesomeIcon icon={faPhone} className="h-3 w-3" />
                    {formatPkMobile(profile.phone)}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <FontAwesomeIcon icon={faCalendar} className="h-3 w-3" />
                  Member since {memberSince}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-3">
            <VerifyBadge p={profile} />
          </div>
        </div>
      </section>

      {profile.verificationStatus === "rejected" && profile.rejectionReason && (
        <Alert>
          <span className="font-semibold">Our team could not approve your account yet.</span> {profile.rejectionReason} Please update the details or documents below.
        </Alert>
      )}

      {notice && <Alert tone="success">{notice}</Alert>}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Main column */}
        <div className="min-w-0 space-y-6">
          {/* Enrollment form wale users ke liye naam, photo, WhatsApp neeche form ke Section 1 / 2 me hain */}
          {!enr && (
          <Section
            {...sectionProps("personal")}
            title="Personal details"
            description="Your name and sign in details"
            onSave={() => save({ name: draft.name.trim() })}
            view={
              <dl className="grid gap-5 sm:grid-cols-2">
                <Item label="Full name">{profile.name}</Item>
                <Item label="Account type">{profile.roleLabel}</Item>
                <Item label="Email address">{profile.email}</Item>
                <Item label="Mobile number">{profile.phone ? formatPkMobile(profile.phone) : ""}</Item>
              </dl>
            }
            edit={
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="pf-name" label="Full name" error={fieldErrors.name}>
                  <TextInput id="pf-name" value={draft.name} onValue={(v) => setD("name", v)} maxLength={100} error={fieldErrors.name} />
                </Field>
                <div className="rounded-lg bg-neutral-50 px-4 py-3 text-[13px] leading-relaxed text-neutral-600 sm:self-end">
                  To change your email or mobile number, please contact support so we can confirm it is you.
                </div>
              </div>
            }
          />
          )}

          {cfg && !enr && (
            <Section
              {...sectionProps("whatsapp")}
              title="WhatsApp"
              description="Buyers and our team contact you on this number"
              onSave={() => {
                if (!waChanged) return cancel();
                if (!MOBILE_RE.test(newWhatsapp)) {
                  setFieldErrors({ whatsapp: "Enter a valid WhatsApp number, for example 0300 1234567." });
                  return;
                }
                save({ whatsapp: newWhatsapp });
              }}
              view={
                <div className="flex flex-wrap items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366]/15 text-[#128C7E]">
                    <WhatsAppIcon className="h-5 w-5" />
                  </span>
                  <span className="text-[15px] font-semibold text-ink">
                    {profile.business.whatsapp ? formatPkMobile(profile.business.whatsapp) : <span className="font-normal text-neutral-400">Not added yet</span>}
                  </span>
                </div>
              }
              edit={
                <div className="max-w-sm">
                  <Field id="pf-whatsapp" label="WhatsApp number" error={fieldErrors.whatsapp} hint="Use the number you check daily. Buyers will message you here.">
                    <TextInput
                      id="pf-whatsapp"
                      type="tel"
                      inputMode="tel"
                      placeholder="0300 1234567"
                      maxLength={16}
                      value={draft.whatsapp}
                      onValue={(v) => setD("whatsapp", v)}
                      error={fieldErrors.whatsapp}
                      hasHint
                    />
                  </Field>
                </div>
              }
            />
          )}

          {cfg && enr && (
            <EnrolmentProfile
              key={JSON.stringify(enr) + profile.business.city}
              data={{
                role: profile.role,
                province: profile.business.province,
                city: profile.business.city,
                interests: profile.business.interests ?? [],
                enrolment: enr,
                name: profile.name,
                email: profile.email,
                phone: profile.phone,
                whatsapp: profile.business.whatsapp,
                cnicMasked: profile.cnicMasked,
                details: profile.business.details ?? {},
                photo: photoDoc ? { id: photoDoc.id, url: photoDoc.url ?? profile.avatarUrl ?? "" } : null,
              }}
              onSave={saveEnrol}
              onPhoto={photoActions}
            />
          )}

          {cfg && !enr && (
            <Section
              {...sectionProps("business")}
              title={cfg.businessName ? "Business details" : "Location"}
              description={cfg.businessName ? "Shown on your public profile" : "Where you are based"}
              onSave={() => {
                const body: Record<string, unknown> = {};
                if (cfg.businessName) body.businessName = draft.businessName.trim();
                if (draft.province) body.province = draft.province;
                if (draft.city.trim()) body.city = draft.city.trim();
                if (cfg.areas) body.areas = draft.areas.trim();
                if (cfg.showExperience && draft.yearsExperience) body.yearsExperience = draft.yearsExperience;
                if (cfg.showDealsIn) body.dealsIn = draft.dealsIn;
                save(body);
              }}
              view={
                <dl className="grid gap-5 sm:grid-cols-2">
                  {cfg.businessName && <Item label={cfg.businessName.label}>{profile.business.businessName}</Item>}
                  <Item label="City">{profile.business.city}</Item>
                  <Item label="Province">{provinceLabel(profile.business.province)}</Item>
                  {cfg.showExperience && <Item label="Years in real estate">{profile.business.yearsExperience}</Item>}
                  {cfg.areas && (
                    <Item label={cfg.areas.label} wide>
                      {profile.business.areas}
                    </Item>
                  )}
                  {cfg.showDealsIn && (
                    <Item label="Deals in" wide>
                      {profile.business.dealsIn.length ? (
                        <span className="flex flex-wrap gap-2">
                          {profile.business.dealsIn.map((d) => (
                            <span key={d} className="rounded-full bg-neutral-100 px-3 py-1 text-[13px] font-medium text-neutral-800">
                              {dealsLabel(d)}
                            </span>
                          ))}
                        </span>
                      ) : (
                        ""
                      )}
                    </Item>
                  )}
                </dl>
              }
              edit={
                <div className="grid gap-5 sm:grid-cols-2">
                  {cfg.businessName && (
                    <Field id="pf-business" label={cfg.businessName.label} error={fieldErrors.businessName} wide>
                      <TextInput id="pf-business" value={draft.businessName} onValue={(v) => setD("businessName", v)} maxLength={150} error={fieldErrors.businessName} />
                    </Field>
                  )}
                  <Field id="pf-province" label="Province" error={fieldErrors.province}>
                    <SelectInput id="pf-province" value={draft.province} onValue={(v) => setD("province", v)} options={PROVINCES.map((p) => ({ value: p.value, label: p.label }))} error={fieldErrors.province} />
                  </Field>
                  <Field id="pf-city" label="City" error={fieldErrors.city}>
                    <TextInput id="pf-city" value={draft.city} onValue={(v) => setD("city", v)} maxLength={60} error={fieldErrors.city} />
                  </Field>
                  {cfg.showExperience && (
                    <Field id="pf-years" label="Years in real estate" error={fieldErrors.yearsExperience}>
                      <SelectInput id="pf-years" value={draft.yearsExperience} onValue={(v) => setD("yearsExperience", v)} options={YEARS_OPTIONS.map((y) => ({ value: y, label: y }))} />
                    </Field>
                  )}
                  {cfg.areas && (
                    <Field id="pf-areas" label={cfg.areas.label} error={fieldErrors.areas} wide hint="Separate with commas">
                      <TextInput id="pf-areas" value={draft.areas} onValue={(v) => setD("areas", v)} maxLength={300} error={fieldErrors.areas} hasHint />
                    </Field>
                  )}
                  {cfg.showDealsIn && (
                    <fieldset className="sm:col-span-2">
                      <legend className="mb-2 text-sm font-semibold text-neutral-800">Deals in</legend>
                      <div className="flex flex-wrap gap-2">
                        {DEALS_IN.map((d) => {
                          const on = draft.dealsIn.includes(d.value);
                          return (
                            <button
                              key={d.value}
                              type="button"
                              aria-pressed={on}
                              onClick={() => setD("dealsIn", on ? draft.dealsIn.filter((x) => x !== d.value) : [...draft.dealsIn, d.value])}
                              className={`inline-flex h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
                                on ? "border-brand-500 bg-brand-50 text-brand-800" : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400"
                              }`}
                            >
                              {d.label}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  )}
                </div>
              }
            />
          )}

          {cfg && business && !enr && (
            <Section
              {...sectionProps("office")}
              title="Office, social and licences"
              description="Helps buyers find and trust you"
              onSave={() => {
                const body: Record<string, unknown> = { languages: draft.languages };
                for (const k of OFFICE_KEYS) body[k] = draft[k].trim();
                save(body);
              }}
              view={
                <dl className="grid gap-5 sm:grid-cols-2">
                  <Item label="Your role">{profile.business.jobRole}</Item>
                  <Item label="Office hours">{profile.business.officeHours}</Item>
                  <Item label="Office address" wide>{profile.business.officeAddress}</Item>
                  <Item label="Top 3 specialities" wide>{profile.business.specialities}</Item>
                  <Item label="Languages" wide>{(profile.business.languages ?? []).map((l) => labelOf(LANGUAGES, l)).join(", ")}</Item>
                  {(["mapLink", "facebook", "instagramTiktok", "youtube", "website"] as const).map((k) => (
                    <Item key={k} label={{ mapLink: "Google Maps", facebook: "Facebook", instagramTiktok: "Instagram / TikTok", youtube: "YouTube", website: "Website" }[k]}>
                      {profile.business[k] ? (
                        <a href={profile.business[k]} target="_blank" rel="noopener noreferrer nofollow" className="text-brand-700 hover:underline">
                          {profile.business[k]}
                        </a>
                      ) : (
                        ""
                      )}
                    </Item>
                  ))}
                  <Item label="PRA / tax no.">{profile.business.praNo}</Item>
                  <Item label="RERA licence no.">{profile.business.reraNo}</Item>
                </dl>
              }
              edit={
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field id="pf-jobRole" label="Your role" required={false}>
                    <SelectInput id="pf-jobRole" value={draft.jobRole} onValue={(x) => setD("jobRole", x)} options={JOB_ROLES.map((j) => ({ value: j, label: j }))} />
                  </Field>
                  {(
                    [
                      ["officeHours", "Office hours", "e.g. Mon to Sat, 11am to 8pm", 100, false],
                      ["officeAddress", "Office address", "Shop / office no., block, society", 200, true],
                      ["specialities", "Top 3 specialities", "e.g. DHA plots, Etihad Town files, rentals", 200, true],
                      ["mapLink", "Google Maps link", "https://maps.app.goo.gl/...", 500, false],
                      ["facebook", "Facebook page", "https://facebook.com/...", 300, false],
                      ["instagramTiktok", "Instagram / TikTok", "https://", 300, false],
                      ["youtube", "YouTube", "https://youtube.com/...", 300, false],
                      ["website", "Website", "https://", 300, false],
                      ["praNo", "PRA / tax registration no.", "If registered", 60, false],
                      ["reraNo", "Regulator licence no. (RERA)", "When available", 60, false],
                    ] as const
                  ).map(([k, label, ph, max, wide]) => (
                    <Field key={k} id={`pf-${k}`} label={label} required={false} error={fieldErrors[k]} wide={wide}>
                      <TextInput id={`pf-${k}`} value={draft[k]} onValue={(x) => setD(k, x)} placeholder={ph} maxLength={max} error={fieldErrors[k]} />
                    </Field>
                  ))}
                  <ChipGroup label="Languages you speak" options={LANGUAGES} value={draft.languages} onChange={(x) => setD("languages", x)} />
                </div>
              }
            />
          )}

          {cfg && cfg.fields.length > 0 && !enr && (
            <Section
              {...sectionProps("role")}
              title={cfg.profileTitle}
              description="Details specific to your account type"
              onSave={() => {
                const details: Record<string, string> = {};
                for (const f of cfg.fields) details[f.name] = (draft.details[f.name] ?? "").trim();
                save({ details });
              }}
              view={
                <dl className="grid gap-5 sm:grid-cols-2">
                  {cfg.fields.map((f) => (
                    <Item key={f.name} label={f.label} wide={f.wide}>
                      {f.type === "url" && profile.business.details?.[f.name] ? (
                        <a href={profile.business.details[f.name]} target="_blank" rel="noopener noreferrer nofollow" className="text-brand-700 hover:underline">
                          {profile.business.details[f.name]}
                        </a>
                      ) : (
                        profile.business.details?.[f.name] ?? ""
                      )}
                    </Item>
                  ))}
                </dl>
              }
              edit={<div className="grid gap-5 sm:grid-cols-2">{cfg.fields.map(renderDetail)}</div>}
            />
          )}

          {cfg && (
            <Section
              {...sectionProps("about")}
              title={cfg.businessName ? "About your business" : "About you"}
              description="A short introduction buyers can read"
              onSave={() => save({ about: draft.about.trim() })}
              view={
                profile.business.about ? (
                  <p className="whitespace-pre-line text-[15px] leading-relaxed text-neutral-800">{profile.business.about}</p>
                ) : (
                  <p className="text-[15px] text-neutral-400">Not added yet</p>
                )
              }
              edit={
                <Field id="pf-about" label="About" error={fieldErrors.about} hint={`${draft.about.length} / 600 characters`}>
                  <textarea
                    id="pf-about"
                    rows={5}
                    maxLength={600}
                    value={draft.about}
                    onChange={(e) => setD("about", e.target.value)}
                    className={`${inputCls(fieldErrors.about)} h-auto resize-y py-3 leading-relaxed`}
                  />
                </Field>
              }
            />
          )}

          {/* Enrollment form wale users: photo Section 1 me hai, form me documents nahi hote */}
          {cfg && !enr && <DocumentsCard profile={profile} kinds={docKinds} reload={reload} />}
        </div>

        {/* Side column */}
        <aside className="space-y-6">
          {cfg && enr && role && (
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-neutral-500">Your member card</p>
              <EnrolPreview d={draftFromProfile(profile)} role={role} pct={profileCompleteness(profile).pct} />
            </div>
          )}

          {cfg && (
            <Panel title="Profile strength">
              <div className="flex items-center gap-4">
                <Ring pct={pct} />
                <p className="text-sm leading-relaxed text-neutral-600">
                  {pct === 100 ? "Your profile is complete." : "Complete profiles are approved faster and get more enquiries."}
                </p>
              </div>
              {missing.length > 0 && (
                <ul className="mt-4 space-y-1 border-t border-neutral-100 pt-4">
                  {missing.slice(0, 6).map((m) => (
                    <li key={m.label}>
                      <button
                        type="button"
                        onClick={() => open(m.section)}
                        className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-1.5 text-left text-sm text-neutral-700 hover:bg-neutral-50"
                      >
                        <span className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-neutral-300" />
                          {m.label}
                        </span>
                        <span className="text-[13px] font-semibold text-brand-700">Add</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          )}

          <Panel title="Verification">
            <ul className="space-y-3 text-sm">
              <li className="flex items-center justify-between gap-3">
                <span className="text-neutral-600">Account status</span>
                <VerifyBadge p={profile} />
              </li>
              {role && showsPlan(role) && profile.business.plan && (
                <li className="flex items-center justify-between gap-3">
                  <span className="text-neutral-600">Plan</span>
                  <span className="font-semibold text-ink">{labelOf(PLANS, profile.business.plan)}</span>
                </li>
              )}
              {profile.business.trialEndsAt && (
                <li className="flex items-center justify-between gap-3">
                  <span className="text-neutral-600">Free plan until</span>
                  <span className="font-semibold text-ink">{new Date(profile.business.trialEndsAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                </li>
              )}
              {cfg?.cnicRequired && (
                <li className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-neutral-600">
                    <FontAwesomeIcon icon={faIdCard} className="h-3.5 w-3.5" /> CNIC
                  </span>
                  <span className="font-mono text-[13px] font-semibold text-ink">{profile.cnicMasked ?? "Not added"}</span>
                </li>
              )}
            </ul>
            {cfg?.cnicRequired && (
              <p className="mt-4 rounded-lg bg-neutral-50 px-3 py-2.5 text-[13px] leading-relaxed text-neutral-600">
                Your CNIC is private and only used by our verification team.
              </p>
            )}
          </Panel>

          <PasswordCard />
        </aside>
      </div>
    </div>
  );
}

/* ---------------- Password ---------------- */

function PasswordCard() {
  const [openForm, setOpenForm] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ current?: string; next?: string; confirm?: string }>({});
  const [msg, setMsg] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs: typeof errors = {};
    if (!current) errs.current = "Enter your current password.";
    if (!passwordOk(next)) errs.next = "New password does not meet all the rules.";
    if (next !== confirm) errs.confirm = "Passwords do not match.";
    setErrors(errs);
    if (errs.current || errs.next || errs.confirm) return;

    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/auth/update-profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setMsg({ tone: "error", text: json?.error ?? "Could not change your password." });
        return;
      }
      setMsg({ tone: "success", text: "Password changed. Other devices have been signed out." });
      setCurrent("");
      setNext("");
      setConfirm("");
      setOpenForm(false);
    } catch {
      setMsg({ tone: "error", text: "Network error. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section id="section-security" className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-neutral-100 px-5 py-4">
        <h2 className="flex items-center gap-2 text-base font-bold text-ink">
          <FontAwesomeIcon icon={faLock} className="h-3.5 w-3.5 text-neutral-500" /> Password
        </h2>
        {!openForm && (
          <button type="button" onClick={() => setOpenForm(true)} className="text-sm font-semibold text-brand-700 hover:underline">
            Change
          </button>
        )}
      </div>
      <div className="p-5">
        {msg && (
          <div className="mb-4">
            <Alert tone={msg.tone}>{msg.text}</Alert>
          </div>
        )}
        {openForm ? (
          <form onSubmit={submit} noValidate className="space-y-4">
            <Field id="pw-current" label="Current password" error={errors.current}>
              <PasswordInput id="pw-current" value={current} onValue={setCurrent} error={errors.current} />
            </Field>
            <Field id="pw-new" label="New password" error={errors.next}>
              <PasswordInput id="pw-new" autoComplete="new-password" value={next} onValue={setNext} error={errors.next} />
            </Field>
            <PasswordRules password={next} />
            <Field id="pw-confirm" label="Confirm new password" error={errors.confirm}>
              <PasswordInput id="pw-confirm" autoComplete="new-password" value={confirm} onValue={setConfirm} error={errors.confirm} />
            </Field>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setOpenForm(false);
                  setErrors({});
                }}
                className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-neutral-300 text-sm font-semibold text-ink hover:bg-neutral-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-brand-500 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
              >
                {saving ? "Saving" : "Update"}
              </button>
            </div>
          </form>
        ) : (
          <p className="text-sm leading-relaxed text-neutral-600">Use a strong password you do not use on other websites.</p>
        )}
      </div>
    </section>
  );
}

export default function ProfileManager() {
  const { profile, loading, error, reload } = useAccountProfile();
  if (loading) return <LoadingBlock label="Loading your profile" />;
  if (error || !profile) {
    return (
      <Panel>
        <ErrorBlock message={error || "Profile not found."} onRetry={() => reload()} />
      </Panel>
    );
  }
  return <ProfileView profile={profile} reload={() => reload({ silent: true })} />;
}