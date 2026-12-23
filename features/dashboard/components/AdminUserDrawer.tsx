// FILE PATH: features/dashboard/components/AdminUserDrawer.tsx   (REPLACE)
// Admin > Users > kisi user par "Review" dabane se khulta hai (right side panel).
// - Sign up ki saari info (enrolment form ke sab fields) aur documents
// - Approve (active + verified), Reject (wajah ke sath), Edit (har field)
"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUpRightFromSquare,
  faCircleCheck,
  faCircleXmark,
  faFilePdf,
  faLock,
  faPen,
  faPlus,
  faTrashCan,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { isPublicRoleId, roleLabel } from "@/lib/auth/role-config";
import { EXPERIENCE_GROUPS, SOCIAL_FIELDS, type SocialFieldKey } from "@/lib/constants/enrolment-options";
import { interestTypesOf, toUrl, type SavedEnrolment } from "@/features/auth/components/enrolment/mapping";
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
  labelOf,
  provinceLabel,
  showsPlan,
} from "@/lib/auth/role-fields";
import {
  Alert,
  Checkbox,
  ChipGroup,
  Field,
  PrimaryButton,
  SecondaryButton,
  SelectInput,
  Spinner,
  TextArea,
  TextInput,
  formatPkMobile,
} from "@/features/auth/components/AuthUI";

/* ---------------- types ---------------- */

interface TeamMember {
  name: string;
  mobile: string;
  role: string;
}

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  status: string;
  verificationStatus: string;
  verificationRejectionReason?: string;
  cnic?: string;
  avatarUrl?: string;
  createdAt: string;
  verifiedAt?: string;
  lastLoginAt?: string;
  profile?: {
    businessName?: string;
    whatsapp?: string;
    province?: string;
    city?: string;
    areas?: string;
    yearsExperience?: string;
    dealsIn?: string[];
    about?: string;
    details?: Record<string, string>;
    source?: string;
    referralCode?: string;
    whatsappUpdates?: boolean;
    termsAcceptedAt?: string;
    truthAcceptedAt?: string;
    conductAcceptedAt?: string;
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
    team?: TeamMember[];
    teamShareLeads?: boolean;
    trialEndsAt?: string;
    /** Enrollment form (8 sections) ki detail */
    enrolment?: IEnrolment;
  };
}

type IEnrolment = SavedEnrolment;

const DEAL_LABELS: Record<string, string> = { buying: "Buying", selling: "Selling", rent: "Rent", construction: "Construction" };

/** Link bana do (www.…, facebook.com/…, @name) taake admin click kar sake */
const linkOf = (url: string, platform: string) => (/^https?:\/\//i.test(url) ? url : toUrl(url, platform as SocialFieldKey) ?? url);

/** Enrollment form ki poori detail, form ke 8 sections ki tarteeb me (read only). Purane form ki details bhi. */
function EnrolmentBlocks({ e }: { e: IEnrolment }) {
  const b = e.business ?? {};
  const deals = Object.entries(e.deals ?? {});
  const list = (x?: string[]) => (x && x.length ? x.join(", ") : "");
  const exp = EXPERIENCE_GROUPS.map((g) => ({ g, rows: Object.entries(e.experience?.[g.key] ?? {}).filter(([, n]) => n > 0) }));
  const social = e.social ?? [];
  const v3 = e.version === 3;
  return (
    <>
      {v3 && (
        <Block title="Registration form">
          <dl>
            <Row label="Form">{e.form ? `Form ${e.form}` : ""}</Row>
            <Row label="Registering as">{e.category}</Row>
          </dl>
        </Block>
      )}
      <Block title="1. Personal Information">
        <dl>
          <Row label="Father's name">{e.fatherName}</Row>
          {!v3 && <Row label="Date of birth">{fmtDate(e.dob)}</Row>}
        </dl>
      </Block>
      <Block title="2. Contact Details & Address">
        <dl>
          <Row label="District">{e.district}</Row>
          <Row label="Complete address">{e.address}</Row>
          {e.businessPhone && <Row label="Business number">{formatPkMobile(e.businessPhone)}</Row>}
        </dl>
      </Block>
      <Block title="3. Educational Qualification">
        <dl>
          <Row label="Highest qualification">{e.qualification?.level}</Row>
          <Row label="Major subjects">{e.qualification?.subject}</Row>
          <Row label="Passing year">{e.qualification?.year}</Row>
        </dl>
      </Block>
      <Block title="4. Business Information">
        <dl>
          <Row label="Business name">{b.name}</Row>
          <Row label="Established">{b.establishedYear || fmtDate(b.establishedOn)}</Row>
          {b.city && <Row label="Head office city">{b.city}</Row>}
          {b.staff && <Row label="Agents / staff">{b.staff}</Row>}
          <Row label="Years of experience">{b.yearsExperience}</Row>
          <Row label="Role">{b.role}</Row>
          <Row label="Business address">{b.address || b.officeAddress}</Row>
          <Row label="Business work area">{b.workArea}</Row>
          <Row label="Housing societies">{list(b.societies)}</Row>
          {b.email && <Row label="Business email">{b.email}</Row>}
          {b.phone && <Row label="Business contact">{formatPkMobile(b.phone)}</Row>}
        </dl>
      </Block>
      <Block title="5. Professional Experience">
        <dl>
          {exp.map(({ g, rows }) => (
            <Row key={g.key} label={g.label}>
              {rows.length ? rows.map(([t, n]) => `${t}: ${n}`).join(", ") : ""}
            </Row>
          ))}
          {deals.map(([k, v]) => (
            <Row key={k} label={`${DEAL_LABELS[k] ?? k} (old form)`}>
              {v && v.length ? v.join(", ") : "Yes (no types chosen)"}
            </Row>
          ))}
        </dl>
      </Block>
      {v3 && e.form === "D" && (
        <Block title="Project Authorisation">
          <dl>
            {!e.projects?.length && <Row label="Projects">New, no project yet</Row>}
            {(e.projects ?? []).map((p, i) => (
              <Row key={i} label={`Project ${i + 1}`}>
                {[
                  p.name,
                  p.developer && `Developer: ${p.developer}`,
                  p.code && `Dealer code: ${p.code}`,
                  p.authorisedFor?.length ? `Authorised for: ${p.authorisedFor.join(", ")}` : "",
                  p.unitsSold && `Units / files sold: ${p.unitsSold}`,
                  p.salesStaff && `Sales staff: ${p.salesStaff}`,
                  p.siteOffice && `Site office: ${p.siteOffice}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Row>
            ))}
            <Row label="Other projects">{list(e.otherProjects ?? undefined)}</Row>
          </dl>
        </Block>
      )}
      {v3 && e.form === "C" && (
        <Block title="What you build and main projects">
          <dl>
            <Row label="What do you build?">{list(e.buildTypes ?? undefined)}</Row>
            {(e.mainProjects ?? []).map((m, i) => (
              <Row key={i} label={`Project ${i + 1}`}>
                {[m.name, m.location, m.status].filter(Boolean).join(" · ")}
              </Row>
            ))}
            <Row label="Services needed">{list(e.servicesNeeded ?? undefined)}</Row>
          </dl>
        </Block>
      )}
      <Block title="6. Social Media Accounts">
        <dl>
          {social.length === 0 && <Row label="Accounts">{""}</Row>}
          {social.map((s) => (
            <Row key={s.platform} label={SOCIAL_FIELDS.find((f) => f.value === s.platform)?.label ?? s.platform.charAt(0).toUpperCase() + s.platform.slice(1)}>
              <a href={linkOf(s.url, s.platform)} target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:underline">
                {s.url}
              </a>
            </Row>
          ))}
        </dl>
      </Block>
      <Block title="7. Future Business Interests">
        <dl>
          <Row label="City">{list(e.interest?.cities)}</Row>
          <Row label="Housing societies">{list(e.interest?.societies)}</Row>
          <Row label="Business interest type">{list(interestTypesOf(e))}</Row>
          {e.interest?.budget && <Row label="Budget (old form)">{e.interest.budget}</Row>}
        </dl>
      </Block>
    </>
  );
}

interface AdminDoc {
  id: string;
  kind: string;
  fileName: string;
  private: boolean;
  isPdf: boolean;
  viewUrl: string | null;
  uploadedAt: string | null;
}

const fmtDate = (d?: string | null) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

const opts = (list: readonly string[]) => list.map((x) => ({ value: x, label: x }));

/* ---------------- small parts ---------------- */

export function AccountBadge({ status, verification }: { status: string; verification?: string }) {
  if (status === "blocked") return <Badge tone="red">Blocked</Badge>;
  if (status === "suspended") return <Badge tone="amber">Suspended</Badge>;
  if (verification === "rejected") return <Badge tone="red">Rejected</Badge>;
  if (status === "pending_verification") return <Badge tone="blue">Waiting for approval</Badge>;
  if (verification === "verified") return <Badge tone="green">Verified</Badge>;
  return <Badge tone="neutral">Active</Badge>;
}

function Badge({ tone, children }: { tone: "green" | "amber" | "red" | "blue" | "neutral"; children: ReactNode }) {
  const cls = {
    green: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    amber: "bg-amber-50 text-amber-800 ring-amber-200",
    red: "bg-red-50 text-red-700 ring-red-200",
    blue: "bg-sky-50 text-sky-800 ring-sky-200",
    neutral: "bg-neutral-100 text-neutral-700 ring-neutral-200",
  }[tone];
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${cls}`}>{children}</span>;
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-neutral-200 px-5 py-5 sm:px-6">
      <h3 className="text-[13px] font-semibold uppercase tracking-[0.1em] text-neutral-500">{title}</h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Row({ label, children, link }: { label: string; children?: ReactNode; link?: boolean }) {
  const empty = children === undefined || children === null || children === "" || (Array.isArray(children) && !children.length);
  return (
    <div className="grid grid-cols-[150px_minmax(0,1fr)] gap-3 py-1.5 text-sm">
      <dt className="text-neutral-500">{label}</dt>
      <dd className={`min-w-0 break-words ${empty ? "text-neutral-400" : "font-medium text-ink"}`}>
        {empty ? (
          "Not given"
        ) : link && typeof children === "string" ? (
          <a href={children} target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:underline">
            {children}
          </a>
        ) : (
          children
        )}
      </dd>
    </div>
  );
}

/* ---------------- edit form ---------------- */

type Draft = Record<string, string>;

function toDraft(u: AdminUser): Draft {
  const p = u.profile ?? {};
  return {
    name: u.name ?? "",
    email: u.email ?? "",
    phone: u.phone ?? "",
    cnic: u.cnic ?? "",
    whatsapp: p.whatsapp ?? "",
    businessName: p.businessName ?? "",
    jobRole: p.jobRole ?? "",
    province: p.province ?? "",
    city: p.city ?? "",
    officeAddress: p.officeAddress ?? "",
    areas: p.areas ?? "",
    yearsExperience: p.yearsExperience ?? "",
    specialities: p.specialities ?? "",
    mapLink: p.mapLink ?? "",
    officeHours: p.officeHours ?? "",
    facebook: p.facebook ?? "",
    instagramTiktok: p.instagramTiktok ?? "",
    youtube: p.youtube ?? "",
    website: p.website ?? "",
    praNo: p.praNo ?? "",
    reraNo: p.reraNo ?? "",
    about: p.about ?? "",
    plan: p.plan ?? "",
    source: p.source ?? "",
    referralCode: p.referralCode ?? "",
  };
}

function EditForm({ user, onSaved, onCancel }: { user: AdminUser; onSaved: () => void; onCancel: () => void }) {
  const role = isPublicRoleId(user.role) ? user.role : null;
  const cfg = role ? ROLE_FORMS[role] : null;
  const business = role ? isBusinessRole(role) : false;

  const [d, setD] = useState<Draft>(() => toDraft(user));
  const [details, setDetails] = useState<Record<string, string>>(() => ({ ...(user.profile?.details ?? {}) }));
  const [dealsIn, setDealsIn] = useState<string[]>(user.profile?.dealsIn ?? []);
  const [languages, setLanguages] = useState<string[]>(user.profile?.languages ?? []);
  const [interests, setInterests] = useState<string[]>(user.profile?.interests ?? []);
  const [team, setTeam] = useState<TeamMember[]>(user.profile?.team ?? []);
  const [shareLeads, setShareLeads] = useState(!!user.profile?.teamShareLeads);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fe, setFe] = useState<Record<string, string>>({});

  const set = (k: string) => (val: string) => {
    setD((p) => ({ ...p, [k]: val }));
    if (fe[k]) setFe((p) => ({ ...p, [k]: "" }));
  };

  const input = (k: string, label: string, o: { type?: string; max?: number; placeholder?: string; wide?: boolean } = {}) => (
    <Field id={`ae-${k}`} label={label} error={fe[k]} wide={o.wide}>
      <TextInput id={`ae-${k}`} type={o.type ?? "text"} value={d[k] ?? ""} onValue={set(k)} maxLength={o.max ?? 150} placeholder={o.placeholder} error={fe[k]} />
    </Field>
  );

  async function save() {
    setSaving(true);
    setError("");
    setFe({});
    const data: Record<string, unknown> = { name: d.name.trim(), email: d.email.trim(), phone: d.phone.replace(/[\s-]/g, "") };
    if (cfg) {
      Object.assign(data, {
        cnic: d.cnic.trim(),
        whatsapp: d.whatsapp.replace(/[\s-]/g, ""),
        about: d.about,
        interests,
        details: Object.fromEntries(Object.entries(details).filter(([k]) => cfg.fields.some((f) => f.name === k))),
        source: d.source,
        referralCode: d.referralCode,
      });
      if (d.province) data.province = d.province;
      if (d.city.trim()) data.city = d.city.trim();
      if (cfg.businessName) data.businessName = d.businessName;
      if (cfg.areas) data.areas = d.areas;
      if (cfg.showExperience && d.yearsExperience) data.yearsExperience = d.yearsExperience;
      if (cfg.showDealsIn) data.dealsIn = dealsIn;
      if (business) {
        for (const k of ["jobRole", "officeAddress", "mapLink", "officeHours", "specialities", "facebook", "instagramTiktok", "youtube", "website", "praNo", "reraNo"]) data[k] = d[k];
        data.languages = languages;
      }
      if (role && showsPlan(role)) data.plan = d.plan;
      if (role && ROLE_FORMS[role] && team) {
        data.team = team.filter((t) => t.name.trim() || t.mobile.trim()).map((t) => ({ ...t, mobile: t.mobile.replace(/[\s-]/g, "") }));
        data.teamShareLeads = shareLeads;
      }
    }

    try {
      const res = await fetch(`/api/admin/users/${user._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "edit", data }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setFe(json?.fieldErrors ?? {});
        setError(json?.error ?? "Could not save changes.");
        return;
      }
      onSaved();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="px-5 pb-6 sm:px-6">
      {error && (
        <div className="mt-5">
          <Alert>{error}</Alert>
        </div>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-neutral-500 sm:col-span-2">Account</p>
        {input("name", "Full name", { max: 100 })}
        {input("email", "Email (sign in)", { type: "email", max: 254 })}
        {input("phone", "Mobile", { type: "tel", max: 16 })}
        {cfg && input("whatsapp", "WhatsApp", { type: "tel", max: 16 })}
        {cfg && input("cnic", "CNIC", { max: 15, placeholder: "00000-0000000-0" })}
      </div>

      {cfg && (
        <>
          <div className="mt-6 grid gap-4 border-t border-neutral-200 pt-5 sm:grid-cols-2">
            <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-neutral-500 sm:col-span-2">Business and location</p>
            {cfg.businessName && input("businessName", cfg.businessName.label)}
            {business && (
              <Field id="ae-jobRole" label="Role in business">
                <SelectInput id="ae-jobRole" value={d.jobRole} onValue={set("jobRole")} options={opts(JOB_ROLES)} />
              </Field>
            )}
            <Field id="ae-province" label="Province" error={fe.province}>
              <SelectInput id="ae-province" value={d.province} onValue={set("province")} options={PROVINCES} error={fe.province} />
            </Field>
            {input("city", "City", { max: 60 })}
            {business && input("officeAddress", "Office address", { max: 200, wide: true })}
            {cfg.areas && input("areas", cfg.areas.label, { max: 300, wide: true })}
            {cfg.showExperience && (
              <Field id="ae-years" label="Years in real estate">
                <SelectInput id="ae-years" value={d.yearsExperience} onValue={set("yearsExperience")} options={opts(YEARS_OPTIONS)} />
              </Field>
            )}
            {cfg.showDealsIn && <ChipGroup label="Deals in" options={DEALS_IN} value={dealsIn} onChange={setDealsIn} />}
          </div>

          {cfg.fields.length > 0 && (
            <div className="mt-6 grid gap-4 border-t border-neutral-200 pt-5 sm:grid-cols-2">
              <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-neutral-500 sm:col-span-2">{cfg.profileTitle}</p>
              {cfg.fields.map((f) => {
                const id = `ae-d-${f.name}`;
                const err = fe[`details.${f.name}`];
                const val = details[f.name] ?? "";
                const onValue = (x: string) => setDetails((p) => ({ ...p, [f.name]: x }));
                return (
                  <Field key={f.name} id={id} label={f.label} error={err} wide={f.wide}>
                    {f.type === "select" ? (
                      <SelectInput id={id} value={val} onValue={onValue} options={opts(f.options ?? [])} error={err} />
                    ) : (
                      <TextInput id={id} value={val} onValue={onValue} maxLength={f.max ?? 120} error={err} />
                    )}
                  </Field>
                );
              })}
            </div>
          )}

          {business && (
            <div className="mt-6 grid gap-4 border-t border-neutral-200 pt-5 sm:grid-cols-2">
              <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-neutral-500 sm:col-span-2">Office, social and licences</p>
              {input("specialities", "Top 3 specialities", { max: 200, wide: true })}
              {input("mapLink", "Google Maps link", { type: "url", max: 500 })}
              {input("officeHours", "Office hours", { max: 100 })}
              <ChipGroup label="Languages" options={LANGUAGES} value={languages} onChange={setLanguages} />
              {input("facebook", "Facebook", { type: "url", max: 300 })}
              {input("instagramTiktok", "Instagram / TikTok", { type: "url", max: 300 })}
              {input("youtube", "YouTube", { type: "url", max: 300 })}
              {input("website", "Website", { type: "url", max: 300 })}
              {input("praNo", "PRA / tax no.", { max: 60 })}
              {input("reraNo", "RERA licence no.", { max: 60 })}
            </div>
          )}

          <div className="mt-6 grid gap-4 border-t border-neutral-200 pt-5 sm:grid-cols-2">
            <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-neutral-500 sm:col-span-2">Plan and other</p>
            {role && showsPlan(role) && (
              <Field id="ae-plan" label="Plan">
                <SelectInput id="ae-plan" value={d.plan} onValue={set("plan")} options={PLANS} />
              </Field>
            )}
            <Field id="ae-source" label="Heard about us from">
              <SelectInput id="ae-source" value={d.source} onValue={set("source")} options={opts(SOURCE_OPTIONS)} />
            </Field>
            {input("referralCode", "Referral code", { max: 40 })}
            <ChipGroup label="Interested in" options={INTERESTS} value={interests} onChange={setInterests} />
            <Field id="ae-about" label="About" wide>
              <TextArea id="ae-about" value={d.about} onValue={set("about")} maxLength={600} rows={3} />
            </Field>
          </div>

          {role && (user.profile?.team?.length || ["agency_admin", "marketing_company", "developer", "contractor", "property_manager"].includes(role)) ? (
            <div className="mt-6 border-t border-neutral-200 pt-5">
              <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-neutral-500">Team</p>
              <div className="mt-3 space-y-3">
                {team.map((t, i) => (
                  <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_120px_auto]">
                    <TextInput id={`ae-t-${i}-n`} aria-label="Name" placeholder="Name" value={t.name} maxLength={100} error={fe[`team.${i}.name`]} onValue={(x) => setTeam((p) => p.map((r, j) => (j === i ? { ...r, name: x } : r)))} />
                    <TextInput id={`ae-t-${i}-m`} aria-label="Mobile" placeholder="0300 1234567" value={t.mobile} maxLength={16} error={fe[`team.${i}.mobile`]} onValue={(x) => setTeam((p) => p.map((r, j) => (j === i ? { ...r, mobile: x } : r)))} />
                    <SelectInput id={`ae-t-${i}-r`} aria-label="Access" value={t.role} options={TEAM_ROLES} onValue={(x) => setTeam((p) => p.map((r, j) => (j === i ? { ...r, role: x || "agent" } : r)))} />
                    <button type="button" aria-label="Remove" onClick={() => setTeam((p) => p.filter((_, j) => j !== i))} className="flex h-12 w-12 items-center justify-center rounded-lg text-neutral-500 hover:bg-red-50 hover:text-red-600">
                      <FontAwesomeIcon icon={faTrashCan} className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                {team.length < TEAM_MAX && (
                  <button type="button" onClick={() => setTeam((p) => [...p, { name: "", mobile: "", role: "agent" }])} className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline">
                    <FontAwesomeIcon icon={faPlus} className="h-3 w-3" /> Add person
                  </button>
                )}
                <Checkbox id="ae-share" checked={shareLeads} onChange={setShareLeads}>
                  Share leads with team
                </Checkbox>
              </div>
            </div>
          ) : null}
        </>
      )}

      <div className="sticky bottom-0 -mx-5 mt-6 flex justify-end gap-2 border-t border-neutral-200 bg-white px-5 py-4 sm:-mx-6 sm:px-6">
        <SecondaryButton type="button" onClick={onCancel} disabled={saving}>
          Cancel
        </SecondaryButton>
        <PrimaryButton type="button" onClick={save} loading={saving} loadingText="Saving">
          Save changes
        </PrimaryButton>
      </div>
    </div>
  );
}

/* ---------------- drawer ---------------- */

export default function AdminUserDrawer({ userId, onClose, onChanged }: { userId: string; onClose: () => void; onChanged: () => void }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [docs, setDocs] = useState<AdminDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"view" | "edit" | "reject">("view");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.error ?? "Could not load this user.");
      setUser(json.data.user);
      setDocs(json.data.documents ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load this user.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  async function act(body: Record<string, unknown>, done: string) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.error ?? "Action failed.");
      setNotice(done);
      setMode("view");
      setReason("");
      await load();
      onChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed.");
    } finally {
      setBusy(false);
    }
  }

  const role = user && isPublicRoleId(user.role) ? user.role : null;
  const cfg = role ? ROLE_FORMS[role] : null;
  const p = user?.profile ?? {};
  const waiting = user ? user.status === "pending_verification" || user.verificationStatus === "pending" : false;
  const approved = user?.verificationStatus === "verified" && user.status === "active";

  const docsByKind = useMemo(() => {
    const m: Record<string, AdminDoc[]> = {};
    for (const d of docs) (m[d.kind] ??= []).push(d);
    return m;
  }, [docs]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="User details">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />
      <div className="relative flex h-full w-full max-w-[720px] flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-neutral-200 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3.5">
            {user?.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.avatarUrl} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
            ) : (
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-base font-bold text-brand-500">
                {user?.name?.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "U"}
              </span>
            )}
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-ink">{user?.name ?? "Loading"}</h2>
              {user && (
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="text-sm text-neutral-600">{roleLabel(user.role)}</span>
                  <AccountBadge status={user.status} verification={user.verificationStatus} />
                </div>
              )}
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-ink">
            <FontAwesomeIcon icon={faXmark} className="h-5 w-5" />
          </button>
        </div>

        {/* Actions */}
        {user && mode !== "edit" && (
          <div className="flex flex-wrap gap-2 border-b border-neutral-200 bg-neutral-50 px-5 py-3 sm:px-6">
            {!approved && (
              <PrimaryButton type="button" onClick={() => act({ action: "approve" }, "Account approved.")} loading={busy && mode === "view"} loadingText="Approving" className="h-10 px-4 text-sm">
                <FontAwesomeIcon icon={faCircleCheck} className="h-4 w-4" /> Approve
              </PrimaryButton>
            )}
            {user.verificationStatus !== "rejected" && (
              <SecondaryButton type="button" onClick={() => setMode(mode === "reject" ? "view" : "reject")} className="h-10 px-4 text-sm">
                <FontAwesomeIcon icon={faCircleXmark} className="h-4 w-4 text-red-600" /> Reject
              </SecondaryButton>
            )}
            <SecondaryButton type="button" onClick={() => setMode("edit")} className="h-10 px-4 text-sm">
              <FontAwesomeIcon icon={faPen} className="h-3.5 w-3.5" /> Edit info
            </SecondaryButton>
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          {loading && !user ? (
            <div className="flex h-64 items-center justify-center">
              <Spinner className="h-6 w-6 text-brand-500" />
            </div>
          ) : !user ? (
            <div className="p-6">
              <Alert>{error || "User not found."}</Alert>
            </div>
          ) : mode === "edit" ? (
            <EditForm
              user={user}
              onCancel={() => setMode("view")}
              onSaved={async () => {
                setMode("view");
                setNotice("Changes saved.");
                await load();
                onChanged();
              }}
            />
          ) : (
            <>
              {(error || notice) && (
                <div className="px-5 pt-4 sm:px-6">
                  {error ? <Alert>{error}</Alert> : <Alert tone="success">{notice}</Alert>}
                </div>
              )}

              {mode === "reject" && (
                <div className="mx-5 mt-4 rounded-xl border border-red-200 bg-red-50/60 p-4 sm:mx-6">
                  <Field id="reject-reason" label="Reason for rejection" hint="The user sees this on their profile, so be clear about what to fix.">
                    <TextArea id="reject-reason" value={reason} onValue={setReason} maxLength={1000} rows={3} placeholder="e.g. CNIC photo is not clear. Please upload a clear photo of both sides." />
                  </Field>
                  <div className="mt-3 flex justify-end gap-2">
                    <SecondaryButton type="button" onClick={() => setMode("view")} className="h-10 px-4 text-sm">
                      Cancel
                    </SecondaryButton>
                    <button
                      type="button"
                      disabled={busy || reason.trim().length < 5}
                      onClick={() => act({ action: "reject", reason }, "Account rejected. The user will see your reason.")}
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      {busy && <Spinner />} Reject account
                    </button>
                  </div>
                </div>
              )}

              {waiting && mode === "view" && !notice && (
                <div className="px-5 pt-4 sm:px-6">
                  <Alert tone="info">This account is waiting for approval. Check the details and documents below, then approve or reject.</Alert>
                </div>
              )}
              {user.verificationStatus === "rejected" && user.verificationRejectionReason && (
                <div className="px-5 pt-4 sm:px-6">
                  <Alert>Rejected: {user.verificationRejectionReason}</Alert>
                </div>
              )}

              <Block title="Contact">
                <dl>
                  <Row label="Email">{user.email}</Row>
                  <Row label="Mobile">{user.phone ? formatPkMobile(user.phone) : ""}</Row>
                  <Row label="WhatsApp">{p.whatsapp ? formatPkMobile(p.whatsapp) : ""}</Row>
                  <Row label="Province">{provinceLabel(p.province)}</Row>
                  <Row label="City">{p.city}</Row>
                  {cfg?.areas && <Row label={cfg.areas.label}>{p.areas}</Row>}
                  {role && isBusinessRole(role) && <Row label="Office address">{p.officeAddress}</Row>}
                </dl>
              </Block>

              {p.enrolment && <EnrolmentBlocks e={p.enrolment} />}

              {cfg && !p.enrolment && (
                <Block title={cfg.businessName ? "Business" : "Profile"}>
                  <dl>
                    {cfg.businessName && <Row label={cfg.businessName.label}>{p.businessName}</Row>}
                    {role && isBusinessRole(role) && <Row label="Role in business">{p.jobRole}</Row>}
                    {cfg.showExperience && <Row label="Experience">{p.yearsExperience}</Row>}
                    {cfg.showDealsIn && <Row label="Deals in">{(p.dealsIn ?? []).map((x) => labelOf(DEALS_IN, x)).join(", ")}</Row>}
                    {cfg.fields.map((f) => (
                      <Row key={f.name} label={f.label} link={f.type === "url"}>
                        {p.details?.[f.name]}
                      </Row>
                    ))}
                    <Row label="About">{p.about}</Row>
                  </dl>
                </Block>
              )}

              {role && isBusinessRole(role) && !p.enrolment && (
                <Block title="Office and social">
                  <dl>
                    <Row label="Specialities">{p.specialities}</Row>
                    <Row label="Office hours">{p.officeHours}</Row>
                    <Row label="Google Maps" link>{p.mapLink}</Row>
                    <Row label="Languages">{(p.languages ?? []).map((x) => labelOf(LANGUAGES, x)).join(", ")}</Row>
                    <Row label="Facebook" link>{p.facebook}</Row>
                    <Row label="Instagram / TikTok" link>{p.instagramTiktok}</Row>
                    <Row label="YouTube" link>{p.youtube}</Row>
                    <Row label="Website" link>{p.website}</Row>
                  </dl>
                </Block>
              )}

              {cfg && (
                <Block title="Verification">
                  <dl>
                    <Row label="CNIC">
                      {user.cnic ? (
                        <span className="inline-flex items-center gap-2 font-mono">
                          <FontAwesomeIcon icon={faLock} className="h-3 w-3 text-neutral-400" /> {user.cnic}
                        </span>
                      ) : (
                        ""
                      )}
                    </Row>
                    <Row label="PRA / tax no.">{p.praNo}</Row>
                    <Row label="RERA licence">{p.reraNo}</Row>
                    <Row label="Verified on">{fmtDate(user.verifiedAt)}</Row>
                  </dl>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {(Object.keys(DOC_KINDS) as (keyof typeof DOC_KINDS)[]).map((kind) => {
                      const list = docsByKind[kind] ?? [];
                      return (
                        <div key={kind} className="rounded-xl border border-neutral-200 p-3">
                          <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                            {DOC_KINDS[kind].label}
                            {DOC_KINDS[kind].private && <FontAwesomeIcon icon={faLock} className="h-3 w-3 text-neutral-400" />}
                          </p>
                          {list.length === 0 ? (
                            <p className="mt-1 text-sm text-neutral-400">Not uploaded</p>
                          ) : (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {list.map((doc) =>
                                doc.viewUrl ? (
                                  <a key={doc.id} href={doc.viewUrl} target="_blank" rel="noopener noreferrer" className="group relative block" title={doc.fileName}>
                                    {doc.isPdf ? (
                                      <span className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg bg-red-50 text-red-600">
                                        <FontAwesomeIcon icon={faFilePdf} className="h-6 w-6" />
                                        <span className="text-[11px] font-semibold">Open PDF</span>
                                      </span>
                                    ) : (
                                      // eslint-disable-next-line @next/next/no-img-element
                                      <img src={doc.viewUrl} alt={doc.fileName} className="h-20 w-20 rounded-lg object-cover ring-1 ring-neutral-200" />
                                    )}
                                    <span className="absolute right-1 top-1 hidden rounded bg-black/60 p-1 text-white group-hover:block">
                                      <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="h-2.5 w-2.5" />
                                    </span>
                                  </a>
                                ) : (
                                  <span key={doc.id} className="text-sm text-neutral-500">
                                    {doc.fileName || "File"}
                                  </span>
                                )
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </Block>
              )}

              {(p.team?.length ?? 0) > 0 && (
                <Block title={`Team (${p.team!.length})`}>
                  <ul className="divide-y divide-neutral-100 rounded-xl border border-neutral-200">
                    {p.team!.map((t, i) => (
                      <li key={i} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
                        <span className="font-medium text-ink">{t.name}</span>
                        <span className="text-neutral-600">{formatPkMobile(t.mobile)}</span>
                        <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-semibold text-neutral-700">{labelOf(TEAM_ROLES, t.role)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-sm text-neutral-600">Share leads with team: {p.teamShareLeads ? "Yes" : "No"}</p>
                </Block>
              )}

              <Block title="Plan and sign up">
                <dl>
                  {role && showsPlan(role) && <Row label="Plan">{labelOf(PLANS, p.plan)}</Row>}
                  {p.trialEndsAt && <Row label="Free plan ends">{fmtDate(p.trialEndsAt)}</Row>}
                  <Row label="Interested in">{(p.interests ?? []).map((x) => labelOf(INTERESTS, x)).join(", ")}</Row>
                  <Row label="Heard from">{p.source}</Row>
                  <Row label="Referral code">{p.referralCode}</Row>
                  <Row label="WhatsApp updates">{p.whatsappUpdates === undefined ? "" : p.whatsappUpdates ? "Yes" : "No"}</Row>
                  <Row label="Agreements">
                    {p.termsAcceptedAt
                      ? `Accepted ${fmtDate(p.termsAcceptedAt)}${p.truthAcceptedAt && p.conductAcceptedAt ? " (all three)" : " (terms only, older account)"}`
                      : ""}
                  </Row>
                  <Row label="Joined">{fmtDate(user.createdAt)}</Row>
                  <Row label="Last sign in">{fmtDate(user.lastLoginAt)}</Row>
                </dl>
              </Block>
            </>
          )}
        </div>
      </div>
    </div>
  );
}