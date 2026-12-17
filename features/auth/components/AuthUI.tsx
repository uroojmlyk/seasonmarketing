// FILE PATH: features/auth/components/AuthUI.tsx   (REPLACE)
// Sign in, sign up aur password reset ke liye ek jaisa design (naya sign up form jaisa):
// Card: left side solid black panel (orange glow), right side halka garam grey (white nahi), white fields.
// Har form isi file ke inputs / buttons use karta hai, taake spacing aur fonts har jagah same rahein.
"use client";

import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faCircleCheck,
  faCircleExclamation,
  faCircleInfo,
  faCloudArrowUp,
  faEye,
  faEyeSlash,
  faFilePdf,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";

/* ---------- Heading ---------- */

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: ReactNode }) {
  return (
    <div>
      <h1 className="text-[1.5rem] font-bold leading-tight tracking-tight text-ink sm:text-[1.65rem]">{title}</h1>
      {subtitle && <p className="mt-2 text-[15px] leading-relaxed text-neutral-600">{subtitle}</p>}
    </div>
  );
}

/* ---------- Card: left dark glass + right white form ---------- */

/** Title ka khaas hissa: serif italic, orange (jaise "the right property") */
export function Accent({ children }: { children: ReactNode }) {
  return <em className="font-serif font-normal italic text-brand-500">{children}</em>;
}

export function AuthCard({
  eyebrow,
  title,
  text,
  aside,
  wide,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  text?: ReactNode;
  /** Left panel me title ke neeche (jaise steps ki list) */
  aside?: ReactNode;
  /** Sign up jaisa lamba form */
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`mx-auto w-full overflow-hidden rounded-3xl shadow-[0_30px_80px_-24px_rgba(0,0,0,0.6)] lg:grid ${
        wide ? "max-w-[1180px] lg:grid-cols-[320px_minmax(0,1fr)]" : "max-w-[980px] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)]"
      }`}
    >
      {/* Mobile: chhote cards (sign in, forgot password) me kaala panel nahi, form seedha upar se shuru. Lambe form (wide) me steps ke liye rehta hai. */}
      <aside className={`relative overflow-hidden bg-ink px-5 py-5 text-white sm:block sm:px-8 sm:py-7 lg:px-10 lg:py-11 ${wide ? "" : "hidden"}`}>
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 hidden h-56 w-56 rounded-full border-[28px] border-white/[0.04] lg:block" />
        <div className="relative lg:sticky lg:top-8">
          {eyebrow && <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-brand-400">{eyebrow}</p>}
          <h2 className="mt-2 font-display text-[1.6rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.1rem] lg:mt-3 lg:text-[2.5rem]">{title}</h2>
          {text && <p className="mt-3 hidden max-w-sm text-[15px] leading-relaxed text-white/75 sm:block">{text}</p>}
          {aside && <div className="mt-5 lg:mt-8">{aside}</div>}
        </div>
      </aside>
      <div className="bg-[#eeece7] px-4 py-5 text-ink sm:px-9 sm:py-9 lg:px-11 lg:py-11">{children}</div>
    </div>
  );
}

/* ---------- Textarea ---------- */

export function TextArea({
  id,
  value,
  onValue,
  error,
  rows = 4,
  maxLength,
  placeholder,
}: {
  id: string;
  value: string;
  onValue: (v: string) => void;
  error?: string;
  rows?: number;
  maxLength?: number;
  placeholder?: string;
}) {
  return (
    <div>
      <textarea
        id={id}
        rows={rows}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => onValue(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${inputCls(error)} h-auto resize-y py-3 leading-relaxed`}
      />
      {maxLength && <p className="mt-1 text-right text-xs text-neutral-400">{value.length}/{maxLength}</p>}
    </div>
  );
}

/* ---------- Chips (ek se zyada choose) ---------- */

export function ChipGroup({
  label,
  options,
  value,
  onChange,
  optional = true,
  hint,
}: {
  label: string;
  options: readonly { value: string; label: string }[];
  value: string[];
  onChange: (v: string[]) => void;
  optional?: boolean;
  hint?: string;
}) {
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <fieldset className="sm:col-span-2">
      <legend className="mb-2 text-sm font-semibold text-neutral-800">
        {label}
        {optional && <span className="ml-1.5 text-[13px] font-normal text-neutral-500">(tick all that apply)</span>}
      </legend>
      {hint && <p className="-mt-1 mb-2.5 text-[13px] text-neutral-500">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o.value);
          return (
            <label
              key={o.value}
              className={`inline-flex cursor-pointer select-none items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-500/20 ${
                on ? "border-ink bg-ink text-white" : "border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400"
              }`}
            >
              <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(o.value)} />
              {on && <FontAwesomeIcon icon={faCheck} className="h-3 w-3 text-brand-400" />}
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ---------- File picker (photo / CNIC / documents) ---------- */

export const FILE_MAX_BYTES = 4 * 1024 * 1024;

function FileThumb({ file, onRemove }: { file: File; onRemove: () => void }) {
  const isPdf = file.type === "application/pdf";
  const [src, setSrc] = useState("");
  // Preview link effect me banta hai (StrictMode me bhi sahi), aur hatne par free hota hai
  useEffect(() => {
    if (isPdf) return;
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file, isPdf]);
  return (
    <li className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-2 pr-3">
      {isPdf ? (
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-red-50 text-red-600">
          <FontAwesomeIcon icon={faFilePdf} className="h-5 w-5" />
        </span>
      ) : src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-12 w-12 shrink-0 rounded-md object-cover" />
      ) : (
        <span className="h-12 w-12 shrink-0 rounded-md bg-neutral-200" />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-ink">{file.name}</p>
        <p className="text-xs text-neutral-500">{file.size < 1024 * 1024 ? `${Math.max(1, Math.round(file.size / 1024))} KB` : `${(file.size / 1024 / 1024).toFixed(1)} MB`}</p>
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${file.name}`}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-neutral-500 hover:bg-white hover:text-red-600"
      >
        <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
      </button>
    </li>
  );
}

export function FilePicker({
  id,
  label,
  hint,
  files,
  onFiles,
  max = 1,
  pdf = false,
  required,
  error,
  wide,
}: {
  id: string;
  label: string;
  hint?: string;
  files: File[];
  onFiles: (f: File[]) => void;
  max?: number;
  pdf?: boolean;
  required?: boolean;
  error?: string;
  wide?: boolean;
}) {
  const [localError, setLocalError] = useState("");
  const accept = pdf ? "image/jpeg,image/png,image/webp,application/pdf" : "image/jpeg,image/png,image/webp";
  const full = files.length >= max;

  const add = (list: FileList | null) => {
    if (!list) return;
    setLocalError("");
    const next = [...files];
    for (const f of Array.from(list)) {
      const okType = accept.split(",").includes(f.type);
      if (!okType) {
        setLocalError(pdf ? "Only JPG, PNG, WebP or PDF files." : "Only JPG, PNG or WebP images.");
        continue;
      }
      // Images upload se pehle chhoti hoti hain; PDF ka size wahi rehta hai
      if (f.type === "application/pdf" && f.size > FILE_MAX_BYTES) {
        setLocalError("PDF must be 4MB or smaller.");
        continue;
      }
      if (f.size > 20 * 1024 * 1024) {
        setLocalError("This file is too large.");
        continue;
      }
      if (next.length < max) next.push(f);
    }
    onFiles(next);
  };

  const shownError = error || localError;

  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <p className="mb-1.5 text-sm font-semibold text-neutral-800">
        {label}
        {required === false && <span className="ml-1.5 text-[13px] font-normal text-neutral-500">(optional)</span>}
      </p>
      {!full && (
        <label
          htmlFor={id}
          className={`flex cursor-pointer items-center gap-3.5 rounded-lg border-2 border-dashed px-4 py-3.5 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-500/20 ${
            shownError ? "border-red-400 bg-red-50/40" : "border-neutral-300 bg-white hover:border-brand-500 hover:bg-brand-50/40"
          }`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            add(e.dataTransfer.files);
          }}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-600">
            <FontAwesomeIcon icon={faCloudArrowUp} className="h-4 w-4" />
          </span>
          <span className="min-w-0 text-sm">
            <span className="font-semibold text-ink">{files.length ? "Add another file" : "Choose file"}</span>
            <span className="text-neutral-500"> or drag it here</span>
            <span className="block text-[13px] text-neutral-500">{hint ?? (pdf ? "JPG, PNG or PDF" : "JPG or PNG")}{max > 1 ? `, up to ${max} files` : ""}</span>
          </span>
          <input
            id={id}
            type="file"
            accept={accept}
            multiple={max > 1}
            className="sr-only"
            aria-invalid={!!shownError}
            onChange={(e) => {
              add(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      )}
      {files.length > 0 && (
        <ul className={`space-y-2 ${full ? "" : "mt-2"}`}>
          {files.map((f, i) => (
            <FileThumb key={`${f.name}-${f.size}-${i}`} file={f} onRemove={() => onFiles(files.filter((_, j) => j !== i))} />
          ))}
        </ul>
      )}
      {shownError && (
        <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-[13px] font-medium text-red-600">
          <FontAwesomeIcon icon={faCircleExclamation} className="mt-[3px] h-3 w-3 shrink-0" />
          {shownError}
        </p>
      )}
    </div>
  );
}

/** Photo ko 1600px tak chhota karke JPEG (upload tez, 4MB limit se neeche) */
export async function shrinkImage(file: File, maxSide = 1600, quality = 0.85): Promise<File> {
  if (!file.type.startsWith("image/") || typeof document === "undefined") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

/** Ek document upload (account banne ke baad / profile se) */
export async function uploadDocument(kind: string, file: File): Promise<{ ok: boolean; error?: string }> {
  try {
    const small = await shrinkImage(file);
    const form = new FormData();
    form.append("kind", kind);
    form.append("file", small);
    const res = await fetch("/api/account/documents", { method: "POST", body: form });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.success) return { ok: false, error: json?.error ?? "Upload failed" };
    return { ok: true };
  } catch {
    return { ok: false, error: "Network error" };
  }
}

/* ---------- Field wrapper ---------- */

export function Field({
  id,
  label,
  required,
  hint,
  error,
  wide,
  aside,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  wide?: boolean;
  /** label ke right side (jaise "Forgot password?") */
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-neutral-800">
          {label}
          {required === false && <span className="ml-1.5 text-[13px] font-normal text-neutral-500">(optional)</span>}
        </label>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 flex items-start gap-1.5 text-[13px] font-medium text-red-600">
          <FontAwesomeIcon icon={faCircleExclamation} className="mt-[3px] h-3 w-3 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[13px] leading-relaxed text-neutral-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/* ---------- Inputs ---------- */

export const inputCls = (error?: string | boolean) =>
  `h-12 w-full rounded-xl border-0 bg-white px-3.5 text-[15px] font-medium text-ink outline-none ring-1 transition-[box-shadow] duration-200 placeholder:font-normal placeholder:text-neutral-400 disabled:cursor-not-allowed disabled:bg-white/60 disabled:text-neutral-500 sm:h-[52px] ${
    error
      ? "ring-red-400 shadow-[0_0_0_3px_rgba(239,68,68,0.12)]"
      : "shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-black/[0.08] hover:ring-black/20 focus:ring-2 focus:ring-brand-500 focus:shadow-[0_0_0_4px_rgba(255,106,0,0.12)]"
  }`;

type TextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & {
  id: string;
  value: string;
  onValue: (v: string) => void;
  error?: string;
  hasHint?: boolean;
  /** React 19: ref seedha prop ke taur par input tak jata hai */
  ref?: React.Ref<HTMLInputElement>;
};

export function TextInput({ id, value, onValue, error, hasHint, className, ...rest }: TextInputProps) {
  return (
    <input
      id={id}
      value={value}
      onChange={(e) => onValue(e.target.value)}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-error` : hasHint ? `${id}-hint` : undefined}
      className={`${inputCls(error)} ${className ?? ""}`}
      {...rest}
    />
  );
}

export function SelectInput({
  id,
  value,
  onValue,
  options,
  error,
  placeholder = "Select",
  ...rest
}: Omit<SelectHTMLAttributes<HTMLSelectElement>, "onChange" | "value"> & {
  id: string;
  value: string;
  onValue: (v: string) => void;
  options: readonly { value: string; label: string }[];
  error?: string;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(e) => onValue(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${inputCls(error)} appearance-none pr-10 ${value ? "" : "text-neutral-400"}`}
        {...rest}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value} className="text-ink">
            {o.label}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500"
        fill="currentColor"
      >
        <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z" />
      </svg>
    </div>
  );
}

export function PasswordInput({
  id,
  value,
  onValue,
  error,
  autoComplete = "current-password",
  placeholder,
}: {
  id: string;
  value: string;
  onValue: (v: string) => void;
  error?: string;
  autoComplete?: string;
  placeholder?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <TextInput
        id={id}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        value={value}
        onValue={onValue}
        error={error}
        maxLength={128}
        placeholder={placeholder}
        className="pr-12!"
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100 hover:text-ink"
      >
        <FontAwesomeIcon icon={show ? faEyeSlash : faEye} className="h-4 w-4" />
      </button>
    </div>
  );
}

/** Password ke 4 rules, saath saath green hote hain */
export function PasswordRules({ password }: { password: string }) {
  const rules = [
    { ok: password.length >= 8, label: "At least 8 characters" },
    { ok: /[A-Z]/.test(password), label: "One uppercase letter" },
    { ok: /[a-z]/.test(password), label: "One lowercase letter" },
    { ok: /[0-9]/.test(password), label: "One number" },
  ];
  return (
    <ul className="grid grid-cols-1 gap-x-4 gap-y-1.5 min-[420px]:grid-cols-2">
      {rules.map((r) => (
        <li key={r.label} className={`flex items-center gap-2 text-[13px] ${r.ok ? "text-emerald-700" : "text-neutral-500"}`}>
          <span
            className={`flex h-4 w-4 items-center justify-center rounded-full ${r.ok ? "bg-emerald-600 text-white" : "border border-neutral-300"}`}
          >
            {r.ok && <FontAwesomeIcon icon={faCheck} className="h-2 w-2" />}
          </span>
          {r.label}
        </li>
      ))}
    </ul>
  );
}

export const passwordOk = (p: string) => p.length >= 8 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /[0-9]/.test(p);

/* ---------- Checkbox ---------- */

export function Checkbox({
  id,
  checked,
  onChange,
  error,
  children,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-neutral-700">
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span
          aria-hidden="true"
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-brand-500/20 ${
            checked ? "border-brand-500 bg-brand-500 text-white" : error ? "border-red-500 bg-white" : "border-neutral-400 bg-white"
          }`}
        >
          {checked && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />}
        </span>
        <span>{children}</span>
      </label>
      {error && (
        <p role="alert" className="mt-1 pl-8 text-[13px] font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

/* ---------- Buttons ---------- */

export function Spinner({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent ${className}`} />;
}

export function PrimaryButton({
  children,
  loading,
  loadingText,
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; loadingText?: string }) {
  return (
    <button
      {...rest}
      disabled={loading || rest.disabled}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-[15px] font-bold text-white shadow-lg shadow-brand-500/25 transition-all hover:-translate-y-px hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/30 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {loading ? (
        <>
          <Spinner />
          {loadingText ?? children}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export function SecondaryButton({ children, className = "", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white px-5 text-[15px] font-semibold text-ink transition-colors hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-neutral-300/60 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {children}
    </button>
  );
}

/* ---------- Alerts ---------- */

export function Alert({ tone = "error", children }: { tone?: "error" | "success" | "info"; children: ReactNode }) {
  const styles = {
    error: { box: "border-red-200 bg-red-50 text-red-800", icon: faCircleExclamation },
    success: { box: "border-emerald-200 bg-emerald-50 text-emerald-800", icon: faCircleCheck },
    info: { box: "border-sky-200 bg-sky-50 text-sky-900", icon: faCircleInfo },
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm leading-relaxed ${styles.box}`}>
      <FontAwesomeIcon icon={styles.icon} className="mt-[3px] h-4 w-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/* ---------- OTP boxes ---------- */

export function OtpInput({
  value,
  onChange,
  length = 6,
  disabled,
  invalid,
  idPrefix = "otp",
  autoFocus,
}: {
  value: string;
  onChange: (v: string) => void;
  length?: number;
  disabled?: boolean;
  invalid?: boolean;
  idPrefix?: string;
  autoFocus?: boolean;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  const focus = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  const setAt = (i: number, d: string) => {
    const arr = digits.slice();
    arr[i] = d;
    onChange(arr.join("").slice(0, length));
  };

  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      e.preventDefault();
      setAt(i - 1, "");
      focus(i - 1);
    } else if (e.key === "ArrowLeft") focus(i - 1);
    else if (e.key === "ArrowRight") focus(i + 1);
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!text) return;
    e.preventDefault();
    onChange(text);
    focus(text.length);
  };

  return (
    <div className="flex gap-2 sm:gap-2.5" role="group" aria-label={`${length} digit code`}>
      {digits.map((d, i) => (
        <input
          key={i}
          id={i === 0 ? idPrefix : undefined}
          autoFocus={autoFocus && i === 0}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={d}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          aria-label={`Digit ${i + 1}`}
          aria-invalid={invalid}
          onPaste={onPaste}
          onKeyDown={(e) => onKey(i, e)}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "");
            if (!v) return setAt(i, "");
            if (v.length > 1) {
              // autofill ya fast typing: poora code
              onChange((digits.slice(0, i).join("") + v).slice(0, length));
              focus(i + v.length);
              return;
            }
            setAt(i, v);
            focus(i + 1);
          }}
          className={`h-12 w-11 rounded-lg border bg-white text-center text-xl font-semibold text-ink outline-none transition-[border-color,box-shadow] disabled:bg-neutral-50 sm:h-14 sm:w-12 ${
            invalid ? "border-red-500 focus:ring-4 focus:ring-red-500/10" : "border-neutral-300 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
          }`}
        />
      ))}
    </div>
  );
}

/* ---------- WhatsApp icon (brands package ki zaroorat nahi) ---------- */

export function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.04 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.2-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.22 4.25-9.46 9.48-9.46a9.4 9.4 0 0 1 6.7 2.78 9.4 9.4 0 0 1 2.77 6.7c0 5.22-4.25 9.46-9.47 9.46Zm8.06-17.52A11.32 11.32 0 0 0 12.04.64C5.76.64.65 5.75.65 12.03c0 2 .52 3.96 1.52 5.69L.55 23.6l6.03-1.58a11.36 11.36 0 0 0 5.45 1.39h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.18-5.9-3.33-8.05Z" />
    </svg>
  );
}

/** 03001234567 -> 0300 1234567 */
export function formatPkMobile(v: string) {
  const d = v.replace(/\D/g, "");
  return d.length === 11 ? `${d.slice(0, 4)} ${d.slice(4)}` : v;
}