// FILE PATH: features/auth/components/SignInForm.tsx   (REPLACE)
// Sign in: email + password. Kamyab hone par seedha role ke dashboard par (ya ?redirect= wale safe path par).
// Design naye sign up form jaisa: dark panel + garam grey form, field ke andar naam (floating label).
"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCircleCheck, faEnvelope, faEye, faEyeSlash, faLock } from "@fortawesome/free-solid-svg-icons";
import { Alert, AuthCard, PrimaryButton } from "./AuthUI";
import { F, In } from "./enrolment/EnrolUI";

const POINTS = ["Your listings and leads in one place", "Buyers reach you on WhatsApp", "Verified partners get more trust"];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Sirf apni site ka relative path (open redirect band) */
function safeTarget(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value;
}

export default function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeTarget(searchParams?.get("redirect") ?? null);
  const formRef = useRef<HTMLFormElement>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [show, setShow] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFormError("");

    const errs: { email?: string; password?: string } = {};
    if (!email.trim()) errs.email = "Enter your email address.";
    else if (!EMAIL_RE.test(email.trim())) errs.email = "This email address does not look right.";
    if (!password) errs.password = "Enter your password.";
    setErrors(errs);
    if (errs.email || errs.password) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setFormError(data.error || "Sign in failed. Please try again.");
        setLoading(false);
        return;
      }
      setDone(true);
      router.push(redirectTo ?? data.data.redirectTo);
      router.refresh();
    } catch {
      setFormError("Network error. Please check your connection.");
      setLoading(false);
    }
  }

  return (
    <AuthCard
      eyebrow="Welcome back"
      title={
        <>
          Sign in to your <span className="text-brand-500">property</span> dashboard
        </>
      }
      text="Pick up where you left off. Your saved properties, listings and enquiries are waiting."
      aside={
        <ul className="hidden space-y-3 lg:block">
          {POINTS.map((p) => (
            <li key={p} className="flex items-center gap-3 text-[15px] text-white/85">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-500/20">
                <FontAwesomeIcon icon={faCircleCheck} className="h-3.5 w-3.5 text-brand-400" />
              </span>
              {p}
            </li>
          ))}
        </ul>
      }
    >
      <div className="mx-auto w-full max-w-[420px]">
        <h1 className="font-display text-[1.5rem] font-extrabold leading-tight tracking-tight sm:text-[1.75rem]">Sign in</h1>
        <p className="mt-1 text-[14px] text-neutral-600">Use the email and password you signed up with.</p>

        {formError && (
          <div className="mt-5">
            <Alert>{formError}</Alert>
          </div>
        )}

        <form ref={formRef} onSubmit={submit} noValidate className="mt-6 space-y-3">
          <F id="email" label="Email address" error={errors.email}>
            <In
              id="email"
              type="email"
              autoComplete="username"
              inputMode="email"
              placeholder="you@example.com"
              value={email}
              disabled={loading}
              error={errors.email}
              icon={faEnvelope}
              ok={EMAIL_RE.test(email.trim())}
              onValue={(v) => {
                setEmail(v);
                if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
              }}
            />
          </F>

          <F id="password" label="Password" error={errors.password}>
            <In
              id="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              disabled={loading}
              error={errors.password}
              icon={faLock}
              maxLength={128}
              onValue={(v) => {
                setPassword(v);
                if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
              }}
              suffix={
                <button
                  type="button"
                  onClick={() => setShow((x) => !x)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-ink"
                >
                  <FontAwesomeIcon icon={show ? faEyeSlash : faEye} className="h-4 w-4" />
                </button>
              }
            />
          </F>

          <div className="flex justify-end">
            <Link href="/forgot-password" className="text-[13px] font-semibold text-brand-700 hover:underline">
              Forgot password?
            </Link>
          </div>

          <PrimaryButton type="submit" loading={loading} loadingText={done ? "Opening your dashboard" : "Signing in"} className="w-full">
            Sign in
            <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
          </PrimaryButton>
        </form>

        <div className="mt-6 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-wider text-neutral-500">
          <span className="h-px flex-1 bg-neutral-300" /> New here? <span className="h-px flex-1 bg-neutral-300" />
        </div>
        <Link
          href="/register"
          className="mt-4 flex h-12 w-full items-center justify-center rounded-xl bg-white text-[15px] font-bold text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.08] transition-all hover:-translate-y-px hover:ring-ink"
        >
          Create a free account
        </Link>
      </div>
    </AuthCard>
  );
}