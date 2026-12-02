"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUserPlus, faSpinner, faArrowLeft, faUserTie,
  faEnvelope, faPhone, faXmark, faTrashCan, faBan, faCheckCircle, faPen
} from "@fortawesome/free-solid-svg-icons";

export default function AgencyTeamPage() {
  const [team, setTeam] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [apiError, setApiError] = useState("");

  // Add Agent Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit Agent Modal
  const [editTarget, setEditTarget] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({ name: "", phone: "" });
  const [editError, setEditError] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const fetchTeam = async () => {
    try {
      const res = await fetch("/api/agency/team");
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("API route not found or returned HTML.");
      }
      const data = await res.json();
      if (data.success) setTeam(data.data.team);
      else setApiError(data.error || "Failed to load team.");
    } catch (err: any) {
      setApiError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTeam();
  }, []);

  // Add Agent
  const handleAddAgent = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/agency/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to add agent.");
      setTeam((prev) => [data.data.agent, ...prev]);
      setIsAddModalOpen(false);
      setForm({ name: "", email: "", phone: "", password: "" });
    } catch (err: any) {
      setFormError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Edit Agent
  const handleEditAgent = async (e: FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setEditError("");
    setIsEditing(true);
    try {
      const res = await fetch(`/api/agency/team/${editTarget._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to update.");
      
      setTeam((prev) => prev.map(m => m._id === editTarget._id ? { ...m, ...data.data.agent } : m));
      setEditTarget(null);
    } catch (err: any) {
      setEditError(err.message);
    } finally {
      setIsEditing(false);
    }
  };

  // Delete Agent
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to remove this agent from your agency?")) return;
    setActionLoading(id);
    try {
      const res = await fetch(`/api/agency/team/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) setTeam((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      alert("Delete failed");
    } finally {
      setActionLoading(null);
    }
  };

  // Toggle Status
  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "suspended" : "active";
    setActionLoading(id);
    try {
      const res = await fetch(`/api/agency/team/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setTeam((prev) => prev.map((m) => m._id === id ? { ...m, status: newStatus } : m));
      }
    } catch (err) {
      alert("Failed to update status");
    } finally {
      setActionLoading(null);
    }
  };

  const inputClass = "mt-1.5 w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15";

  return (
    <div className="min-h-screen bg-neutral-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Link href="/dashboard/agency" className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-ink mb-2">
              <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" /> Back to Agency Dashboard
            </Link>
            <h1 className="text-2xl font-extrabold text-ink">Team Management</h1>
            <p className="mt-1 text-sm text-neutral-500">Manage your agency staff and add new agents.</p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-500 px-5 text-sm font-bold text-white transition hover:bg-brand-600 shadow-lg shadow-brand-500/20"
          >
            <FontAwesomeIcon icon={faUserPlus} className="h-4 w-4" />
            Add New Agent
          </button>
        </div>

        {apiError && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            <strong>Error:</strong> {apiError}
          </div>
        )}

        {/* Team List */}
        <div className="rounded-xl border border-neutral-200 bg-white shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <FontAwesomeIcon icon={faSpinner} className="h-8 w-8 animate-spin text-brand-500" />
            </div>
          ) : team.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
                <FontAwesomeIcon icon={faUserTie} className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-ink">No agents yet</h3>
              <p className="mt-1 text-sm text-neutral-500">Add your first agent to start building your team.</p>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {team.map((member) => (
                <li key={member._id} className="flex flex-col sm:flex-row sm:items-center justify-between p-5 hover:bg-neutral-50 transition gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-lg font-bold text-brand-600">
                      {member.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-ink">{member.name}</h3>
                      <p className="text-xs font-semibold uppercase text-brand-600 tracking-wider mt-0.5">{member.role}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col sm:items-end gap-1 text-sm text-neutral-500">
                    <p className="flex items-center gap-1.5"><FontAwesomeIcon icon={faEnvelope} className="h-3 w-3" /> {member.email}</p>
                    {member.phone && <p className="flex items-center gap-1.5"><FontAwesomeIcon icon={faPhone} className="h-3 w-3" /> {member.phone}</p>}
                  </div>

                  {/* CRUD Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase mr-2 ${
                      member.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                    }`}>
                      {member.status}
                    </span>

                    {/* Edit Button */}
                    <button
                      onClick={() => {
                        setEditTarget(member);
                        setEditForm({ name: member.name, phone: member.phone || "" });
                      }}
                      title="Edit Agent"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-blue-600 transition hover:bg-blue-50"
                    >
                      <FontAwesomeIcon icon={faPen} className="h-3.5 w-3.5" />
                    </button>
                    
                    {/* Toggle Status Button */}
                    <button
                      onClick={() => handleToggleStatus(member._id, member.status)}
                      disabled={actionLoading === member._id}
                      title={member.status === "active" ? "Suspend Agent" : "Activate Agent"}
                      className={`flex h-8 w-8 items-center justify-center rounded-md transition ${
                        member.status === "active" ? "text-amber-600 hover:bg-amber-50" : "text-emerald-600 hover:bg-emerald-50"
                      } disabled:opacity-50`}
                    >
                      {actionLoading === member._id ? <FontAwesomeIcon icon={faSpinner} className="h-3.5 w-3.5 animate-spin" /> : member.status === "active" ? <FontAwesomeIcon icon={faBan} className="h-3.5 w-3.5" /> : <FontAwesomeIcon icon={faCheckCircle} className="h-3.5 w-3.5" />}
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDelete(member._id)}
                      disabled={actionLoading === member._id}
                      title="Remove Agent"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <FontAwesomeIcon icon={faTrashCan} className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>

      {/* Add Agent Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
              <h3 className="text-lg font-black text-ink">Add New Agent</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-neutral-400 hover:text-ink">
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>
            
            <form onSubmit={handleAddAgent} className="p-6">
              {formError && <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{formError}</div>}
              
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-ink">Full Name</label>
                  <input type="text" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className={inputClass} placeholder="e.g. Ali Khan" />
                </div>
                <div>
                  <label className="text-xs font-bold text-ink">Email Address</label>
                  <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} className={inputClass} placeholder="agent@agency.pk" />
                </div>
                <div>
                  <label className="text-xs font-bold text-ink">Phone (optional)</label>
                  <input type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className={inputClass} placeholder="+92 300 1234567" />
                </div>
                <div>
                  <label className="text-xs font-bold text-ink">Temporary Password</label>
                  <input type="text" required value={form.password} onChange={e => setForm({...form, password: e.target.value})} className={inputClass} placeholder="Min 8 chars" />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 border-t border-neutral-100 pt-4">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-bold text-ink">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="flex items-center gap-2 rounded-lg bg-brand-500 px-5 py-2 text-sm font-bold text-white disabled:opacity-50">
                  {isSubmitting ? <FontAwesomeIcon icon={faSpinner} className="h-3 w-3 animate-spin" /> : null}
                  Create Agent
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Agent Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
              <h3 className="text-lg font-black text-ink">Edit Agent</h3>
              <button onClick={() => setEditTarget(null)} className="text-neutral-400 hover:text-ink">
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>
            
            <form onSubmit={handleEditAgent} className="p-6">
              {editError && <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{editError}</div>}
              
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-ink">Full Name</label>
                  <input type="text" required value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} className={inputClass} />
                </div>
                <div>
                  <label className="text-xs font-bold text-ink">Email (Cannot be changed)</label>
                  <input type="email" disabled value={editTarget.email} className={`${inputClass} bg-neutral-100 text-neutral-500`} />
                </div>
                <div>
                  <label className="text-xs font-bold text-ink">Phone</label>
                  <input type="tel" value={editForm.phone} onChange={e => setEditForm({...editForm, phone: e.target.value})} className={inputClass} placeholder="+92 300 1234567" />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2 border-t border-neutral-100 pt-4">
                <button type="button" onClick={() => setEditTarget(null)} className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-bold text-ink">Cancel</button>
                <button type="submit" disabled={isEditing} className="flex items-center gap-2 rounded-lg bg-brand-500 px-5 py-2 text-sm font-bold text-white disabled:opacity-50">
                  {isEditing ? <FontAwesomeIcon icon={faSpinner} className="h-3 w-3 animate-spin" /> : null}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}