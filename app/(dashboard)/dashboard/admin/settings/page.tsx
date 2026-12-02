"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGear, faShieldHalved, faBell, faCodeBranch, faSave, faTriangleExclamation,
  faArrowLeft, faCircleCheck, faCircleInfo, faLock, faKey, faClock, faUser, faEye, faEyeSlash, faSpinner
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "@/features/auth/hooks/useAuth";

type TabId = "profile" | "general" | "security" | "notifications" | "features";

interface Tab {
  id: TabId;
  label: string;
  desc: string;
  icon: any;
}

const TABS: Tab[] = [
  { id: "profile", label: "My Profile", desc: "Admin name & password", icon: faUser },
  { id: "general", label: "General", desc: "Platform name, contact info", icon: faGear },
  { id: "security", label: "Security", desc: "MFA, sessions, password policy", icon: faShieldHalved },
  { id: "notifications", label: "Notifications", desc: "Admin alert preferences", icon: faBell },
  { id: "features", label: "Feature Flags", desc: "Enable or disable features", icon: faCodeBranch },
];

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition ${checked ? "bg-brand-500" : "bg-neutral-300"}`}>
      <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-1 ring-black/5 transition ${checked ? "translate-x-5" : "translate-x-0.5"}`} />
    </button>
  );
}

function SavedBanner({ show }: { show: boolean }) {
  return (
    <div className={`flex items-center gap-2 overflow-hidden rounded-lg border border-emerald-200 bg-emerald-50 transition-all duration-300 ${show ? "mb-4 max-h-20 px-4 py-3 opacity-100" : "mb-0 max-h-0 border-0 py-0 opacity-0"}`}>
      <FontAwesomeIcon icon={faCircleCheck} className="h-4 w-4 shrink-0 text-emerald-600" />
      <p className="text-sm font-semibold text-emerald-800">Settings saved successfully.</p>
    </div>
  );
}

function SectionHeader({ number, title, subtitle }: { number: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-5">
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-xs font-black text-neutral-400">{number}</span>
        <h3 className="text-lg font-black tracking-tight text-ink">{title}</h3>
      </div>
      {subtitle && <p className="mt-1 text-sm text-neutral-600">{subtitle}</p>}
    </div>
  );
}

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [savedAt, setSavedAt] = useState<Record<TabId, boolean>>({
    profile: false, general: false, security: false, notifications: false, features: false,
  });

  // --- PROFILE STATE ---
  const [profile, setProfile] = useState({ name: "", email: "", currentPassword: "", newPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");

  // Load initial user data
  useEffect(() => {
    if (user) setProfile((p) => ({ ...p, name: user.name, email: user.email }));
  }, [user]);

  // --- OTHER SETTINGS STATES ---
  const [general, setGeneral] = useState({
    platformName: "Season Marketing", supportEmail: "support@seasonmarketing.pk",
    contactPhone: "+92 300 1234567", officeAddress: "Blue Area, Islamabad",
    manualReview: true, flagDuplicates: true,
  });

  const [security, setSecurity] = useState({ mfaRequired: true, sessionTimeout: "30 minutes" });

  const [notifications, setNotifications] = useState([
    { id: "new-listing", title: "New listing submitted", desc: "Get an alert when a new property is posted.", checked: true },
    { id: "fraud", title: "Fraud report flagged", desc: "High priority alert when a user reports a scam.", checked: true },
    { id: "new-user", title: "New user registration", desc: "Alert when a new agent or agency signs up.", checked: false },
    { id: "payment", title: "Subscription payment", desc: "Alert when a user pays for a plan.", checked: false },
  ]);

  const [features, setFeatures] = useState([
    { id: "map", title: "Map Search", desc: "Allow users to search properties on the map.", active: true },
    { id: "compare", title: "Compare Properties", desc: "Let users compare up to 4 listings side-by-side.", active: false },
    { id: "saved", title: "Saved Searches", desc: "Allow users to save their search filters.", active: true },
    { id: "agency", title: "Agency Profiles", desc: "Showcase verified agencies with their inventory.", active: true },
  ]);

  const markSaved = (tab: TabId) => {
    setSavedAt((prev) => ({ ...prev, [tab]: true }));
    setTimeout(() => setSavedAt((prev) => ({ ...prev, [tab]: false })), 2500);
  };

  // --- PROFILE SUBMIT HANDLER ---
  const handleProfileSave = async () => {
    setProfileError("");
    setIsProfileLoading(true);

    try {
      const res = await fetch("/api/auth/update-profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name,
          email: profile.email,
          currentPassword: profile.currentPassword || undefined,
          newPassword: profile.newPassword || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to update profile.");

      markSaved("profile");
      // Clear password fields after success
      setProfile((p) => ({ ...p, currentPassword: "", newPassword: "" }));
      
      // Refresh page to update sidebar with new name
      window.location.reload(); 
    } catch (err: any) {
      setProfileError(err.message);
    } finally {
      setIsProfileLoading(false);
    }
  };

  const inputClass = "mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-sm font-medium text-ink outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15";

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-600">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" /> Admin · System Settings
              </div>
              <h1 className="mt-3 text-3xl font-black tracking-tight text-ink sm:text-4xl">Settings</h1>
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-neutral-600">
                Configure platform behavior, security policies, and your admin account.
              </p>
            </div>
            <Link href="/dashboard/admin" className="inline-flex h-11 items-center gap-2 rounded-lg border border-neutral-300 bg-white px-5 text-sm font-bold text-ink transition hover:bg-neutral-50">
              <FontAwesomeIcon icon={faArrowLeft} className="h-4 w-4" /> Back
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row">
          
          {/* SIDEBAR NAV */}
          <aside className="w-full shrink-0 lg:w-64">
            <div className="lg:sticky lg:top-24">
              <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
                <div className="border-b border-neutral-100 px-4 py-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-neutral-500">Sections</p>
                </div>
                <nav className="p-2" aria-label="Settings sections">
                  {TABS.map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} aria-current={active ? "page" : undefined}
                        className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition ${active ? "bg-brand-50" : "hover:bg-neutral-50"}`}>
                        <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition ${active ? "bg-brand-500 text-white" : "bg-neutral-100 text-neutral-600"}`}>
                          <FontAwesomeIcon icon={tab.icon} className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p className={`text-sm font-bold ${active ? "text-brand-700" : "text-ink"}`}>{tab.label}</p>
                          <p className="mt-0.5 text-[11px] leading-snug text-neutral-500">{tab.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </nav>
              </div>
              <div className="mt-3 rounded-xl border border-neutral-200 bg-white p-4">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-neutral-600">
                    <FontAwesomeIcon icon={faCircleInfo} className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-ink">Audit logging</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-neutral-600">All settings changes are logged with admin identity, timestamp, and previous value.</p>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* CONTENT */}
          <div className="min-w-0 flex-1">
            <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
              
              {/* ==================== PROFILE TAB ==================== */}
              {activeTab === "profile" && (
                <div className="p-6 sm:p-8">
                  <SavedBanner show={savedAt.profile} />
                  
                  <div>
                    <h2 className="text-lg font-black tracking-tight text-ink">My Profile</h2>
                    <p className="mt-1 text-sm text-neutral-600">Update your name, email, and password.</p>
                  </div>

                  {profileError && <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{profileError}</div>}

                  <div className="mt-6">
                    <SectionHeader number="01" title="Account Details" />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="text-xs font-black uppercase tracking-wider text-neutral-600">Full Name</label>
                        <input type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className={inputClass} />
                      </div>
                      <div>
                        <label className="text-xs font-black uppercase tracking-wider text-neutral-600">Email Address</label>
                        <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} className={inputClass} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 border-t border-neutral-100 pt-6">
                    <SectionHeader number="02" title="Change Password" subtitle="Leave blank if you don't want to change it." />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="text-xs font-black uppercase tracking-wider text-neutral-600">New Password</label>
                        <div className="relative">
                          <input type={showPassword ? "text" : "password"} value={profile.newPassword} onChange={(e) => setProfile({ ...profile, newPassword: e.target.value })} placeholder="Min 8 characters" className={inputClass} />
                          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 text-neutral-400 hover:text-ink">
                            <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-black uppercase tracking-wider text-neutral-600">Current Password *</label>
                        <input type="password" value={profile.currentPassword} onChange={(e) => setProfile({ ...profile, currentPassword: e.target.value })} placeholder="Required to change password" className={inputClass} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex justify-end border-t border-neutral-100 pt-6">
                    <button type="button" onClick={handleProfileSave} disabled={isProfileLoading}
                      className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-bold text-white transition hover:bg-brand-600 disabled:opacity-70">
                      {isProfileLoading ? <FontAwesomeIcon icon={faSpinner} className="h-4 w-4 animate-spin" /> : <FontAwesomeIcon icon={faSave} className="h-4 w-4" />}
                      Save Profile
                    </button>
                  </div>
                </div>
              )}

              {/* ==================== GENERAL TAB ==================== */}
              {activeTab === "general" && (
                <div className="p-6 sm:p-8">
                  <SavedBanner show={savedAt.general} />
                  <div>
                    <h2 className="text-lg font-black tracking-tight text-ink">General Settings</h2>
                    <p className="mt-1 text-sm text-neutral-600">Basic information and public contact details.</p>
                  </div>
                  <div className="mt-6">
                    <SectionHeader number="01" title="Platform identity" subtitle="Shown across the website, emails, and legal pages." />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="text-xs font-black uppercase tracking-wider text-neutral-600">Platform name</label>
                        <input type="text" value={general.platformName} onChange={(e) => setGeneral({ ...general, platformName: e.target.value })} className={inputClass} />
                      </div>
                      <div>
                        <label className="text-xs font-black uppercase tracking-wider text-neutral-600">Support email</label>
                        <input type="email" value={general.supportEmail} onChange={(e) => setGeneral({ ...general, supportEmail: e.target.value })} className={inputClass} />
                      </div>
                    </div>
                  </div>
                  <div className="mt-8">
                    <SectionHeader number="02" title="Listing moderation" subtitle="Default policy for all new listings." />
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white p-4">
                        <div>
                          <p className="text-sm font-bold text-ink">Require manual review</p>
                          <p className="mt-0.5 text-xs text-neutral-600">All new listings wait for admin approval before going live.</p>
                        </div>
                        <Toggle checked={general.manualReview} onChange={(v) => setGeneral({ ...general, manualReview: v })} label="Require manual review" />
                      </div>
                    </div>
                  </div>
                  <div className="mt-8 flex justify-end border-t border-neutral-100 pt-6">
                    <button type="button" onClick={() => markSaved("general")} className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-bold text-white transition hover:bg-brand-600">
                      <FontAwesomeIcon icon={faSave} className="h-4 w-4" /> Save Changes
                    </button>
                  </div>
                </div>
              )}

              {/* ==================== SECURITY TAB ==================== */}
              {activeTab === "security" && (
                <div className="p-6 sm:p-8">
                  <SavedBanner show={savedAt.security} />
                  <div>
                    <h2 className="text-lg font-black tracking-tight text-ink">Security & Access</h2>
                    <p className="mt-1 text-sm text-neutral-600">Control login policies and admin account protection.</p>
                  </div>
                  <div className="mt-6">
                    <SectionHeader number="01" title="Authentication" />
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white p-4">
                        <div className="flex items-start gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-neutral-600"><FontAwesomeIcon icon={faLock} className="h-3.5 w-3.5" /></span>
                          <div>
                            <p className="text-sm font-bold text-ink">Require MFA for admins</p>
                            <p className="mt-0.5 text-xs text-neutral-600">All staff accounts must use a second factor.</p>
                          </div>
                        </div>
                        <Toggle checked={security.mfaRequired} onChange={(v) => setSecurity({ ...security, mfaRequired: v })} label="Require MFA" />
                      </div>
                      <div className="flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white p-4">
                        <div className="flex items-start gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-neutral-600"><FontAwesomeIcon icon={faClock} className="h-3.5 w-3.5" /></span>
                          <div>
                            <p className="text-sm font-bold text-ink">Session timeout</p>
                            <p className="mt-0.5 text-xs text-neutral-600">Auto-logout inactive admins.</p>
                          </div>
                        </div>
                        <select value={security.sessionTimeout} onChange={(e) => setSecurity({ ...security, sessionTimeout: e.target.value })} className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-semibold text-ink outline-none focus:border-brand-500">
                          <option value="15 minutes">15 minutes</option>
                          <option value="30 minutes">30 minutes</option>
                          <option value="1 hour">1 hour</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="mt-8 flex justify-end border-t border-neutral-100 pt-6">
                    <button type="button" onClick={() => markSaved("security")} className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-bold text-white transition hover:bg-brand-600">
                      <FontAwesomeIcon icon={faSave} className="h-4 w-4" /> Save Changes
                    </button>
                  </div>
                </div>
              )}

              {/* ==================== NOTIFICATIONS TAB ==================== */}
              {activeTab === "notifications" && (
                <div className="p-6 sm:p-8">
                  <SavedBanner show={savedAt.notifications} />
                  <div>
                    <h2 className="text-lg font-black tracking-tight text-ink">Notification Preferences</h2>
                    <p className="mt-1 text-sm text-neutral-600">Choose which alerts admins receive.</p>
                  </div>
                  <div className="mt-6">
                    <ul className="divide-y divide-neutral-100">
                      {notifications.map((n) => (
                        <li key={n.id} className="flex items-center justify-between gap-3 py-4">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-ink">{n.title}</p>
                            <p className="mt-0.5 text-xs text-neutral-600">{n.desc}</p>
                          </div>
                          <Toggle checked={n.checked} onChange={(v) => setNotifications((prev) => prev.map((x) => x.id === n.id ? { ...x, checked: v } : x))} label={n.title} />
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-8 flex justify-end border-t border-neutral-100 pt-6">
                    <button type="button" onClick={() => markSaved("notifications")} className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-bold text-white transition hover:bg-brand-600">
                      <FontAwesomeIcon icon={faSave} className="h-4 w-4" /> Save Changes
                    </button>
                  </div>
                </div>
              )}

              {/* ==================== FEATURE FLAGS TAB ==================== */}
              {activeTab === "features" && (
                <div className="p-6 sm:p-8">
                  <SavedBanner show={savedAt.features} />
                  <div>
                    <h2 className="text-lg font-black tracking-tight text-ink">Feature Flags</h2>
                    <p className="mt-1 text-sm text-neutral-600">Enable or disable features across the platform.</p>
                  </div>
                  <div className="mt-6">
                    <ul className="space-y-3">
                      {features.map((f) => (
                        <li key={f.id} className="flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white p-4">
                          <div className="flex min-w-0 items-start gap-3">
                            <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${f.active ? "bg-emerald-50 text-emerald-600" : "bg-neutral-100 text-neutral-500"}`}>
                              <FontAwesomeIcon icon={f.active ? faCircleCheck : faCircleInfo} className="h-3.5 w-3.5" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-ink">{f.title}</p>
                              <p className="mt-0.5 text-xs text-neutral-600">{f.desc}</p>
                            </div>
                          </div>
                          <Toggle checked={f.active} onChange={(v) => setFeatures((prev) => prev.map((x) => x.id === f.id ? { ...x, active: v } : x))} label={f.title} />
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-8 flex justify-end border-t border-neutral-100 pt-6">
                    <button type="button" onClick={() => markSaved("features")} className="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-bold text-white transition hover:bg-brand-600">
                      <FontAwesomeIcon icon={faSave} className="h-4 w-4" /> Save Changes
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </main>
    </div>
  );
}