// FILE PATH: app/(dashboard)/dashboard/partner/page.tsx   (REPLACE)
// 7 naye roles ka dashboard: Consultant, Marketing Company, Contractor, Online Individual,
// Property Manager, Finance & Legal, Service Provider. (proxy.ts PATH_ACCESS se sirf yehi roles + super admin)
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import MemberSummary from "@/features/dashboard/components/MemberSummary";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faBan,
  faCalendar,
  faCircleCheck,
  faClock,
  faHouse,
  faIdCard,
  faPlus,
  faShieldHalved,
  faUserPen,
} from "@fortawesome/free-solid-svg-icons";
import { formatPkr } from "@/lib/formatters/currency";
import { isPublicRoleId, ROLE_META } from "@/lib/auth/role-config";
import { ROLE_FORMS } from "@/lib/auth/role-fields";
import {
  DashPage,
  EmptyState,
  ErrorBlock,
  LoadingBlock,
  PageHeader,
  Panel,
  PrimaryLink,
  SecondaryLink,
  StatCard,
  StatGrid,
  StatusPill,
} from "@/features/dashboard/components/DashUI";
import BusinessProfile, { useAccountProfile, type AccountProfile } from "@/features/dashboard/components/BusinessProfile";

/* eslint-disable @typescript-eslint/no-explicit-any */

const RETURN = "/dashboard/partner";

/** Role ke hisab se agle kaam (sirf asli pages ke links) */
const NEXT_STEPS: Record<string, { title: string; text: string; href: string }[]> = {
  consultant: [
    { title: "Post a property", text: "List a property for your client.", href: `/dashboard/listings/new?returnTo=${RETURN}` },
    { title: "Study society rates", text: "Keep your advice current with society details and maps.", href: "/societies" },
    { title: "See what is on the market", text: "Browse live listings your clients are asking about.", href: "/properties" },
  ],
  marketing_company: [
    { title: "Post project inventory", text: "List plots, files and units you are marketing.", href: `/dashboard/listings/new?returnTo=${RETURN}` },
    { title: "Check society pages", text: "Make sure your projects show correct details.", href: "/societies" },
  ],
  contractor: [
    { title: "Post a property", text: "Sell the houses or buildings you have built.", href: `/dashboard/listings/new?returnTo=${RETURN}` },
    { title: "Find new construction leads", text: "Owners of plots near you may need builders.", href: "/properties?type=plot" },
    { title: "Add your rate and services", text: "A clear rate per sq ft gets more calls.", href: "/dashboard/profile" },
  ],
  online_seller: [
    { title: "Post your first listing", text: "Share listings from your page here and get direct leads.", href: `/dashboard/listings/new?returnTo=${RETURN}` },
    { title: "Add your channel link", text: "Verified pages are approved faster.", href: "/dashboard/profile" },
  ],
  property_manager: [
    { title: "Add rental properties", text: "List the units you manage for rent.", href: `/dashboard/listings/new?returnTo=${RETURN}` },
    { title: "Browse rental demand", text: "See what tenants are looking at in your areas.", href: "/properties?intent=rent" },
  ],
  finance_legal: [
    { title: "Describe your services", text: "List courts, authorities and your fee so clients can decide.", href: "/dashboard/profile" },
    { title: "Know the societies", text: "Transfer and NOC questions are mostly society specific.", href: "/societies" },
  ],
  service_provider: [
    { title: "Add your portfolio", text: "A portfolio link builds trust with agents and owners.", href: "/dashboard/profile" },
    { title: "See active areas", text: "New listings show where your services are needed.", href: "/properties" },
  ],
};

function completeness(p: AccountProfile): number {
  if (!isPublicRoleId(p.role)) return 100;
  const cfg = ROLE_FORMS[p.role];
  const checks: boolean[] = [!!p.name, !!p.phone, !!p.business.city, !!p.business.province, !!p.business.whatsapp];
  if (cfg.businessName) checks.push(!!p.business.businessName);
  if (cfg.areas) checks.push(!!p.business.areas);
  if (cfg.showExperience) checks.push(!!p.business.yearsExperience);
  if (cfg.showDealsIn) checks.push(p.business.dealsIn.length > 0);
  if (cfg.cnicRequired) checks.push(!!p.cnicMasked);
  checks.push(!!p.business.about);
  for (const f of cfg.fields) checks.push(!!p.business.details?.[f.name]);
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

function ReviewBanner({ profile }: { profile: AccountProfile }) {
  const pending = profile.status === "pending_verification" && profile.verificationStatus !== "verified";
  if (!pending) return null;
  const steps = [
    { label: "Account created", done: true },
    { label: "Business details submitted", done: true },
    { label: "Verification by our team", done: false },
  ];
  return (
    <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
          <FontAwesomeIcon icon={faShieldHalved} className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-base font-extrabold text-amber-900">Your account is under review</h2>
          <p className="mt-0.5 text-sm font-medium leading-relaxed text-amber-900/80">
            You can use your dashboard now. Your public profile goes live after our team checks your details, usually
            within 1 to 2 working days. We may call you on {profile.phone ?? "your mobile"} to confirm.
          </p>
          <ol className="mt-3 flex flex-col gap-2 sm:flex-row sm:gap-6">
            {steps.map((s) => (
              <li key={s.label} className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                <FontAwesomeIcon icon={s.done ? faCircleCheck : faClock} className={`h-4 w-4 ${s.done ? "text-emerald-600" : "text-amber-600"}`} />
                {s.label}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function MyListings() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/properties?status=all&limit=50&includeDummy=false", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.error ?? "Could not load your listings.");
      setItems(json.data.properties ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your listings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(
    () => ({
      total: items.length,
      live: items.filter((p) => p.status === "approved").length,
      pending: items.filter((p) => p.status === "pending").length,
      rejected: items.filter((p) => p.status === "rejected").length,
    }),
    [items]
  );

  return (
    <>
      <StatGrid>
        <StatCard label="Total listings" value={loading ? "..." : counts.total} icon={faHouse} />
        <StatCard label="Live" value={loading ? "..." : counts.live} icon={faCircleCheck} />
        <StatCard label="Pending review" value={loading ? "..." : counts.pending} icon={faClock} />
        <StatCard label="Rejected" value={loading ? "..." : counts.rejected} icon={faBan} />
      </StatGrid>

      <Panel
        title="My listings"
        flush
        action={
          <Link href={`/dashboard/listings/new?returnTo=${RETURN}`} className="text-sm font-bold text-brand-700 hover:underline">
            Post property
          </Link>
        }
      >
        {loading ? (
          <LoadingBlock label="Loading listings" />
        ) : error ? (
          <ErrorBlock message={error} onRetry={load} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No listings yet"
            text="Post your first property. It goes live after a quick review."
            action={
              <PrimaryLink href={`/dashboard/listings/new?returnTo=${RETURN}`} icon={faPlus}>
                Post property
              </PrimaryLink>
            }
          />
        ) : (
          <ul className="divide-y divide-neutral-100">
            {items.slice(0, 8).map((p) => (
              <li key={p._id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-bold text-ink">{p.title}</p>
                  <p className="truncate text-sm font-medium text-neutral-500">
                    {[p.society ?? p.locality ?? p.location, p.city].filter(Boolean).join(", ")}
                    {p.price ? ` · PKR ${formatPkr(Number(p.price))}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <StatusPill status={p.status} />
                  <Link
                    href={`/dashboard/listings/edit/${p._id}?returnTo=${RETURN}`}
                    className="hidden text-sm font-bold text-brand-700 hover:underline sm:inline"
                  >
                    Edit
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

export default function PartnerDashboardPage() {
  const { profile, loading, error, reload } = useAccountProfile();

  if (loading) return <LoadingBlock label="Loading your dashboard" />;
  if (error || !profile) {
    return (
      <Panel>
        <ErrorBlock message={error || "Could not load your dashboard."} onRetry={reload} />
      </Panel>
    );
  }

  const meta = isPublicRoleId(profile.role) ? ROLE_META[profile.role] : null;
  const canList = !!meta?.canList;
  const pct = completeness(profile);
  const firstName = profile.name.split(" ")[0] || profile.name;
  const steps = NEXT_STEPS[profile.role] ?? [];
  const memberSince = new Date(profile.createdAt).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
  const verified = profile.verificationStatus === "verified";

  return (
    <DashPage>
      <PageHeader
        title={`Welcome, ${firstName}`}
        description={`${profile.roleLabel} dashboard${profile.business.businessName ? ` for ${profile.business.businessName}` : ""}.`}
        actions={
          <>
            <SecondaryLink href="/dashboard/profile" icon={faUserPen}>
              Edit profile
            </SecondaryLink>
            {canList && (
              <PrimaryLink href={`/dashboard/listings/new?returnTo=${RETURN}`} icon={faPlus}>
                Post property
              </PrimaryLink>
            )}
          </>
        }
      />

      <ReviewBanner profile={profile} />

      <MemberSummary />

      {canList ? (
        <MyListings />
      ) : (
        <StatGrid>
          <StatCard label="Profile complete" value={`${pct}%`} icon={faUserPen} href="/dashboard/profile" />
          <StatCard label="Verification" value={verified ? "Verified" : "In review"} icon={faIdCard} />
          <StatCard label="Member since" value={memberSince} icon={faCalendar} />
          <StatCard label="Account type" value={meta?.label.split(" /")[0] ?? profile.roleLabel} icon={faShieldHalved} />
        </StatGrid>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          {/* Profile strength */}
          <Panel title="Profile strength">
            <div className="flex items-center justify-between text-sm font-semibold">
              <span className="text-neutral-600">{pct === 100 ? "Your profile is complete" : "Complete profiles are approved faster"}</span>
              <span className="text-ink">{pct}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
            </div>
            {pct < 100 && (
              <Link href="/dashboard/profile" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:underline">
                Add missing details <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
              </Link>
            )}
          </Panel>

          {steps.length > 0 && (
            <Panel title="Next steps" flush>
              <ul className="divide-y divide-neutral-100">
                {steps.map((s) => (
                  <li key={s.title}>
                    <Link href={s.href} className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-neutral-50">
                      <span className="min-w-0">
                        <span className="block text-[15px] font-bold text-ink">{s.title}</span>
                        <span className="mt-0.5 block text-sm font-medium text-neutral-600">{s.text}</span>
                      </span>
                      <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>

        <BusinessProfile profile={profile} onSaved={reload} compact />
      </div>
    </DashPage>
  );
}