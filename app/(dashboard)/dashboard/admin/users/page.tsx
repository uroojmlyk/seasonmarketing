"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faEllipsisVertical,
  faUserTie,
  faUser,
  faBuilding,
  faShieldHalved,
  faBan,
  faArrowLeft,
  faSpinner,
  faCheckCircle,
  faTrashCan,
  faLock,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";

interface DBUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<DBUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Modals state
  const [selectedUser, setSelectedUser] = useState<DBUser | null>(null);
  const [modalType, setModalType] = useState<"suspend" | "block" | "delete" | null>(null);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (data.success) setUsers(data.data.users);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const formatRole = (role: string) => {
    if (role === "buyer_tenant") return "Buyer";
    if (role === "agency_admin") return "Agency";
    if (role === "super_admin") return "Admin";
    return role.charAt(0).toUpperCase() + role.slice(1);
  };

  const handleAction = async () => {
    if (!selectedUser || !modalType) return;
    setActionLoading(selectedUser._id);

    try {
      if (modalType === "delete") {
        await fetch(`/api/admin/users/${selectedUser._id}`, { method: "DELETE" });
        setUsers((prev) => prev.filter((u) => u._id !== selectedUser._id));
      } else {
        const newStatus = modalType === "suspend" ? "suspended" : "blocked";
        // Agar already suspended/blocked hai, toh reactivate
        const finalStatus = 
          (selectedUser.status === "suspended" && modalType === "suspend") || 
          (selectedUser.status === "blocked" && modalType === "block") 
          ? "active" : newStatus;

        await fetch(`/api/admin/users/${selectedUser._id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: finalStatus }),
        });
        
        setUsers((prev) =>
          prev.map((u) => (u._id === selectedUser._id ? { ...u, status: finalStatus } : u))
        );
      }
      setModalType(null);
      setSelectedUser(null);
    } catch (err) {
      alert("Action failed");
    } finally {
      setActionLoading(null);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      if (activeTab === "Agents" && user.role !== "agent") return false;
      if (activeTab === "Agencies" && user.role !== "agency_admin") return false;
      if (activeTab === "Owners" && user.role !== "owner") return false;
      if (activeTab === "Buyers" && user.role !== "buyer_tenant") return false;

      if (search) {
        const q = search.toLowerCase();
        if (!user.name.toLowerCase().includes(q) && !user.email.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [users, activeTab, search]);

  const getRoleIcon = (role: string) => {
    if (role === "agent") return faUserTie;
    if (role === "agency_admin") return faBuilding;
    if (role === "owner") return faShieldHalved;
    return faUser;
  };

  const tabs = ["All", "Agents", "Agencies", "Owners", "Buyers"];

  // Open Modal Handler
  const openModal = (user: DBUser, type: "suspend" | "block" | "delete") => {
    setSelectedUser(user);
    setModalType(type);
  };

  return (
    <div className="min-h-screen bg-neutral-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <Link href="/dashboard/admin" className="mb-3 sm:mb-4 inline-flex items-center gap-2 text-sm font-bold text-neutral-500 transition hover:text-ink">
            <FontAwesomeIcon icon={faArrowLeft} className="h-3.5 w-3.5" /> Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink">User Management</h1>
          <p className="mt-1 text-sm text-neutral-500">Manage all accounts, permissions, and access controls.</p>
        </div>

        {/* Stats strip (Responsive) */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {[
            { label: "Total Users", value: users.length, icon: faUser, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "Active", value: users.filter(u => u.status === "active").length, icon: faCheckCircle, color: "text-green-600", bg: "bg-green-50" },
            { label: "Suspended", value: users.filter(u => u.status === "suspended").length, icon: faLock, color: "text-amber-600", bg: "bg-amber-50" },
            { label: "Blocked", value: users.filter(u => u.status === "blocked").length, icon: faBan, color: "text-red-600", bg: "bg-red-50" },
          ].map((stat, i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3 sm:p-4 shadow-sm">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${stat.bg} ${stat.color}`}>
                <FontAwesomeIcon icon={stat.icon} className="h-4 w-4" />
              </span>
              <div>
                <p className="text-lg sm:text-xl font-black text-ink">{stat.value}</p>
                <p className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-neutral-500">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-1 overflow-x-auto pb-1 sm:pb-0 hide-scrollbar">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`whitespace-nowrap rounded-lg px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold transition ${
                  activeTab === tab ? "bg-ink text-white shadow-md" : "text-neutral-500 hover:bg-neutral-100 hover:text-ink"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-72">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2 pl-10 pr-4 text-sm outline-none focus:border-brand-500"
            />
          </div>
        </div>

        {/* Table (Responsive Card View on Mobile) */}
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
          {isLoading ? (
             <div className="flex h-64 items-center justify-center">
               <FontAwesomeIcon icon={faSpinner} className="h-8 w-8 animate-spin text-brand-500" />
             </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-12 text-center text-sm text-neutral-500">No users found.</div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-neutral-200 bg-neutral-50 text-xs font-bold uppercase tracking-wider text-neutral-500">
                    <tr>
                      <th className="px-5 py-4">User</th>
                      <th className="px-5 py-4">Role</th>
                      <th className="px-5 py-4">Joined</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {filteredUsers.map((user) => (
                      <tr key={user._id} className="transition hover:bg-neutral-50/50">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
                              <FontAwesomeIcon icon={getRoleIcon(user.role)} className="h-4 w-4" />
                            </div>
                            <div>
                              <p className="font-bold text-ink">{user.name}</p>
                              <p className="text-xs text-neutral-500">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="rounded border border-neutral-200 bg-white px-2 py-1 text-xs font-bold text-neutral-600">
                            {formatRole(user.role)}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-neutral-600 whitespace-nowrap">
                          {new Date(user.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={user.status} />
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            
                            {/* Suspend / Activate Button */}
                            <button
                              onClick={() => openModal(user, "suspend")}
                              className={`flex h-8 items-center justify-center rounded-md px-2.5 text-xs font-bold transition ${
                                user.status === "suspended" 
                                  ? "bg-green-50 text-green-700 hover:bg-green-100" 
                                  : "bg-neutral-100 text-neutral-600 hover:bg-amber-100 hover:text-amber-700"
                              }`}
                              title={user.status === "suspended" ? "Reactivate" : "Suspend (Temporary)"}
                            >
                              <FontAwesomeIcon icon={user.status === "suspended" ? faCheckCircle : faLock} className="mr-1.5 h-3 w-3" />
                              {user.status === "suspended" ? "Activate" : "Suspend"}
                            </button>

                            {/* Block Button */}
                            <button
                              onClick={() => openModal(user, "block")}
                              className={`flex h-8 items-center justify-center rounded-md px-2.5 text-xs font-bold transition ${
                                user.status === "blocked" 
                                  ? "bg-green-50 text-green-700 hover:bg-green-100" 
                                  : "bg-neutral-100 text-neutral-600 hover:bg-red-100 hover:text-red-700"
                              }`}
                              title={user.status === "blocked" ? "Unblock" : "Block (Permanent)"}
                            >
                              <FontAwesomeIcon icon={user.status === "blocked" ? faCheckCircle : faBan} className="mr-1.5 h-3 w-3" />
                              {user.status === "blocked" ? "Unblock" : "Block"}
                            </button>

                            {/* Delete Button */}
                            <button
                              onClick={() => openModal(user, "delete")}
                              className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                              title="Delete User"
                            >
                              <FontAwesomeIcon icon={faTrashCan} className="h-3.5 w-3.5" />
                            </button>

                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card View */}
              <div className="grid gap-4 p-4 sm:hidden">
                {filteredUsers.map((user) => (
                  <div key={user._id} className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
                          <FontAwesomeIcon icon={getRoleIcon(user.role)} className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-bold text-ink">{user.name}</p>
                          <p className="text-xs text-neutral-500">{user.email}</p>
                        </div>
                      </div>
                      <StatusBadge status={user.status} />
                    </div>
                    
                    <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-neutral-500">Role:</span>{" "}
                        <span className="font-bold text-ink">{formatRole(user.role)}</span>
                      </div>
                      <div>
                        <span className="text-neutral-500">Joined:</span>{" "}
                        <span className="font-bold text-ink">{new Date(user.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2 border-t border-neutral-100 pt-3">
                      <button
                        onClick={() => openModal(user, "suspend")}
                        className={`flex flex-1 items-center justify-center gap-1 rounded-md py-2 text-xs font-bold transition ${
                          user.status === "suspended" ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-600"
                        }`}
                      >
                         <FontAwesomeIcon icon={user.status === "suspended" ? faCheckCircle : faLock} className="h-3 w-3" />
                         {user.status === "suspended" ? "Activate" : "Suspend"}
                      </button>
                      <button
                        onClick={() => openModal(user, "block")}
                        className={`flex flex-1 items-center justify-center gap-1 rounded-md py-2 text-xs font-bold transition ${
                          user.status === "blocked" ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-600"
                        }`}
                      >
                         <FontAwesomeIcon icon={user.status === "blocked" ? faCheckCircle : faBan} className="h-3 w-3" />
                         {user.status === "blocked" ? "Unblock" : "Block"}
                      </button>
                      <button
                         onClick={() => openModal(user, "delete")}
                         className="flex w-10 items-center justify-center rounded-md bg-red-50 text-red-600"
                      >
                         <FontAwesomeIcon icon={faTrashCan} className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Confirmation Modals */}
      {modalType && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
               <h3 className="text-lg font-black text-ink">
                 {modalType === "delete" ? "Delete User?" : modalType === "block" ? "Block User?" : "Suspend User?"}
               </h3>
               <button onClick={() => setModalType(null)} className="text-neutral-400 hover:text-ink">
                 <FontAwesomeIcon icon={faXmark} />
               </button>
            </div>
            
            <div className="p-6">
              <p className="text-sm text-neutral-600 leading-relaxed">
                {modalType === "delete" && (
                  <>Are you sure you want to permanently delete <strong>{selectedUser.name}</strong>? This action cannot be undone and will remove all their data from the platform.</>
                )}
                {modalType === "suspend" && (
                  selectedUser.status === "suspended" 
                    ? <>Are you sure you want to reactivate <strong>{selectedUser.name}</strong>? They will be able to log in and access the platform again.</>
                    : <>Are you sure you want to temporarily suspend <strong>{selectedUser.name}</strong>? They will lose access until you reactivate them.</>
                )}
                {modalType === "block" && (
                  selectedUser.status === "blocked"
                    ? <>Are you sure you want to unblock <strong>{selectedUser.name}</strong>? They will be allowed to log in again.</>
                    : <>Are you sure you want to permanently block <strong>{selectedUser.name}</strong>? They will not be able to log in or create new accounts with this email.</>
                )}
              </p>
            </div>

            <div className="flex justify-end gap-2 bg-neutral-50 px-6 py-4">
              <button
                onClick={() => setModalType(null)}
                className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-bold text-ink transition hover:bg-neutral-100"
              >
                Cancel
              </button>
              <button
                onClick={handleAction}
                disabled={actionLoading === selectedUser._id}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold text-white transition disabled:opacity-50 ${
                  modalType === "suspend" && selectedUser.status !== "suspended" 
                    ? "bg-amber-500 hover:bg-amber-600" 
                    : modalType === "block" && selectedUser.status !== "blocked"
                    ? "bg-red-600 hover:bg-red-700"
                    : modalType === "delete"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {actionLoading === selectedUser._id ? (
                  <FontAwesomeIcon icon={faSpinner} className="h-3.5 w-3.5 animate-spin" />
                ) : null}
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// Utility Component for Status Badge
function StatusBadge({ status }: { status: string }) {
  if (status === "active") return <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-bold uppercase text-green-700">Active</span>;
  if (status === "pending_verification") return <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase text-blue-700">Pending</span>;
  if (status === "suspended") return <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-700">Suspended</span>;
  if (status === "blocked") return <span className="rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-bold uppercase text-red-700">Blocked</span>;
  return null;
}