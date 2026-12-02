


"use client";

import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCheck,
  faEnvelope,
  faEye,
  faEyeSlash,
  faHouse,
  faLock,
} from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { ROLE_LABELS } from "@/lib/constants/auth";

type Step = "credentials" | "done";

const REDIRECT_MS = 2200;

// Autofill ka safed/peela background dark theme mein nahi aata
const AUTOFILL =
  "[&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#1c1c1c] [&:-webkit-autofill]:[-webkit-text-fill-color:#fff]";

const inputCls = (hasError: boolean) =>
  `h-12 w-full border bg-black/30 pl-11 text-sm font-medium text-white caret-brand-500 outline-none transition-colors duration-200 placeholder:text-white/40 hover:border-white/40 focus:bg-black/50 ${AUTOFILL} ${
    hasError ? "border-red-400/70 focus:border-red-400" : "border-white/20 focus:border-brand-500"
  }`;

// Halka sa upar uthte hue nazar aana (staggered)
const rise = (ready: boolean, i: number) => ({
  className: `transition-all duration-500 ease-out motion-reduce:transition-none ${
    ready ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
  }`,
  style: { transitionDelay: `${i * 70}ms` },
});

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  id: string;
  label: ReactNode;
  icon: IconDefinition;
  error?: string;
  right?: ReactNode;
  labelExtra?: ReactNode;
};

function Field({ id, label, icon, error, right, labelExtra, ...input }: FieldProps) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-[13px] font-semibold text-white/85">{label}</label>
        {labelExtra}
      </div>
      <div className="relative">
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          {...input}
          className={`peer ${inputCls(!!error)} ${right ? "pr-12" : "pr-3"}`}
        />
        <FontAwesomeIcon
          icon={icon}
          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40 transition-colors duration-200 peer-focus:text-brand-400"
        />
        {/* Focus par neeche orange line smoothly phailti hai */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-brand-500 transition-transform duration-300 ease-out peer-focus:scale-x-100"
        />
        {right}
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-red-300">{error}</p>}
    </div>
  );
}

export default function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams?.get("redirect") ?? null;

  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{ name: string; role: string } | null>(null);
  const [target, setTarget] = useState("/dashboard");
  const [ready, setReady] = useState(false);
  const [doneIn, setDoneIn] = useState(false);
  const [progress, setProgress] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  // Page khulte hi smooth entrance
  useEffect(() => {
    const raf = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Welcome screen: entrance + progress bar, phir redirect
  useEffect(() => {
    if (step !== "done") return;
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setDoneIn(true);
        setProgress(100);
      })
    );
    const t = setTimeout(() => {
      router.push(target);
      router.refresh();
    }, REDIRECT_MS);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, [step, target, router]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");

    const errs: { email?: string; password?: string } = {};
    if (!email.trim()) {
      errs.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    if (!password) {
      errs.password = "Password is required.";
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      requestAnimationFrame(() =>
        formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      );
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setFormError(data.error || "Sign in failed. Please try again.");
        setIsLoading(false);
        return;
      }

      setSuccessInfo({ name: data.data.user.name, role: data.data.user.role });
      setTarget(
        redirectTo &&
          redirectTo.startsWith("/") &&
          !redirectTo.startsWith("//") &&
          !redirectTo.includes("\\")
          ? redirectTo
          : data.data.redirectTo
      );
      setStep("done");
    } catch {
      setFormError("Network error. Please check your connection.");
      setIsLoading(false);
    }
  };

  /* ------------------------- WELCOME SCREEN ------------------------- */
  if (step === "done") {
    const first = successInfo?.name?.split(" ")[0] || "back";
    const roleLabel = successInfo
      ? ROLE_LABELS[successInfo.role as keyof typeof ROLE_LABELS] ?? successInfo.role
      : "";
    return (
      <div className="w-full" role="status" aria-live="polite">
        <div {...rise(doneIn, 0)}>
          <span className="flex h-14 w-14 items-center justify-center bg-emerald-500 text-white">
            <FontAwesomeIcon icon={faCheck} className="h-6 w-6" />
          </span>
        </div>

        <div {...rise(doneIn, 1)}>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-emerald-400">Signed in successfully</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Welcome, {first}</h1>
          {roleLabel && (
            <p className="mt-3 text-sm text-white/65">
              Signed in as <span className="font-semibold text-white">{roleLabel}</span>
            </p>
          )}
        </div>

        <div {...rise(doneIn, 2)}>
          <div className="mt-8 border-t border-white/15 pt-6">
            <div className="h-1 w-full overflow-hidden bg-white/15">
              <div
                className="h-full bg-brand-500"
                style={{ width: `${progress}%`, transition: `width ${REDIRECT_MS}ms linear` }}
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-white/65">Taking you to your dashboard</p>
              <button
                type="button"
                onClick={() => {
                  router.push(target);
                  router.refresh();
                }}
                className="group inline-flex items-center gap-2 text-sm font-bold text-brand-400 transition-colors duration-200 hover:text-brand-300"
              >
                Continue now
                <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ----------------------------- FORM ----------------------------- */
  return (
    <div className="w-full">
      {/* Logo: bara aur nazar aane wala (navbar se bhi thora bara) */}
      <div {...rise(ready, 0)}>
        <Link
          href="/"
          aria-label="Season Marketing home"
          className="inline-flex items-center gap-2.5 text-white transition-opacity duration-200 hover:opacity-85 min-[400px]:gap-3"
        >
          <FontAwesomeIcon icon={faHouse} className="h-12 w-12 text-brand-500 min-[400px]:h-14 min-[400px]:w-14 sm:h-[72px] sm:w-[72px]" />
          <span className="whitespace-nowrap font-display text-[1.25rem] font-extrabold tracking-tight min-[400px]:text-[1.6rem] sm:text-[2rem]">
            Season<span className="text-brand-500">Marketing</span>
          </span>
        </Link>
      </div>

      <div {...rise(ready, 1)}>
        <h1 className="mt-7 text-2xl font-extrabold tracking-tight text-white sm:text-[1.75rem]">Sign in</h1>
        <p className="mt-1.5 text-sm text-white/65">Manage your properties and enquiries.</p>
      </div>

      {formError && (
        <div role="alert" className="mt-5 border-l-2 border-red-400 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-200">
          {formError}
        </div>
      )}

      <form ref={formRef} onSubmit={submit} noValidate className="mt-6 space-y-4">
        <div {...rise(ready, 2)}>
          <Field
            id="email"
            label="Email address"
            icon={faEnvelope}
            type="email"
            autoComplete="username"
            disabled={isLoading}
            value={email}
            error={errors.email}
            placeholder="you@example.com"
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
            }}
          />
        </div>

        <div {...rise(ready, 3)}>
          <Field
            id="password"
            label="Password"
            icon={faLock}
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            disabled={isLoading}
            value={password}
            error={errors.password}
            placeholder="Enter your password"
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
            }}
            labelExtra={
              <Link href="/forgot-password" className="text-xs font-semibold text-brand-400 transition-colors duration-200 hover:text-brand-300">
                Forgot password?
              </Link>
            }
            right={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-white/50 transition-colors duration-200 hover:bg-white/10 hover:text-white"
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="h-4 w-4" />
              </button>
            }
          />
        </div>

        <div {...rise(ready, 4)}>
          <label className="flex w-fit cursor-pointer items-center gap-2.5 text-sm text-white/70 transition-colors duration-200 hover:text-white">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded-none border-white/30 bg-transparent accent-brand-500"
            />
            Keep me signed in
          </label>
        </div>

        <div {...rise(ready, 5)}>
          <button
            type="submit"
            disabled={isLoading}
            className="group flex h-12 w-full items-center justify-center gap-2.5 bg-brand-500 text-sm font-bold text-white transition-all duration-200 hover:bg-brand-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-80"
          >
            {isLoading ? (
              <>
                <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Signing in…
              </>
            ) : (
              <>
                Sign in
                <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </>
            )}
          </button>
        </div>
      </form>

      <div {...rise(ready, 6)}>
        <p className="mt-6 border-t border-white/15 pt-5 text-center text-sm text-white/65">
          New to Season Marketing?{" "}
          <Link href="/register" className="font-bold text-brand-400 transition-colors duration-200 hover:text-brand-300">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}