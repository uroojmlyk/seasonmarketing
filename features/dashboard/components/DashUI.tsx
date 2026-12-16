// FILE PATH: features/dashboard/components/DashUI.tsx   (NEW)
//
// Dashboard ke sab pages ke liye shared UI: ek jaisi spacing, fonts aur cards.
// Spacing rule: page = space-y-6, card padding p-5, grid gap-4. Layout (main) already padding deta hai.

import Link from "next/link";
import type { ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

/* ---------- Page wrapper + header ---------- */

export function DashPage({ children }: { children: ReactNode }) {
  return <div className="space-y-6">{children}</div>;
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-[15px] font-medium text-neutral-600">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/* ---------- Buttons ---------- */

const BTN = "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-bold transition-colors";

export function PrimaryLink({ href, children, icon }: { href: string; children: ReactNode; icon?: IconDefinition }) {
  return (
    <Link href={href} className={`${BTN} bg-brand-500 text-white hover:bg-brand-600`}>
      {icon && <FontAwesomeIcon icon={icon} className="h-3.5 w-3.5" />}
      {children}
    </Link>
  );
}

export function SecondaryLink({ href, children, icon }: { href: string; children: ReactNode; icon?: IconDefinition }) {
  return (
    <Link href={href} className={`${BTN} border border-neutral-300 bg-white text-ink hover:bg-neutral-50`}>
      {icon && <FontAwesomeIcon icon={icon} className="h-3.5 w-3.5" />}
      {children}
    </Link>
  );
}

/* ---------- Panel (white card with optional title) ---------- */

export function Panel({
  title,
  action,
  children,
  flush = false,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  flush?: boolean;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b border-neutral-200 px-5 py-3.5">
          {title && <h2 className="text-base font-extrabold text-ink">{title}</h2>}
          {action}
        </div>
      )}
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}

/* ---------- Stat card ---------- */

export function StatCard({
  label,
  value,
  icon,
  href,
  hint,
}: {
  label: string;
  value: string | number;
  icon: IconDefinition;
  href?: string;
  hint?: string;
}) {
  const body = (
    <div className="flex h-full items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3.5 transition-colors sm:gap-4 sm:p-4 hover:border-neutral-400">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 sm:h-11 sm:w-11">
        <FontAwesomeIcon icon={icon} className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xl font-extrabold leading-none text-ink sm:text-2xl">{value}</p>
        <p className="mt-1 text-sm font-semibold leading-snug text-neutral-600">{label}</p>
        {hint && <p className="truncate text-xs font-medium text-neutral-500">{hint}</p>}
      </div>
    </div>
  );
  return href ? (
    <Link href={href} className="block h-full">
      {body}
    </Link>
  ) : (
    body
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  // Mobile par bhi 2 column (pehle 1 column me 4 lambe cards scroll khatam nahi hone dete the)
  return <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">{children}</div>;
}

/* ---------- Status pill ---------- */

const PILL: Record<string, string> = {
  approved: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  active: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  live: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  rejected: "bg-red-50 text-red-800 ring-red-200",
  suspended: "bg-red-50 text-red-800 ring-red-200",
  paused: "bg-neutral-100 text-neutral-700 ring-neutral-300",
};

export function StatusPill({ status, label }: { status: string; label?: string }) {
  const key = status.toLowerCase();
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold capitalize ring-1 ${
        PILL[key] ?? "bg-neutral-100 text-neutral-700 ring-neutral-300"
      }`}
    >
      {label ?? status.replace(/_/g, " ")}
    </span>
  );
}

/* ---------- Empty / loading / error ---------- */

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <p className="text-base font-extrabold text-ink">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm font-medium text-neutral-600">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingBlock({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-sm font-semibold text-neutral-600" role="status">
      <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 animate-spin text-brand-500" />
      {label}
    </div>
  );
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center" role="alert">
      <p className="text-sm font-bold text-red-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex h-9 items-center rounded-lg border border-neutral-300 bg-white px-4 text-sm font-bold text-ink hover:bg-neutral-50"
        >
          Try again
        </button>
      )}
    </div>
  );
}