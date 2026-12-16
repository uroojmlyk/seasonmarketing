// FILE PATH: features/auth/components/SignInForm.tsx   (REPLACE)
// Sign in: email + password. Kamyab hone par seedha role ke dashboard par (ya ?redirect= wale safe path par).
"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck } from "@fortawesome/free-solid-svg-icons";
import { Accent, Alert, AuthCard, AuthHeading, Field, PasswordInput, PrimaryButton, TextInput } from "./AuthUI";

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
          Sign in to your <Accent>property</Accent> dashboard
        </>
      }
      text="Pick up where you left off. Your saved properties, listings and enquiries are waiting."
      aside={
        <ul className="hidden space-y-3 sm:block">
          {POINTS.map((p) => (
            <li key={p} className="flex items-center gap-3 text-[15px] text-white/85">
              <FontAwesomeIcon icon={faCircleCheck} className="h-4 w-4 text-brand-500" />
              {p}
            </li>
          ))}
        </ul>
      }
    >
      <AuthHeading title="Sign in" subtitle="Use the email and password you signed up with." />

      {formError && (
        <div className="mt-6">
          <Alert>{formError}</Alert>
        </div>
      )}

      <form ref={formRef} onSubmit={submit} noValidate className="mt-8 space-y-5">
        <Field id="email" label="Email address" error={errors.email}>
          <TextInput
            id="email"
            type="email"
            autoComplete="username"
            inputMode="email"
            placeholder="you@example.com"
            value={email}
            disabled={loading}
            error={errors.email}
            onValue={(v) => {
              setEmail(v);
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
            }}
          />
        </Field>

        <Field
          id="password"
          label="Password"
          error={errors.password}
          aside={
            <Link href="/forgot-password" className="text-sm font-semibold text-brand-700 hover:underline">
              Forgot password?
            </Link>
          }
        >
          <PasswordInput
            id="password"
            value={password}
            error={errors.password}
            onValue={(v) => {
              setPassword(v);
              if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
            }}
          />
        </Field>

        <PrimaryButton type="submit" loading={loading} loadingText={done ? "Opening your dashboard" : "Signing in"} className="w-full">
          Sign in
        </PrimaryButton>
      </form>

      <div className="mt-8 border-t border-neutral-200 pt-6 text-center text-[15px] text-neutral-600">
        New to Season Marketing?{" "}
        <Link href="/register" className="font-semibold text-brand-700 hover:underline">
          Create an account
        </Link>
      </div>
    </AuthCard>
  );
}