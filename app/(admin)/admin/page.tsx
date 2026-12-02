"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Users,
  FolderKanban,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import { StatusBadge } from "@/features/admin/components/StatusBadge";

interface StatsResponse {
  stats: {
    properties: { total: number; pending: number; approved: number; rejected: number };
    projects: { total: number; pending: number; approved: number };
    users: { total: number; pendingVerification: number; verified: number };
    enquiries: { total: number; pending: number };
  };
  recentProperties: Array<{
    _id: string;
    title: string;
    city: string;
    status: string;
    listingSource?: string;
    createdAt: string;
  }>;
  recentProjects: Array<{
    _id: string;
    name: string;
    city: string;
    moderationStatus: string;
    createdAt: string;
  }>;
  recentUsers: Array<{
    _id: string;
    name: string;
    email: string;
    role: string;
    status: string;
    verificationStatus: string;
    createdAt: string;
  }>;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setData(json.data);
        else setError(json.error ?? "Failed to load");
      })
      .catch(() => setError("Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-gray-500">Loading dashboard...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error ?? "Failed to load dashboard"}
      </div>
    );
  }

  const s = data.stats;

  const cards = [
    {
      title: "Properties",
      icon: Building2,
      total: s.properties.total,
      pending: s.properties.pending,
      approved: s.properties.approved,
      href: "/admin/listings",
      ctaLabel: "Manage listings",
    },
    {
      title: "Projects",
      icon: FolderKanban,
      total: s.projects.total,
      pending: s.projects.pending,
      approved: s.projects.approved,
      href: "/admin/projects",
      ctaLabel: "Review projects",
    },
    {
      title: "Users",
      icon: Users,
      total: s.users.total,
      pending: s.users.pendingVerification,
      approved: s.users.verified,
      href: "/admin/verifications",
      ctaLabel: "Review verifications",
      pendingLabel: "Pending verification",
      approvedLabel: "Verified",
    },
    {
      title: "Enquiries",
      icon: MessageSquare,
      total: s.enquiries.total,
      pending: s.enquiries.pending,
      approved: 0,
      href: "#",
      ctaLabel: "View enquiries",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Overview of platform activity and moderation queues.
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-lg bg-gray-100 p-2">
                  <Icon className="h-5 w-5 text-gray-700" />
                </div>
                {card.pending > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
                    <Clock className="h-3 w-3" />
                    {card.pending}
                  </span>
                )}
              </div>
              <p className="mt-3 text-2xl font-semibold text-gray-900">
                {card.total}
              </p>
              <p className="text-sm text-gray-500">{card.title}</p>
              <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                <span>
                  {card.pendingLabel ?? "Pending"}: {card.pending}
                </span>
                <span>
                  {card.approvedLabel ?? "Approved"}: {card.approved}
                </span>
              </div>
              <Link
                href={card.href}
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-gray-900 hover:underline"
              >
                {card.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          );
        })}
      </div>

      {/* Pending alerts */}
      {(s.properties.pending > 0 ||
        s.projects.pending > 0 ||
        s.users.pendingVerification > 0) && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 flex-shrink-0 text-amber-600" />
            <div className="text-sm">
              <p className="font-medium text-amber-900">
                You have items waiting for review
              </p>
              <p className="mt-1 text-amber-800">
                {s.properties.pending > 0 && (
                  <span>
                    {s.properties.pending} pending{" "}
                    {s.properties.pending === 1 ? "listing" : "listings"}
                    {", "}
                  </span>
                )}
                {s.projects.pending > 0 && (
                  <span>
                    {s.projects.pending} pending{" "}
                    {s.projects.pending === 1 ? "project" : "projects"}
                    {", "}
                  </span>
                )}
                {s.users.pendingVerification > 0 && (
                  <span>
                    {s.users.pendingVerification} pending{" "}
                    {s.users.pendingVerification === 1
                      ? "verification"
                      : "verifications"}
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Recent activity — 3 columns */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent properties */}
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-gray-900">
              Recent Properties
            </h2>
            <Link
              href="/admin/listings"
              className="text-xs font-medium text-gray-500 hover:text-gray-900"
            >
              View all
            </Link>
          </div>
          <ul className="divide-y divide-gray-100">
            {data.recentProperties.length === 0 && (
              <li className="p-4 text-sm text-gray-500">No properties yet.</li>
            )}
            {data.recentProperties.map((p) => (
              <li key={p._id}>
                <Link
                  href={`/admin/listings/${p._id}`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {p.title}
                    </p>
                    <p className="text-xs text-gray-500">{p.city}</p>
                  </div>
                  <StatusBadge status={p.status} />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Recent projects */}
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-gray-900">
              Recent Projects
            </h2>
            <Link
              href="/admin/projects"
              className="text-xs font-medium text-gray-500 hover:text-gray-900"
            >
              View all
            </Link>
          </div>
          <ul className="divide-y divide-gray-100">
            {data.recentProjects.length === 0 && (
              <li className="p-4 text-sm text-gray-500">No projects yet.</li>
            )}
            {data.recentProjects.map((p) => (
              <li key={p._id}>
                <Link
                  href={`/admin/projects`}
                  className="flex items-center justify-between px-4 py-3 hover:bg-gray-50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {p.name}
                    </p>
                    <p className="text-xs text-gray-500">{p.city}</p>
                  </div>
                  <StatusBadge status={p.moderationStatus} />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Recent users */}
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-gray-900">Recent Users</h2>
            <Link
              href="/admin/verifications"
              className="text-xs font-medium text-gray-500 hover:text-gray-900"
            >
              View all
            </Link>
          </div>
          <ul className="divide-y divide-gray-100">
            {data.recentUsers.length === 0 && (
              <li className="p-4 text-sm text-gray-500">No users yet.</li>
            )}
            {data.recentUsers.map((u) => (
              <li key={u._id} className="px-4 py-3">
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {u.name}
                    </p>
                    <p className="truncate text-xs text-gray-500">{u.email}</p>
                  </div>
                  <StatusBadge status={u.verificationStatus} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/admin/listings"
          className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 hover:border-gray-300 hover:shadow-sm"
        >
          <div className="rounded-lg bg-amber-50 p-2">
            <Clock className="h-5 w-5 text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">
              Review listings
            </p>
            <p className="text-xs text-gray-500">
              {s.properties.pending} pending
            </p>
          </div>
        </Link>

        <Link
          href="/admin/verifications"
          className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 hover:border-gray-300 hover:shadow-sm"
        >
          <div className="rounded-lg bg-blue-50 p-2">
            <CheckCircle2 className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">
              Verify users
            </p>
            <p className="text-xs text-gray-500">
              {s.users.pendingVerification} pending
            </p>
          </div>
        </Link>

        <Link
          href="/admin/projects"
          className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 hover:border-gray-300 hover:shadow-sm"
        >
          <div className="rounded-lg bg-violet-50 p-2">
            <FolderKanban className="h-5 w-5 text-violet-600" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">
              Review projects
            </p>
            <p className="text-xs text-gray-500">
              {s.projects.pending} pending
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}