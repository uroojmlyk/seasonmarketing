// FILE PATH: features/properties/components/listing/FormKit.tsx   (NEW)
// Listing form ke khane (PropertyForm.tsx aur LocationPicker.tsx istemal karte hain).
// Har field ka saaf border, bara likha hua text. Options hover par halka uthte hain aur border narangi hota hai.
"use client";

import type { InputHTMLAttributes, ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faCheck, faChevronDown, faMinus, faPlus } from "@fortawesome/free-solid-svg-icons";
import { formatPkr } from "@/lib/formatters/currency";

export const fieldCls = (error?: string | boolean) =>
  `w-full rounded-xl border-[1.5px] bg-white px-4 text-[16px] font-medium text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:font-normal placeholder:text-neutral-500 disabled:cursor-not-allowed disabled:border-neutral-300 disabled:bg-neutral-100 disabled:text-neutral-500 ${
    error ? "border-red-500 ring-4 ring-red-500/10" : "border-neutral-400 hover:border-brand-500 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15"
  }`;

export function Row({ id, label, optional, hint, error, children, className = "" }: { id?: string; label: string; optional?: boolean; hint?: ReactNode; error?: string; children: ReactNode; className?: string }) {
  const head = (
    <>
      {label}
      {optional && <span className="ml-1.5 text-[14px] font-normal text-neutral-600">(optional)</span>}
    </>
  );
  return (
    <div className={className} data-error={error ? "true" : undefined}>
      {id ? (
        <label htmlFor={id} className="mb-2 block text-[15px] font-bold text-ink">
          {head}
        </label>
      ) : (
        <p className="mb-2 text-[15px] font-bold text-ink">{head}</p>
      )}
      {children}
      {error ? (
        <p role="alert" className="mt-2 text-[14px] font-semibold text-red-700">
          {error}
        </p>
      ) : (
        hint && <p className="mt-2 text-[14px] leading-relaxed text-neutral-600">{hint}</p>
      )}
    </div>
  );
}

export function TextField({ id, value, onValue, error, className = "", ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & { id: string; value: string; onValue: (v: string) => void; error?: string }) {
  return <input id={id} value={value} onChange={(e) => onValue(e.target.value)} aria-invalid={!!error} className={`${fieldCls(error)} h-[52px] ${className}`} {...rest} />;
}

export function SelectField({ id, value, onValue, options, placeholder, error, disabled, label }: { id: string; value: string; onValue: (v: string) => void; options: readonly { value: string; label: string }[]; placeholder?: string; error?: string; disabled?: boolean; label?: string }) {
  return (
    <div className="relative">
      <select id={id} aria-label={label} value={value} disabled={disabled} onChange={(e) => onValue(e.target.value)} aria-invalid={!!error} className={`${fieldCls(error)} h-[52px] cursor-pointer appearance-none pr-10`}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <FontAwesomeIcon icon={faChevronDown} className="pointer-events-none absolute right-4 top-1/2 h-3 w-3 -translate-y-1/2 text-neutral-600" />
    </div>
  );
}

/** Ek option chunne wala bara khana */
export function Choice({ on, label, text, icon, onClick, big, className = "" }: { on: boolean; label: string; text?: string; icon?: IconDefinition; onClick: () => void; big?: boolean; className?: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      className={`group relative flex rounded-xl border-[1.5px] text-left outline-none transition-[transform,border-color,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-[0_10px_24px_-14px_rgba(255,106,0,0.75)] focus-visible:ring-4 focus-visible:ring-brand-500/25 active:translate-y-0 ${
        big ? "items-start p-4 sm:p-5" : "items-center px-4 py-3.5"
      } ${on ? "border-brand-500 bg-brand-50 shadow-[inset_0_0_0_1px_var(--color-brand-500)]" : "border-neutral-400 bg-white"} ${className}`}
    >
      <span className={`flex pr-7 ${big ? "flex-col gap-3" : "items-center gap-3"}`}>
        {icon && <FontAwesomeIcon icon={icon} fixedWidth className={`shrink-0 transition-colors ${big ? "!h-7 !w-7 self-start" : "!h-5 !w-5"} ${on ? "text-brand-600" : "text-neutral-700 group-hover:text-brand-600"}`} />}
        <span className="min-w-0">
          <span className={`block font-bold leading-snug text-ink ${big ? "text-[17px]" : "text-[15px]"}`}>{label}</span>
          {text && <span className="mt-0.5 block text-[14px] leading-snug text-neutral-600">{text}</span>}
        </span>
      </span>
      <span
        aria-hidden="true"
        className={`absolute right-3.5 flex h-5 w-5 items-center justify-center rounded-full border-[1.5px] ${big ? "top-4 sm:top-5" : "top-1/2 -translate-y-1/2"} ${on ? "border-brand-500 bg-brand-500 text-white" : "border-neutral-400 group-hover:border-brand-500"}`}
      >
        {on && <FontAwesomeIcon icon={faCheck} className="!h-2.5 !w-2.5" />}
      </span>
    </button>
  );
}

/** Ek se zyada chunne wale (features) */
export function Tick({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      onClick={onClick}
      className={`flex min-h-[48px] items-center gap-3 rounded-xl border-[1.5px] px-3.5 py-2.5 text-left text-[15px] font-semibold text-ink outline-none transition-[border-color,background-color] duration-200 hover:border-brand-500 hover:bg-brand-50 focus-visible:ring-4 focus-visible:ring-brand-500/25 ${on ? "border-brand-500 bg-brand-50" : "border-neutral-400 bg-white"}`}
    >
      <span aria-hidden="true" className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border-[1.5px] ${on ? "border-brand-500 bg-brand-500 text-white" : "border-neutral-500 bg-white"}`}>
        {on && <FontAwesomeIcon icon={faCheck} className="!h-2.5 !w-2.5" />}
      </span>
      {label}
    </button>
  );
}

/** Kamre, washroom: likhne ki zaroorat nahi, sirf + aur - */
export function Counter({ label, value, onValue, max = 20 }: { label: string; value: string; onValue: (v: string) => void; max?: number }) {
  const n = Number(value) || 0;
  const btn = "flex h-11 w-11 items-center justify-center rounded-lg text-ink transition-colors hover:bg-brand-500 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink";
  return (
    <div className="rounded-xl border-[1.5px] border-neutral-400 bg-white p-1.5 transition-colors hover:border-brand-500">
      <p className="px-2.5 pt-1.5 text-[14px] font-semibold text-neutral-700">{label}</p>
      <div className="flex items-center justify-between">
        <button type="button" aria-label={`Less ${label}`} disabled={n <= 0} onClick={() => onValue(n - 1 ? String(n - 1) : "")} className={btn}>
          <FontAwesomeIcon icon={faMinus} className="!h-3.5" />
        </button>
        <span aria-live="polite" className="text-[22px] font-extrabold tabular-nums text-ink">
          {n}
        </span>
        <button type="button" aria-label={`More ${label}`} disabled={n >= max} onClick={() => onValue(String(n + 1))} className={btn}>
          <FontAwesomeIcon icon={faPlus} className="!h-3.5" />
        </button>
      </div>
    </div>
  );
}

/** Raqam: neeche lakh / crore me bhi likhi aati hai taake sifar ki ghalti na ho */
export function MoneyField({ id, value, onValue, error, placeholder, suffix }: { id: string; value: string; onValue: (v: string) => void; error?: string; placeholder?: string; suffix?: string }) {
  const n = Number(value);
  return (
    <div>
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[15px] font-bold text-neutral-600">Rs</span>
        <TextField id={id} inputMode="numeric" value={value ? n.toLocaleString("en-PK") : ""} onValue={(v) => onValue(v.replace(/[^\d]/g, "").slice(0, 12))} placeholder={placeholder} error={error} className="!pl-11 !text-[18px] !font-bold" />
      </div>
      {n > 0 && (
        <p className="mt-2 text-[15px] font-bold text-brand-700">
          {formatPkr(n)}
          {suffix ? ` ${suffix}` : ""}
        </p>
      )}
    </div>
  );
}