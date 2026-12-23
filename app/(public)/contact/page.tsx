// FILE PATH: app/(public)/contact/page.tsx   (REPLACE)
// Contact page.
// - Header: 3 seedhe raaste (WhatsApp, call, email).
// - Form: 1) kis baare me   2) naam, phone   3) message. "Send on WhatsApp" dabane par poora message
//   WhatsApp me likha hua khulta hai, "Send by email" par email app me. Pehle form /api/contact par jata tha
//   jo project me bana hi nahi tha, is liye har message fail hota tha. Ab koi backend nahi chahiye.
//   Baad me apna API banana ho to send() me fetch laga dein.
// - Daayen: daftar, waqt, scam report, help centre.
// - ?category=report-scam jaise link se topic pehle se chuna hota hai (Help page ka link yahi deta hai).
"use client";

import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCircleInfo,
  faClock,
  faCreditCard,
  faEnvelope,
  faFileSignature,
  faHouse,
  faLocationDot,
  faPhone,
  faShieldHalved,
  faTriangleExclamation,
  faUser,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import PageHero from "@/components/ui/PageHero";
import InView from "@/features/home/components/InView";
import { WhatsAppIcon } from "@/features/societies/components/SocietyUI";
import { SITE } from "@/lib/constants/site";
import { whatsappLink } from "@/lib/constants/season";

type Category = "general" | "listing-issue" | "report-scam" | "billing" | "agent-verification" | "account" | "complaint";

const CATEGORIES: { key: Category; label: string; text: string; icon: IconDefinition }[] = [
  { key: "general", label: "General question", text: "How the website works, or anything else.", icon: faCircleInfo },
  { key: "listing-issue", label: "Listing problem", text: "A listing is wrong, old or posted twice.", icon: faHouse },
  { key: "report-scam", label: "Report a scam", text: "Fake listing, fake agent or a fraud attempt.", icon: faTriangleExclamation },
  { key: "billing", label: "Payment or invoice", text: "Promotion, invoice or refund question.", icon: faCreditCard },
  { key: "agent-verification", label: "Agent ID check", text: "Questions about ID check badges or papers.", icon: faShieldHalved },
  { key: "account", label: "Account and privacy", text: "Sign in problems, your data, or deleting your account.", icon: faUser },
  { key: "complaint", label: "Formal complaint", text: "Not happy with how something was handled.", icon: faFileSignature },
];

const phoneShown = SITE.phone.replace(/^\+92(\d{3})(\d{7})$/, "+92 $1 $2");
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactPage() {
  const [category, setCategory] = useState<Category>("general");
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<"" | "whatsapp" | "email">("");

  // Link se aaya topic (?category=report-scam)
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("category");
    if (c && CATEGORIES.some((x) => x.key === c)) setCategory(c as Category);
  }, []);

  const update = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = "Please write your name.";
    if (form.phone.trim() && form.phone.replace(/\D/g, "").length < 10) e.phone = "Please write a full mobile number, like 0300 1234567.";
    if (form.email.trim() && !EMAIL_RE.test(form.email.trim())) e.email = "Please write a correct email, or leave it empty.";
    if (form.message.trim().length < 10) e.message = "Please tell us a little more (at least 10 letters).";
    return e;
  };

  const text = () => {
    const c = CATEGORIES.find((x) => x.key === category)!;
    const head = [`Topic: ${c.label}`, `Name: ${form.name.trim()}`, form.phone.trim() && `Phone: ${form.phone.trim()}`, form.email.trim() && `Email: ${form.email.trim()}`].filter(Boolean);
    return `${head.join("\n")}\n\n${form.message.trim()}`;
  };

  const send = (how: "whatsapp" | "email") => (ev?: FormEvent) => {
    ev?.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    const c = CATEGORIES.find((x) => x.key === category)!;
    if (how === "whatsapp") window.open(whatsappLink(`Hi Season Marketing,\n${text()}`), "_blank", "noopener,noreferrer");
    else window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(`${c.label}: ${form.name.trim()}`)}&body=${encodeURIComponent(text())}`;
    setSent(how);
  };

  const field = (bad?: string) =>
    `mt-1.5 block w-full rounded-xl border bg-white px-4 text-[16px] text-night outline-none transition-colors placeholder:text-night/40 focus:ring-2 ${
      bad ? "border-red-500 focus:ring-red-500/20" : "border-night/20 hover:border-night/40 focus:border-brand-500 focus:ring-brand-500/20"
    }`;
  const step = (n: number, title: string) => (
    <h2 className="flex items-center gap-3 text-[1.1rem] font-bold text-night">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-night text-[14px] text-white">{n}</span>
      {title}
    </h2>
  );

  return (
    <div className="min-h-screen bg-[#fffaf4] pb-20">
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Contact us" }]}
        title="Talk to our team"
        text="Questions, a wrong listing, or a scam to report? Choose the easiest way for you. WhatsApp is the fastest."
      >
        <div className="mt-7 grid gap-3 sm:grid-cols-3 lg:max-w-4xl">
          {[
            { icon: null, label: "WhatsApp", value: phoneShown, href: whatsappLink("Hi Season Marketing, I have a question."), ext: true },
            { icon: faPhone, label: "Call us", value: phoneShown, href: SITE.phoneHref },
            { icon: faEnvelope, label: "Email us", value: SITE.email, href: `mailto:${SITE.email}` },
          ].map((c) => (
            <a
              key={c.label}
              href={c.href}
              {...(c.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group flex items-center gap-3.5 rounded-2xl bg-white/10 p-4 ring-1 ring-white/20 transition-colors hover:bg-white hover:text-night"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white">
                {c.icon ? <FontAwesomeIcon icon={c.icon} className="h-4 w-4" /> : <WhatsAppIcon className="h-5 w-5" />}
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] text-white/75 group-hover:text-night/60">{c.label}</span>
                <span className="block truncate text-[15.5px] font-semibold">{c.value}</span>
              </span>
            </a>
          ))}
        </div>
      </PageHero>

      <InView className="mx-auto grid max-w-7xl gap-6 px-4 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8 lg:px-8 lg:pt-14">
        {/* ---------- Form ---------- */}
        <form onSubmit={send("whatsapp")} noValidate className="rv rv-up rounded-3xl bg-white p-5 ring-1 ring-night/10 sm:p-8">
          <h2 className="font-wide text-[1.6rem] font-semibold leading-tight text-night sm:text-[1.9rem]">Send us a message</h2>
          <p className="mt-1.5 text-[15.5px] text-night/70">Fill these 3 steps. Your message opens on WhatsApp or email, ready to send.</p>

          <div className="mt-8">{step(1, "What is it about?")}</div>
          <div role="radiogroup" aria-label="What is it about?" className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {CATEGORIES.map((c) => {
              const on = category === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setCategory(c.key)}
                  className={`flex items-start gap-3 rounded-xl p-3.5 text-left transition-colors ${on ? "bg-[#fff1e5] ring-2 ring-brand-500" : "bg-white ring-1 ring-night/15 hover:ring-brand-300"}`}
                >
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${on ? "bg-brand-500 text-white" : "bg-stone text-night/70"}`}>
                    <FontAwesomeIcon icon={c.icon} className="h-4 w-4" />
                  </span>
                  <span>
                    <span className="block text-[15px] font-bold text-night">{c.label}</span>
                    <span className="mt-0.5 block text-[13.5px] leading-snug text-night/65">{c.text}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-9">{step(2, "Your details")}</div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-[14.5px] font-semibold text-night sm:col-span-2">
              Your name <span className="text-brand-600">*</span>
              <input value={form.name} onChange={(e) => update("name", e.target.value)} autoComplete="name" placeholder="For example, Ahmed Raza" aria-invalid={!!errors.name} className={`${field(errors.name)} h-12`} />
              {errors.name && <span className="mt-1.5 block text-[13.5px] font-medium text-red-700">{errors.name}</span>}
            </label>
            <label className="block text-[14.5px] font-semibold text-night">
              Mobile number <span className="font-medium text-night/55">(optional)</span>
              <input value={form.phone} onChange={(e) => update("phone", e.target.value)} inputMode="tel" autoComplete="tel" placeholder="0300 1234567" aria-invalid={!!errors.phone} className={`${field(errors.phone)} h-12`} />
              {errors.phone && <span className="mt-1.5 block text-[13.5px] font-medium text-red-700">{errors.phone}</span>}
            </label>
            <label className="block text-[14.5px] font-semibold text-night">
              Email <span className="font-medium text-night/55">(optional)</span>
              <input value={form.email} onChange={(e) => update("email", e.target.value)} inputMode="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} className={`${field(errors.email)} h-12`} />
              {errors.email && <span className="mt-1.5 block text-[13.5px] font-medium text-red-700">{errors.email}</span>}
            </label>
          </div>

          <div className="mt-9">{step(3, "Your message")}</div>
          <label className="mt-4 block text-[14.5px] font-semibold text-night">
            Tell us what happened <span className="text-brand-600">*</span>
            <textarea
              value={form.message}
              onChange={(e) => update("message", e.target.value.slice(0, 1000))}
              rows={5}
              placeholder="If it is about a listing, paste its link here."
              aria-invalid={!!errors.message}
              className={`${field(errors.message)} resize-y py-3 leading-relaxed`}
            />
            <span className="mt-1.5 flex justify-between text-[13px] font-medium">
              <span className="text-red-700">{errors.message}</span>
              <span className="text-night/50">{form.message.length} / 1000</span>
            </span>
          </label>

          <div className="mt-7 flex flex-col gap-3 border-t border-night/10 pt-6 sm:flex-row sm:items-center">
            <button type="submit" className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-brand-500 px-7 text-[15.5px] font-bold text-white transition-colors hover:bg-brand-600">
              <WhatsAppIcon className="h-5 w-5" />
              Send on WhatsApp
            </button>
            <button type="button" onClick={send("email")} className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full px-6 text-[15px] font-semibold text-night ring-1 ring-night/25 transition-colors hover:ring-brand-500">
              <FontAwesomeIcon icon={faEnvelope} className="h-4 w-4" />
              Send by email
            </button>
          </div>
          <p className="mt-4 text-[13.5px] leading-relaxed text-night/60">
            We use your details only to reply to you. Read our{" "}
            <Link href="/legal/privacy" className="font-semibold text-night underline underline-offset-4">
              Privacy Policy
            </Link>
            .
          </p>
          {sent && (
            <p role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-[15px] font-medium text-emerald-900 ring-1 ring-emerald-200">
              {sent === "whatsapp" ? "WhatsApp opened with your message. Press send there." : "Your email app opened with your message. Press send there."} We reply during working hours.
            </p>
          )}
        </form>

        {/* ---------- Daayen ---------- */}
        <aside className="space-y-5">
          <div className="rv rv-up rounded-3xl bg-white p-6 ring-1 ring-night/10" style={{ "--i": 1 } as CSSProperties}>
            <h2 className="text-[1.1rem] font-bold text-night">Our office</h2>
            <p className="mt-3 flex items-start gap-3 text-[15px] leading-relaxed text-night/80">
              <FontAwesomeIcon icon={faLocationDot} className="mt-1 h-4 w-4 shrink-0 text-brand-600" />
              {SITE.address}
            </p>
            <p className="mt-3 flex items-start gap-3 text-[15px] leading-relaxed text-night/80">
              <FontAwesomeIcon icon={faClock} className="mt-1 h-4 w-4 shrink-0 text-brand-600" />
              {SITE.supportHours}
            </p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-[15px] font-semibold text-brand-700 underline underline-offset-4"
            >
              Open in Google Maps
              <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
            </a>
          </div>

          <div className="rv rv-up rounded-3xl bg-[#fff1e5] p-6 ring-1 ring-brand-200" style={{ "--i": 2 } as CSSProperties}>
            <h2 className="flex items-center gap-2.5 text-[1.1rem] font-bold text-night">
              <FontAwesomeIcon icon={faTriangleExclamation} className="h-4 w-4 text-brand-600" />
              Seen a scam?
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-night/80">Tell us straight away. Our team checks scam reports first, on the same working day.</p>
            <button
              type="button"
              onClick={() => {
                setCategory("report-scam");
                document.querySelector("form")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="mt-4 inline-flex h-11 items-center rounded-full bg-night px-5 text-[14.5px] font-semibold text-white transition-colors hover:bg-brand-600"
            >
              Report a scam
            </button>
          </div>

          <div className="rv rv-up rounded-3xl bg-white p-6 ring-1 ring-night/10" style={{ "--i": 3 } as CSSProperties}>
            <h2 className="text-[1.1rem] font-bold text-night">Looking for a quick answer?</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-night/75">Our help centre answers common questions about listings, safety and accounts.</p>
            <Link href="/help" className="mt-4 inline-flex items-center gap-2 text-[15px] font-semibold text-brand-700 underline underline-offset-4">
              Visit the help centre
              <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
            </Link>
          </div>
        </aside>
      </InView>
    </div>
  );
}