"use client";

import { useEffect, useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faBuilding,
  faCity,
  faEnvelope,
  faEye,
  faEyeSlash,
  faHouse,
  faLock,
  faPhone,
  faUser,
  faUserTie,
} from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { PUBLIC_ROLES } from "@/lib/constants/auth";
import type { PublicRole } from "@/features/auth/types/auth.types";

type Role = PublicRole;

interface RegisterFormProps {
  initialRole?: PublicRole;
}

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
  style: { transitionDelay: `${i * 60}ms` },
});

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  id: string;
  label: ReactNode;
  icon: IconDefinition;
  error?: string;
  right?: ReactNode;
};

function Field({ id, label, icon, error, right, ...input }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-white/85">{label}</label>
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

// Mobile par 3 + 2 (poori rows), sm se upar 5 barabar tiles
const ROLE_OPTIONS: Array<{ id: Role; label: string; icon: IconDefinition; span: string }> = [
  { id: "buyer_tenant", label: "Buyer", icon: faUser, span: "col-span-2 sm:col-span-1" },
  { id: "owner", label: "Owner", icon: faHouse, span: "col-span-2 sm:col-span-1" },
  { id: "agent", label: "Agent", icon: faUserTie, span: "col-span-2 sm:col-span-1" },
  { id: "agency_admin", label: "Agency", icon: faBuilding, span: "col-span-3 sm:col-span-1" },
  { id: "developer", label: "Developer", icon: faCity, span: "col-span-3 sm:col-span-1" },
];

export default function RegisterForm({ initialRole }: RegisterFormProps) {
  const router = useRouter();
  const [role, setRole] = useState<Role>(initialRole ?? "buyer_tenant");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const roleInfo = PUBLIC_ROLES.find((r) => r.value === role);

  const rules = [
    { ok: password.length >= 8, label: "8+ characters" },
    { ok: /[A-Z]/.test(password), label: "Uppercase" },
    { ok: /[a-z]/.test(password), label: "Lowercase" },
    { ok: /[0-9]/.test(password), label: "Number" },
  ];

  const clear = (key: string) => {
    if (errors[key]) setErrors((p) => ({ ...p, [key]: "" }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    setErrors({});

    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Full name is required.";
    else if (name.trim().length < 2) errs.name = "Name is too short.";

    if (!email.trim()) errs.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = "Please enter a valid email.";

    if (!password) errs.password = "Password is required.";
    else if (password.length < 8) errs.password = "Minimum 8 characters.";
    else if (!/[A-Z]/.test(password)) errs.password = "Add at least one uppercase letter.";
    else if (!/[a-z]/.test(password)) errs.password = "Add at least one lowercase letter.";
    else if (!/[0-9]/.test(password)) errs.password = "Add at least one number.";

    if (password !== confirmPassword) errs.confirmPassword = "Passwords do not match.";

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim() || undefined,
          password,
          role,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setFormError(data.error || "Registration failed. Please try again.");
        setIsLoading(false);
        return;
      }

      router.push(data.data.redirectTo);
      router.refresh();
    } catch {
      setFormError("Network error. Please check your connection.");
      setIsLoading(false);
    }
  };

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
        <h1 className="mt-7 text-2xl font-extrabold tracking-tight text-white sm:text-[1.75rem]">Create your account</h1>
        <p className="mt-1.5 text-sm text-white/65">
          Already registered?{" "}
          <Link href="/sign-in" className="font-bold text-brand-400 transition-colors duration-200 hover:text-brand-300">
            Sign in
          </Link>
        </p>
      </div>

      {formError && (
        <div role="alert" className="mt-5 border-l-2 border-red-400 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-200">
          {formError}
        </div>
      )}

      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        {/* Role */}
        <fieldset {...rise(ready, 2)}>
          <legend className="mb-1.5 block text-[13px] font-semibold text-white/85">I am a</legend>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-5">
            {ROLE_OPTIONS.map((r) => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  disabled={isLoading}
                  aria-pressed={active}
                  onClick={() => setRole(r.id)}
                  className={`${r.span} relative flex h-[60px] flex-col items-center justify-center gap-1.5 border text-[11px] font-bold transition-all duration-200 active:scale-[0.97] ${
                    active
                      ? "border-brand-500 bg-brand-500/15 text-white"
                      : "border-white/20 bg-black/20 text-white/65 hover:border-white/45 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <FontAwesomeIcon
                    icon={r.icon}
                    className={`h-4 w-4 transition-colors duration-200 ${active ? "text-brand-400" : "text-white/50"}`}
                  />
                  {r.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-0.5 bg-brand-500 transition-opacity duration-200 ${active ? "opacity-100" : "opacity-0"}`}
                  />
                </button>
              );
            })}
          </div>
          {roleInfo && (
            <p className="mt-2 min-h-[2.5rem] text-xs leading-relaxed text-white/60">
              {roleInfo.description}
              {roleInfo.needsReview ? " Our team reviews this account type before it goes live." : ""}
            </p>
          )}
        </fieldset>

        {/* Name + Phone */}
        <div {...rise(ready, 3)} className={`grid gap-4 sm:grid-cols-2 ${rise(ready, 3).className}`}>
          <Field
            id="name"
            label="Full name"
            icon={faUser}
            type="text"
            autoComplete="name"
            disabled={isLoading}
            value={name}
            error={errors.name}
            placeholder="Ali Khan"
            onChange={(e) => { setName(e.target.value); clear("name"); }}
          />
          <Field
            id="phone"
            label={<>Phone <span className="font-normal text-white/40">(optional)</span></>}
            icon={faPhone}
            type="tel"
            autoComplete="tel"
            disabled={isLoading}
            value={phone}
            placeholder="+92 300 1234567"
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>

        {/* Email */}
        <div {...rise(ready, 4)}>
          <Field
            id="email"
            label="Email address"
            icon={faEnvelope}
            type="email"
            autoComplete="email"
            disabled={isLoading}
            value={email}
            error={errors.email}
            placeholder="you@example.com"
            onChange={(e) => { setEmail(e.target.value); clear("email"); }}
          />
        </div>

        {/* Password + Confirm */}
        <div {...rise(ready, 5)} className={`grid gap-4 sm:grid-cols-2 ${rise(ready, 5).className}`}>
          <Field
            id="password"
            label="Password"
            icon={faLock}
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            disabled={isLoading}
            value={password}
            error={errors.password}
            placeholder="Password"
            onChange={(e) => { setPassword(e.target.value); clear("password"); }}
            right={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-white/50 transition-colors duration-200 hover:bg-white/10 hover:text-white"
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="h-4 w-4" />
              </button>
            }
          />
          <Field
            id="confirmPassword"
            label="Confirm password"
            icon={faLock}
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            disabled={isLoading}
            value={confirmPassword}
            error={errors.confirmPassword}
            placeholder="Repeat password"
            onChange={(e) => { setConfirmPassword(e.target.value); clear("confirmPassword"); }}
          />
        </div>

        {/* Password rules: ek line */}
        <ul {...rise(ready, 6)} className={`-mt-1 flex flex-wrap gap-x-4 gap-y-1 ${rise(ready, 6).className}`} aria-label="Password requirements">
          {rules.map((r) => (
            <li
              key={r.label}
              className={`flex items-center gap-1.5 text-xs font-medium transition-colors duration-300 ${r.ok ? "text-emerald-300" : "text-white/40"}`}
            >
              <span className={`h-1.5 w-1.5 transition-colors duration-300 ${r.ok ? "bg-emerald-400" : "bg-white/25"}`} />
              {r.label}
            </li>
          ))}
        </ul>

        <div {...rise(ready, 7)}>
          <button
            type="submit"
            disabled={isLoading}
            className="group flex h-12 w-full items-center justify-center gap-2.5 bg-brand-500 text-sm font-bold text-white transition-all duration-200 hover:bg-brand-600 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-80"
          >
            {isLoading ? (
              <>
                <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Creating account…
              </>
            ) : (
              <>
                Create account
                <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </>
            )}
          </button>
        </div>
      </form>

      <div {...rise(ready, 8)}>
        <p className="mt-5 text-center text-xs leading-relaxed text-white/50">
          By creating an account, you agree to our{" "}
          <Link href="/legal/terms" className="font-semibold text-white/80 underline-offset-2 transition-colors duration-200 hover:text-brand-300 hover:underline">Terms</Link>{" "}
          and{" "}
          <Link href="/legal/privacy" className="font-semibold text-white/80 underline-offset-2 transition-colors duration-200 hover:text-brand-300 hover:underline">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}