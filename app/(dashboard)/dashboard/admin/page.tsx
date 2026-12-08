// "use client";

// import { useEffect, useState } from "react";
// import Link from "next/link";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// import {
//   faBuilding, faUsers, faClock, faCheckCircle, faCircleXmark,
//   faArrowRight, faSpinner, faUserTie, faHouse, faCity, faLocationDot, faTag
// } from "@fortawesome/free-solid-svg-icons";

// export default function AdminDashboardPage() {
//   const [stats, setStats] = useState<any>(null);
//   const [recentProperties, setRecentProperties] = useState<any[]>([]);
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     async function fetchDashboardData() {
//       try {
//         const res = await fetch("/api/admin/stats");
//         const data = await res.json();
//         if (data.success) {
//           setStats(data.data.stats);
//           setRecentProperties(data.data.recentProperties);
//         }
//       } catch (err) {
//         console.error(err);
//       } finally {
//         setIsLoading(false);
//       }
//     }
//     fetchDashboardData();
//   }, []);

//   if (isLoading) return <div className="flex h-screen items-center justify-center bg-neutral-50"><FontAwesomeIcon icon={faSpinner} className="h-8 w-8 animate-spin text-brand-500" /></div>;

//   return (
//     <div className="min-h-screen bg-neutral-50 p-4 sm:p-6 lg:p-8">
//       <div className="mx-auto max-w-7xl">
        
//         {/* Header */}
//         <div className="mb-8">
//           <h1 className="text-3xl font-black tracking-tight text-ink">Dashboard</h1>
//           <p className="mt-1 text-sm text-neutral-500">Live metrics and quick management across the platform.</p>
//         </div>

//         {/* 1. Main Clickable Stats Grid */}
//         <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 mb-8">
//           <StatCard title="Total Properties" value={stats?.totalProperties || 0} icon={faBuilding} color="text-blue-600" bg="bg-blue-50" href="/dashboard/admin/properties?status=all" />
//           <StatCard title="Pending" value={stats?.pendingProperties || 0} icon={faClock} color="text-amber-600" bg="bg-amber-50" href="/dashboard/admin/properties?status=pending" isUrgent={stats?.pendingProperties > 0} />
//           <StatCard title="Approved" value={stats?.approvedProperties || 0} icon={faCheckCircle} color="text-emerald-600" bg="bg-emerald-50" href="/dashboard/admin/properties?status=approved" />
//           <StatCard title="Total Users" value={stats?.totalUsers || 0} icon={faUsers} color="text-purple-600" bg="bg-purple-50" href="/dashboard/admin/users" />
//           <StatCard title="Active Reports" value={stats?.activeReports || 0} icon={faCircleXmark} color="text-red-600" bg="bg-red-50" href="/dashboard/admin/reports" />
//         </div>

//         {/* 2. Roles Sections (Agents, Owners, Agencies, Developers) */}
//         <h2 className="mb-4 text-xl font-black text-ink">Manage by Role</h2>
//         <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-10">
//           <RoleCard title="Agent Listings" role="agent" icon={faUserTie} />
//           <RoleCard title="Owner Listings" role="owner" icon={faHouse} />
//           <RoleCard title="Agency Listings" role="agency_admin" icon={faBuilding} />
//           <RoleCard title="Developer Projects" role="developer" icon={faCity} />
//         </div>

//         {/* 3. Recent Listings (Professional Cards) */}
//         <div className="flex items-center justify-between mb-4">
//           <h2 className="text-xl font-black text-ink">Recent Listings</h2>
//           <Link href="/dashboard/admin/properties?status=all" className="text-sm font-bold text-brand-600 hover:text-brand-700">
//             View All Properties
//           </Link>
//         </div>
        
//         <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
//           {recentProperties.map((prop) => (
//             <div key={prop._id} className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition hover:shadow-md">
//               <div className="relative aspect-[4/3] bg-neutral-200 overflow-hidden">
//                 <img 
//                   src={prop.images?.[0] || "/images/house-1.jpg"} 
//                   alt={prop.title} 
//                   className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" 
//                 />
//                 <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
//                 <span className={`absolute left-3 top-3 rounded-sm px-2 py-1 text-[10px] font-black uppercase tracking-wide text-white ${
//                   prop.status === 'approved' ? 'bg-emerald-500' : prop.status === 'pending' ? 'bg-amber-500' : 'bg-red-500'
//                 }`}>
//                   {prop.status}
//                 </span>
//                 <div className="absolute bottom-3 left-3 right-3 text-white">
//                    <p className="text-lg font-black text-white">{prop.price ? `PKR ${(prop.price / 10000000).toFixed(2)} Cr` : "—"}</p>
//                 </div>
//               </div>
              
//               <div className="flex flex-1 flex-col p-4">
//                 <h3 className="line-clamp-1 text-base font-bold text-ink group-hover:text-brand-600">{prop.title}</h3>
//                 <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-neutral-500">
//                   <FontAwesomeIcon icon={faLocationDot} className="h-3 w-3 text-neutral-400" />
//                   {prop.location || prop.city || "Location"}
//                 </p>
                
//                 <div className="mt-3 flex items-center justify-between border-t border-neutral-100 pt-3">
//                   <span className="text-[11px] font-bold uppercase text-neutral-500">
//                     By {prop.ownerId?.name || "Unknown"}
//                   </span>
//                   <span className="text-[10px] font-black uppercase text-brand-600">
//                     {prop.ownerId?.role === 'super_admin' ? "Admin" : prop.ownerId?.role?.replace('_', ' ')}
//                   </span>
//                 </div>
//               </div>
//             </div>
//           ))}
//           {recentProperties.length === 0 && (
//              <div className="col-span-full py-12 text-center text-neutral-500">No recent listings found.</div>
//           )}
//         </div>

//       </div>
//     </div>
//   );
// }

// // Stat Card Component (Clickable)
// function StatCard({ title, value, icon, color, bg, href, isUrgent }: any) {
//   return (
//     <Link href={href} className={`group block rounded-xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${isUrgent ? 'border-amber-300' : 'border-neutral-200'}`}>
//       <div className="flex items-center justify-between">
//         <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${bg} ${color}`}>
//           <FontAwesomeIcon icon={icon} className="h-5 w-5" />
//         </span>
//         {isUrgent && <span className="flex h-2 w-2 rounded-full bg-amber-500 animate-pulse" />}
//       </div>
//       <p className="mt-4 text-3xl font-black text-ink">{value}</p>
//       <p className="mt-1 text-xs font-bold uppercase tracking-wider text-neutral-500 group-hover:text-brand-600 transition">{title}</p>
//     </Link>
//   );
// }

// // Role Card Component (Clickable)
// function RoleCard({ title, role, icon }: any) {
//   return (
//     <Link href={role === "developer" ? "/admin/projects" : `/dashboard/admin/properties?role=${role}`} className="group flex flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white p-6 text-center shadow-sm transition hover:border-brand-500 hover:bg-brand-50">
//       <span className="flex h-14 w-14 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 transition group-hover:bg-brand-500 group-hover:text-white">
//         <FontAwesomeIcon icon={icon} className="h-6 w-6" />
//       </span>
//       <h3 className="mt-4 font-black text-ink">{title}</h3>
//       <p className="mt-1 text-xs text-neutral-500">View all listings</p>
//     </Link>
//   );
// }


// FILE PATH: app/(dashboard)/dashboard/admin/page.tsx   (REPLACE)
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { faBuilding, faFileLines, faHouse, faUsers } from "@fortawesome/free-solid-svg-icons";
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

/* eslint-disable @typescript-eslint/no-explicit-any */

const fmtDate = (d?: string) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "");

function Row({ title, meta, status }: { title: string; meta: string; status: string }) {
  return (
    <li className="flex items-center justify-between gap-3 px-5 py-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-ink">{title}</p>
        <p className="truncate text-xs font-medium text-neutral-500">{meta}</p>
      </div>
      <StatusPill status={status} />
    </li>
  );
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) throw new Error(json?.error ?? "Could not load dashboard data.");
      setData(json.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <LoadingBlock label="Loading overview" />;
  if (error || !data) return <ErrorBlock message={error || "No data."} onRetry={load} />;

  const s = data.stats;
  const listings: any[] = data.recentProperties ?? [];
  const projects: any[] = data.recentProjects ?? [];
  const users: any[] = data.recentUsers ?? [];

  return (
    <DashPage>
      <PageHeader
        title="Admin overview"
        description="Pending reviews and the latest activity across the platform."
        actions={
          <>
            <SecondaryLink href="/dashboard/admin/projects">Review projects</SecondaryLink>
            <PrimaryLink href="/dashboard/admin/listings">Review listings</PrimaryLink>
          </>
        }
      />

      <StatGrid>
        <StatCard label="Pending listings" value={s.properties?.pending ?? 0} icon={faHouse} href="/dashboard/admin/listings" hint={`${s.properties?.total ?? 0} total`} />
        <StatCard label="Pending projects" value={s.projects?.pending ?? 0} icon={faBuilding} href="/dashboard/admin/projects" hint={`${s.projects?.total ?? 0} total`} />
        <StatCard label="Verification queue" value={s.users?.pendingVerification ?? 0} icon={faFileLines} href="/dashboard/admin/verification" />
        <StatCard label="Users" value={s.users?.total ?? 0} icon={faUsers} href="/dashboard/admin/users" hint={`${s.users?.verified ?? 0} verified`} />
      </StatGrid>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Recent listings"
          flush
          action={<Link href="/dashboard/admin/listings" className="text-sm font-bold text-brand-700 hover:underline">View all</Link>}
        >
          {listings.length === 0 ? (
            <EmptyState title="No listings yet" />
          ) : (
            <ul className="divide-y divide-neutral-100">
              {listings.map((p) => (
                <Row key={p._id} title={p.title} meta={`${p.city ?? ""} · ${fmtDate(p.createdAt)}`} status={p.status} />
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Recent developer projects"
          flush
          action={<Link href="/dashboard/admin/projects" className="text-sm font-bold text-brand-700 hover:underline">View all</Link>}
        >
          {projects.length === 0 ? (
            <EmptyState title="No projects yet" />
          ) : (
            <ul className="divide-y divide-neutral-100">
              {projects.map((p) => (
                <Row
                  key={p._id}
                  title={p.name}
                  meta={`${p.developerId?.name ?? "Developer"} · ${p.city ?? ""} · ${fmtDate(p.createdAt)}`}
                  status={p.moderationStatus ?? "pending"}
                />
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel
        title="New users"
        flush
        action={<Link href="/dashboard/admin/users" className="text-sm font-bold text-brand-700 hover:underline">Manage users</Link>}
      >
        {users.length === 0 ? (
          <EmptyState title="No users yet" />
        ) : (
          <ul className="divide-y divide-neutral-100">
            {users.map((u) => (
              <Row key={u._id} title={u.name} meta={`${u.email} · ${String(u.role).replace(/_/g, " ")}`} status={u.status ?? "active"} />
            ))}
          </ul>
        )}
      </Panel>
    </DashPage>
  );
}