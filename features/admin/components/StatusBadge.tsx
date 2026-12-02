import { cn } from "@/lib/utils";

type StatusVariant =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "rented"
  | "paused"
  | "expired"
  | "verified"
  | "unverified"
  | "active"
  | "suspended"
  | "blocked"
  | "default";

const VARIANTS: Record<StatusVariant, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  rejected: "bg-red-50 text-red-700 ring-red-600/20",
  sold: "bg-blue-50 text-blue-700 ring-blue-600/20",
  rented: "bg-violet-50 text-violet-700 ring-violet-600/20",
  paused: "bg-gray-50 text-gray-700 ring-gray-600/20",
  expired: "bg-orange-50 text-orange-700 ring-orange-600/20",
  verified: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  unverified: "bg-gray-50 text-gray-600 ring-gray-500/20",
  active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  suspended: "bg-amber-50 text-amber-700 ring-amber-600/20",
  blocked: "bg-red-50 text-red-700 ring-red-600/20",
  default: "bg-gray-50 text-gray-700 ring-gray-600/20",
};

const LABELS: Record<StatusVariant, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  sold: "Sold",
  rented: "Rented",
  paused: "Paused",
  expired: "Expired",
  verified: "Verified",
  unverified: "Unverified",
  active: "Active",
  suspended: "Suspended",
  blocked: "Blocked",
  default: "—",
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variant = (status in VARIANTS ? status : "default") as StatusVariant;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        VARIANTS[variant],
        className
      )}
    >
      {LABELS[variant]}
    </span>
  );
}