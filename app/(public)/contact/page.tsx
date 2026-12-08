// FILE PATH: app/(public)/contact/page.tsx   (FINAL)
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope, faPhone, faLocationDot, faClock,
  faHeadset, faTriangleExclamation, faCircleCheck,
  faArrowRight, faPaperPlane, faUser, faSpinner,
  faShieldHalved, faHouse, faCreditCard, faCircleInfo,
} from "@fortawesome/free-solid-svg-icons";

type Category = "general" | "listing-issue" | "report-scam" | "billing" | "agent-verification" | "account";

interface CategoryOption {
  key: Category;
  label: string;
  desc: string;
  icon: any;
  sla: string;
}

const CATEGORIES: CategoryOption[] = [
  { key: "general", label: "General Question", desc: "How the platform works, features, or anything else.", icon: faCircleInfo, sla: "1 business day" },
  { key: "listing-issue", label: "Listing Issue", desc: "A listing is wrong, outdated, or duplicated.", icon: faHouse, sla: "24 hours" },
  { key: "report-scam", label: "Report a Scam", desc: "Suspicious listing, fake agent, or fraud attempt.", icon: faTriangleExclamation, sla: "Same business day" },
  { key: "billing", label: "Billing & Subscription", desc: "Invoice, payment, promotion, or refund question.", icon: faCreditCard, sla: "1 business day" },
  { key: "agent-verification", label: "Agent Verification", desc: "Question about verification badges or documents.", icon: faShieldHalved, sla: "1 business day" },
  { key: "account", label: "Account & Privacy", desc: "Login issues, data requests, or account deletion.", icon: faUser, sla: "1 business day" },
];

const CONTACT = {
  email: "ceo@seasonmarketing.com.pk",
  phone: "+92 340 5728128",
  phoneTel: "+923405728128",
  office: "Office No. 181, Main Double Road, G-15/3, Islamabad, Pakistan",
  hours: "Mon–Fri, 9 AM – 6 PM PKT",
};

export default function ContactPage() {
  const [category, setCategory] = useState<Category>("general");
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "", consent: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [submitError, setSubmitError] = useState("");

  const selected = useMemo(() => CATEGORIES.find((c) => c.key === category)!, [category]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Please enter your name.";
    if (!form.email.trim()) e.email = "Please enter your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Please enter a valid email.";
    if (!form.message.trim()) e.message = "Please describe your issue.";
    else if (form.message.trim().length < 20) e.message = "Please provide at least 20 characters.";
    if (!form.consent) e.consent = "Please accept the privacy notice.";
    return e;
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setStatus("submitting");
    setSubmitError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, category }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) throw new Error(data?.error ?? "Failed to send message.");
      setStatus("success");
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to send message.");
      setStatus("error");
    }
  };

  const update = (field: keyof typeof form, value: string | boolean) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: "" }));
  };

  const resetForm = () => {
    setStatus("idle");
    setSubmitError("");
    setForm({ name: "", email: "", phone: "", message: "", consent: false });
    setErrors({});
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* =========================================
          HERO / HEADER
          ========================================= */}
      <header className="relative overflow-hidden border-b border-neutral-200 bg-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, var(--tw-gradient-from, #0ea5e9) 0, transparent 40%), radial-gradient(circle at 80% 0%, #10b981 0, transparent 35%)",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-24 sm:px-6 sm:pb-12 sm:pt-28 lg:px-8">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-600">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            Contact &amp; Support
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl lg:text-[2.6rem] lg:leading-[1.1]">
            Get in touch with our team
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-600 sm:text-[15px]">
            Questions, listing issues, or scam reports pick a topic below and we&apos;ll route your
            message to the right team.
          </p>

          {/* Quick contact cards */}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <a
              href={`mailto:${CONTACT.email}`}
              className="group flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-sm"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white">
                <FontAwesomeIcon icon={faEnvelope} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Email us</p>
                <p className="truncate text-sm font-semibold text-ink">{CONTACT.email}</p>
              </div>
            </a>
            <a
              href={`tel:${CONTACT.phoneTel}`}
              className="group flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-sm"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white">
                <FontAwesomeIcon icon={faPhone} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Call us</p>
                <p className="truncate text-sm font-semibold text-ink">{CONTACT.phone}</p>
              </div>
            </a>
            <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600">
                <FontAwesomeIcon icon={faClock} className="h-4 w-4" />
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700/70">Support hours</p>
                <p className="truncate text-sm font-semibold text-emerald-900">{CONTACT.hours}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* =========================================
          MAIN — Form (7) + Sidebar (5)
          ========================================= */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* ============ LEFT: FORM ============ */}
          <div className="lg:col-span-7">
            {status === "success" ? (
              <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center sm:p-10">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-8 ring-brand-50/50">
                  <FontAwesomeIcon icon={faCircleCheck} className="h-7 w-7" />
                </span>
                <h2 className="mt-4 text-xl font-extrabold text-ink sm:text-2xl">Message received</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-600">
                  Thanks, {form.name.split(" ")[0] || "there"}. We&apos;ve logged your enquiry as{" "}
                  <strong className="text-ink">{selected.label}</strong>. You&apos;ll hear from us at{" "}
                  <strong className="text-ink">{form.email}</strong> within {selected.sla.toLowerCase()}.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={resetForm}
                    className="inline-flex h-10 items-center rounded-lg border border-neutral-300 px-5 text-sm font-semibold text-ink transition hover:border-ink hover:bg-neutral-50"
                  >
                    Send another message
                  </button>
                  <Link
                    href="/properties"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-semibold text-white transition hover:bg-brand-600"
                  >
                    Browse properties
                    <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
                {/* Form header */}
                <div className="border-b border-neutral-200 bg-neutral-50/70 px-6 py-5">
                  <h2 className="text-lg font-extrabold text-ink">Send us a message</h2>
                  <p className="mt-1 text-sm text-neutral-500">
                    Fill the form and we&apos;ll route it to the right team.
                  </p>
                </div>

                <form onSubmit={onSubmit} noValidate>
                  {/* --- 1. Category --- */}
                  <section className="border-b border-neutral-100 px-6 py-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
                          1
                        </span>
                        <h3 className="text-sm font-bold text-ink">What is this about?</h3>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
                        <FontAwesomeIcon icon={faClock} className="h-2.5 w-2.5" />
                        Reply within {selected.sla.toLowerCase()}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                      {CATEGORIES.map((c) => {
                        const active = category === c.key;
                        return (
                          <button
                            key={c.key}
                            type="button"
                            onClick={() => setCategory(c.key)}
                            className={`flex items-start gap-3 rounded-xl border p-3 text-left transition ${
                              active
                                ? "border-brand-500 bg-brand-50/50 ring-1 ring-brand-500/20"
                                : "border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50/50"
                            }`}
                          >
                            <span
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                active ? "bg-brand-500 text-white" : "bg-neutral-100 text-neutral-500"
                              }`}
                            >
                              <FontAwesomeIcon icon={c.icon} className="h-3.5 w-3.5" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-bold text-ink">{c.label}</p>
                              <p className="mt-0.5 text-[11px] leading-snug text-neutral-500">{c.desc}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* --- 2. Details --- */}
                  <section className="border-b border-neutral-100 px-6 py-6">
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
                        2
                      </span>
                      <h3 className="text-sm font-bold text-ink">Your details</h3>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="name" className="text-xs font-semibold text-ink">
                          Full name <span className="text-brand-600">*</span>
                        </label>
                        <input
                          id="name"
                          type="text"
                          value={form.name}
                          onChange={(e) => update("name", e.target.value)}
                          placeholder="e.g. Ahmed Raza"
                          className={`mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm outline-none transition focus:ring-2 ${
                            errors.name
                              ? "border-red-300 focus:ring-red-100"
                              : "border-neutral-200 focus:border-brand-500 focus:ring-brand-500/15"
                          }`}
                        />
                        {errors.name && <p className="mt-1 text-[11px] text-red-600">{errors.name}</p>}
                      </div>
                      <div>
                        <label htmlFor="email" className="text-xs font-semibold text-ink">
                          Email <span className="text-brand-600">*</span>
                        </label>
                        <input
                          id="email"
                          type="email"
                          value={form.email}
                          onChange={(e) => update("email", e.target.value)}
                          placeholder="you@example.com"
                          className={`mt-1.5 h-10 w-full rounded-lg border bg-white px-3 text-sm outline-none transition focus:ring-2 ${
                            errors.email
                              ? "border-red-300 focus:ring-red-100"
                              : "border-neutral-200 focus:border-brand-500 focus:ring-brand-500/15"
                          }`}
                        />
                        {errors.email && <p className="mt-1 text-[11px] text-red-600">{errors.email}</p>}
                      </div>
                      <div className="sm:col-span-2">
                        <label htmlFor="phone" className="text-xs font-semibold text-ink">
                          Phone <span className="font-normal text-neutral-400">(optional)</span>
                        </label>
                        <input
                          id="phone"
                          type="tel"
                          value={form.phone}
                          onChange={(e) => update("phone", e.target.value)}
                          placeholder="+92 300 1234567"
                          className="mt-1.5 h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                        />
                      </div>
                    </div>
                  </section>

                  {/* --- 3. Message --- */}
                  <section className="border-b border-neutral-100 px-6 py-6">
                    <div className="flex items-center gap-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
                        3
                      </span>
                      <h3 className="text-sm font-bold text-ink">Your message</h3>
                    </div>

                    <div className="mt-4">
                      <label htmlFor="message" className="text-xs font-semibold text-ink">
                        Describe your issue <span className="text-brand-600">*</span>
                      </label>
                      <textarea
                        id="message"
                        rows={5}
                        value={form.message}
                        onChange={(e) => update("message", e.target.value)}
                        placeholder="Include listing URLs, dates, or any details. Minimum 20 characters."
                        className={`mt-1.5 w-full resize-none rounded-lg border bg-white px-3 py-2.5 text-sm outline-none transition focus:ring-2 ${
                          errors.message
                            ? "border-red-300 focus:ring-red-100"
                            : "border-neutral-200 focus:border-brand-500 focus:ring-brand-500/15"
                        }`}
                      />
                      <div className="mt-1.5 flex items-center justify-between">
                        {errors.message ? (
                          <p className="text-[11px] text-red-600">{errors.message}</p>
                        ) : (
                          <span className="text-[11px] text-neutral-400">Minimum 20 characters</span>
                        )}
                        <span className="text-[11px] text-neutral-400">{form.message.length} / 1000</span>
                      </div>
                    </div>
                  </section>

                  {/* --- Consent + Submit --- */}
                  <div className="px-6 py-6">
                    <label className="flex cursor-pointer items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={form.consent}
                        onChange={(e) => update("consent", e.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-neutral-300 accent-brand-500"
                      />
                      <span className="text-[11px] leading-relaxed text-neutral-600">
                        I agree that Season Marketing may store and process this message to respond to my
                        enquiry, in line with the{" "}
                        <Link
                          href="/legal/privacy"
                          className="font-semibold text-brand-600 underline underline-offset-2 hover:text-brand-700"
                        >
                          Privacy Notice
                        </Link>
                        .
                      </span>
                    </label>
                    {errors.consent && <p className="mt-1 text-[11px] text-red-600">{errors.consent}</p>}
                    {submitError && (
                      <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-[11px] font-medium text-red-700">
                        {submitError}
                      </p>
                    )}

                    <div className="mt-4 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-neutral-100 pt-4 sm:flex-row sm:items-center">
                      <p className="text-[11px] text-neutral-500">
                        We&apos;ll reply to <span className="font-semibold text-ink">{form.email || "your email"}</span>{" "}
                        within {selected.sla.toLowerCase()}.
                      </p>
                      <button
                        type="submit"
                        disabled={status === "submitting"}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-bold text-white transition hover:bg-brand-600 disabled:opacity-60"
                      >
                        {status === "submitting" ? (
                          <>
                            <FontAwesomeIcon icon={faSpinner} className="h-3.5 w-3.5 animate-spin" /> Sending…
                          </>
                        ) : (
                          <>
                            <FontAwesomeIcon icon={faPaperPlane} className="h-3.5 w-3.5" /> Send message
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {/* Trust strip */}
            <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
              {[
                { icon: faShieldHalved, title: "Secure & private", desc: "Your data is encrypted." },
                { icon: faClock, title: "Fast response", desc: "Most replies in 24h." },
                { icon: faCircleCheck, title: "Real humans", desc: "No bots, no runaround." },
              ].map((t) => (
                <div
                  key={t.title}
                  className="flex items-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-3 py-2.5"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-neutral-100 text-neutral-600">
                    <FontAwesomeIcon icon={t.icon} className="h-3 w-3" />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold text-ink">{t.title}</p>
                    <p className="text-[10px] text-neutral-500">{t.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ============ RIGHT: SIDEBAR ============ */}
          <aside className="space-y-4 lg:col-span-5">
            {/* Direct contact */}
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
              <div className="border-b border-neutral-100 px-5 py-3.5">
                <h3 className="text-sm font-extrabold text-ink">Direct contact</h3>
                <p className="mt-0.5 text-[11px] text-neutral-500">
                  Prefer not to use the form? Reach us directly.
                </p>
              </div>
              <div className="divide-y divide-neutral-100">
                <a href={`mailto:${CONTACT.email}`} className="group flex items-center gap-3 px-5 py-3.5 transition hover:bg-neutral-50">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <FontAwesomeIcon icon={faEnvelope} className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Email</p>
                    <p className="truncate text-sm font-medium text-ink">{CONTACT.email}</p>
                  </div>
                  <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3 text-neutral-300 transition group-hover:text-brand-600" />
                </a>
                <a href={`tel:${CONTACT.phoneTel}`} className="group flex items-center gap-3 px-5 py-3.5 transition hover:bg-neutral-50">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <FontAwesomeIcon icon={faPhone} className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Phone</p>
                    <p className="text-sm font-medium text-ink">{CONTACT.phone}</p>
                  </div>
                  <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3 text-neutral-300 transition group-hover:text-brand-600" />
                </a>
                <div className="flex items-start gap-3 px-5 py-3.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <FontAwesomeIcon icon={faLocationDot} className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Office</p>
                    <p className="text-sm font-medium leading-snug text-ink">{CONTACT.office}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Support hours */}
            <div className="rounded-2xl border border-neutral-200 bg-white p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <FontAwesomeIcon icon={faClock} className="h-3.5 w-3.5" />
                </span>
                <h3 className="text-sm font-bold text-ink">Support hours</h3>
              </div>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <dt className="text-neutral-500">Mon – Fri</dt>
                  <dd className="font-semibold text-ink">9:00 AM – 6:00 PM</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-neutral-500">Saturday</dt>
                  <dd className="font-semibold text-ink">10:00 AM – 2:00 PM</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-neutral-500">Sunday</dt>
                  <dd className="font-semibold text-neutral-400">Closed</dd>
                </div>
              </dl>
            </div>

            {/* Scam report alert */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-500 text-white">
                  <FontAwesomeIcon icon={faTriangleExclamation} className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-ink">Spotted a scam?</h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-neutral-600">
                    Email our moderation team directly — reports reviewed same business day.
                  </p>
                  <a
                    href={`mailto:${CONTACT.email}`}
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-brand-600 hover:text-brand-700"
                  >
                    {CONTACT.email}
                    <FontAwesomeIcon icon={faArrowRight} className="h-2 w-2" />
                  </a>
                </div>
              </div>
            </div>

            {/* Help centre */}
            <Link
              href="/help"
              className="group block rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-brand-300 hover:bg-brand-50/20"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 transition group-hover:bg-brand-500 group-hover:text-white">
                  <FontAwesomeIcon icon={faHeadset} className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-ink">Looking for answers first?</h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-neutral-600">
                    Our Help Centre covers common questions about listings, safety, and accounts.
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-brand-600">
                    Visit Help Centre
                    <FontAwesomeIcon icon={faArrowRight} className="h-2 w-2" />
                  </span>
                </div>
              </div>
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}