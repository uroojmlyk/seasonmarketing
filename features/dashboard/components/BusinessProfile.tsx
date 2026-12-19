// FILE PATH: features/dashboard/components/BusinessProfile.tsx   (REPLACE)
// Profile ka data hook + chhota summary card (partner dashboard par).
// Poora edit wala page: features/dashboard/components/ProfileManager.tsx
"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { isPublicRoleId } from "@/lib/auth/role-config";
import { ROLE_FORMS, isBusinessRole, provinceLabel } from "@/lib/auth/role-fields";
import { ErrorBlock, LoadingBlock, Panel, StatusPill } from "@/features/dashboard/components/DashUI";
import type { SavedEnrolment } from "@/features/auth/components/enrolment/mapping";

export interface AccountProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  roleLabel: string;
  status: string;
  verificationStatus: string;
  cnicMasked: string | null;
  createdAt: string;
  avatarUrl?: string | null;
  /** Admin ne reject kiya ho to wajah */
  rejectionReason?: string;
  documents?: { id: string; kind: string; fileName: string; private: boolean; url: string | null; uploadedAt: string | null }[];
  business: {
    businessName: string;
    whatsapp: string;
    province: string;
    city: string;
    areas: string;
    yearsExperience: string;
    dealsIn: string[];
    about: string;
    details: Record<string, string>;
    jobRole?: string;
    officeAddress?: string;
    mapLink?: string;
    officeHours?: string;
    specialities?: string;
    languages?: string[];
    facebook?: string;
    instagramTiktok?: string;
    youtube?: string;
    website?: string;
    praNo?: string;
    reraNo?: string;
    plan?: string;
    interests?: string[];
    team?: { name: string; mobile: string; role: string }[];
    teamShareLeads?: boolean;
    trialEndsAt?: string | null;
    /** Naye sign up form ki details (purane users: null) */
    enrolment?: SavedEnrolment | null;
  };
}

export type ProfileSectionId =
  | "personal"
  | "whatsapp"
  | "business"
  | "office"
  | "role"
  | "about"
  | "documents"
  | "enrol-identity"
  | "enrol-contact"
  | "enrol-education"
  | "enrol-business"
  | "enrol-experience"
  | "enrol-social"
  | "enrol-interests"
  | "enrol-projects"
  | "enrol-services";

/** Profile ek baar load karo (partner dashboard aur profile page dono use karte hain) */
export function useAccountProfile() {
  const [profile, setProfile] = useState<AccountProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // opts.silent: background refresh (save ke baad), spinner nahi
  const load = useCallback(async (opts?: { silent?: boolean }) => {
    if (!opts?.silent) setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/account/profile", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.error ?? "Could not load your profile.");
      setProfile(json.data.profile);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your profile.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { profile, loading, error, reload: load };
}

/** Kitni profile bhari hai + kya baqi hai (kis section me) */
export function profileCompleteness(p: AccountProfile): { pct: number; missing: { label: string; section: ProfileSectionId }[] } {
  if (!isPublicRoleId(p.role)) return { pct: 100, missing: [] };
  const e = p.business.enrolment;
  if (e) {
    // Enrollment form wale users: form ke lazmi khane (section 4 aur 6 optional hain)
    const docs = p.documents ?? [];
    // Registration forms (version 3): Form A / B / D ke apne lazmi khane
    const form = e.version === 3 ? e.form : undefined;
    const list: { ok: boolean; label: string; section: ProfileSectionId }[] = form
      ? [
          { ok: !!p.name, label: "Full name", section: "enrol-identity" },
          ...(form === "A" || form === "D" ? [{ ok: docs.some((d) => d.kind === "profile_photo"), label: "Profile picture", section: "enrol-identity" as ProfileSectionId }] : []),
          { ok: !!e.fatherName, label: "Father's name", section: "enrol-identity" },
          { ok: !!p.business.whatsapp, label: "WhatsApp number", section: "enrol-contact" },
          { ok: !!e.district, label: "District", section: "enrol-contact" },
          { ok: !!e.address, label: "Complete address", section: "enrol-contact" },
          ...(form !== "A"
            ? [
                { ok: !!e.business?.name, label: form === "B" ? "Company name" : form === "C" ? "Company / society name" : "Dealer / firm name", section: "enrol-business" as ProfileSectionId },
                { ok: !!(e.business?.address || e.business?.officeAddress), label: form === "D" ? "Office address" : "Head office address", section: "enrol-business" as ProfileSectionId },
              ]
            : []),
          ...(form === "D" ? [{ ok: !!e.projects?.length, label: "Authorised project", section: "enrol-projects" as ProfileSectionId }] : []),
          ...(form === "A" ? [{ ok: !!e.qualification?.level, label: "Highest qualification", section: "enrol-education" as ProfileSectionId }] : []),
          ...(form === "C"
            ? [
                { ok: !!e.buildTypes?.length, label: "What you build", section: "enrol-experience" as ProfileSectionId },
                { ok: !!e.mainProjects?.length, label: "Your main projects", section: "enrol-experience" as ProfileSectionId },
                { ok: !!e.servicesNeeded?.length, label: "Services needed", section: "enrol-services" as ProfileSectionId },
              ]
            : [
                { ok: !!e.interest?.cities?.length, label: "Future city", section: "enrol-interests" as ProfileSectionId },
                { ok: !!e.interest?.societies?.length, label: "Housing societies you want", section: "enrol-interests" as ProfileSectionId },
                {
                  ok: !!(e.interest?.types?.length || e.interest?.propertyTypes?.length),
                  label: "Business interest type",
                  section: "enrol-interests" as ProfileSectionId,
                },
              ]),
        ]
      : [
          // Enrollment form ki tarah: photo, naam aur WhatsApp form ke Section 1 / 2 me (CNIC photos ab form me nahi)
          { ok: !!p.name, label: "Full name", section: "enrol-identity" },
          { ok: docs.some((d) => d.kind === "profile_photo"), label: "Profile picture", section: "enrol-identity" },
          { ok: !!e.fatherName, label: "Father's name", section: "enrol-identity" },
          { ok: !!e.dob, label: "Date of birth", section: "enrol-identity" },
          { ok: !!p.business.whatsapp, label: "WhatsApp number", section: "enrol-contact" },
          { ok: !!e.district, label: "District", section: "enrol-contact" },
          { ok: !!e.address, label: "Complete address", section: "enrol-contact" },
          { ok: !!e.qualification?.level, label: "Highest qualification", section: "enrol-education" },
          { ok: !!e.qualification?.year, label: "Passing year", section: "enrol-education" },
          { ok: !!e.interest?.cities?.length, label: "Future city", section: "enrol-interests" },
          { ok: !!e.interest?.societies?.length, label: "Housing societies you want", section: "enrol-interests" },
          { ok: !!(e.interest?.types?.length || e.interest?.propertyTypes?.length), label: "Business interest type", section: "enrol-interests" },
        ];
    const ok = list.filter((c) => c.ok).length;
    return { pct: Math.round((ok / list.length) * 100), missing: list.filter((c) => !c.ok).map(({ label, section }) => ({ label, section })) };
  }
  const cfg = ROLE_FORMS[p.role];
  const checks: { ok: boolean; label: string; section: ProfileSectionId }[] = [
    { ok: !!p.name, label: "Full name", section: "personal" },
    { ok: !!p.business.whatsapp, label: "WhatsApp number", section: "whatsapp" },
    { ok: !!p.business.city && !!p.business.province, label: "City and province", section: "business" },
  ];
  if (cfg.businessName) checks.push({ ok: !!p.business.businessName, label: cfg.businessName.label, section: "business" });
  if (cfg.areas) checks.push({ ok: !!p.business.areas, label: cfg.areas.label, section: "business" });
  if (cfg.showExperience) checks.push({ ok: !!p.business.yearsExperience, label: "Years in real estate", section: "business" });
  if (cfg.showDealsIn) checks.push({ ok: p.business.dealsIn.length > 0, label: "What you deal in", section: "business" });
  for (const f of cfg.fields) checks.push({ ok: !!p.business.details?.[f.name], label: f.label, section: "role" });
  checks.push({ ok: !!p.business.about, label: cfg.businessName ? "About your business" : "About you", section: "about" });
  const docs = p.documents ?? [];
  if (isBusinessRole(p.role)) {
    checks.push({ ok: docs.some((d) => d.kind === "profile_photo"), label: "Profile photo", section: "documents" });
    checks.push({ ok: !!p.business.specialities, label: "Top 3 specialities", section: "office" });
    checks.push({ ok: !!p.business.officeAddress, label: "Office address", section: "office" });
  }
  if (cfg.cnicRequired) checks.push({ ok: docs.some((d) => d.kind === "cnic"), label: "CNIC photos", section: "documents" });

  const done = checks.filter((c) => c.ok).length;
  return {
    pct: Math.round((done / checks.length) * 100),
    missing: checks.filter((c) => !c.ok).map(({ label, section }) => ({ label, section })),
  };
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="text-sm text-neutral-500">{label}</dt>
      <dd className="min-w-0 text-right text-sm font-semibold text-ink">{children || <span className="font-normal text-neutral-400">Not added</span>}</dd>
    </div>
  );
}

/** Dashboard home ka chhota card. (Purane props same rakhe: profile, onSaved, compact) */
export default function BusinessProfile({
  profile,
}: {
  profile: AccountProfile;
  onSaved?: () => void;
  compact?: boolean;
}) {
  const cfg = isPublicRoleId(profile.role) ? ROLE_FORMS[profile.role] : null;
  const verified = profile.verificationStatus === "verified";
  return (
    <Panel
      title="Your profile"
      action={
        <Link href="/dashboard/profile" className="text-sm font-bold text-brand-700 hover:underline">
          Edit profile
        </Link>
      }
    >
      <dl className="-my-3 divide-y divide-neutral-100">
        <Row label="Account type">{profile.roleLabel}</Row>
        {cfg?.businessName && <Row label={cfg.businessName.label}>{profile.business.businessName}</Row>}
        <Row label="WhatsApp">{profile.business.whatsapp}</Row>
        <Row label="City">{[profile.business.city, provinceLabel(profile.business.province)].filter(Boolean).join(", ")}</Row>
        <Row label="Verification">
          <StatusPill
            status={verified ? "approved" : profile.status === "pending_verification" ? "pending" : profile.verificationStatus}
            label={verified ? "Verified" : profile.status === "pending_verification" ? "Under review" : profile.verificationStatus.replace(/_/g, " ")}
          />
        </Row>
      </dl>
    </Panel>
  );
}

/** Purane imports ke liye: load + summary card */
export function BusinessProfileSection() {
  const { profile, loading, error, reload } = useAccountProfile();
  if (loading)
    return (
      <Panel title="Your profile">
        <LoadingBlock label="Loading profile" />
      </Panel>
    );
  if (error || !profile)
    return (
      <Panel title="Your profile">
        <ErrorBlock message={error || "Profile not found."} onRetry={() => reload()} />
      </Panel>
    );
  return <BusinessProfile profile={profile} />;
}