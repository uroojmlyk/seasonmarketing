// FILE PATH: features/auth/components/enrolment/EnrolUI.tsx   (REPLACE)
// Sign up form ke parts (naya design):
// - Field: white "pill" jaisa box, halki shadow, naam ANDAR (likhte hi upar chhota). Mobile par chhota (48px).
// - Sahi bharne par green tick.
// - Dropdown: desktop par saaf popover, mobile par neeche se bottom sheet (search ke saath, A to Z, "Other").
// - Multi select (chips), option cards, pills.
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faChevronDown, faCircleCheck, faCircleExclamation, faMagnifyingGlass, faPlus, faXmark } from "@fortawesome/free-solid-svg-icons";

/* ---------------- helpers ---------------- */

function useIsMobile() {
  const [m, setM] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return m;
}

function useOutside(refs: React.RefObject<HTMLElement | null>[], open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (refs.some((r) => r.current?.contains(t))) return;
      close();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, close]);
}

/* ---------------- Section ---------------- */
export function Group({
  title,
  text,
  children,
  action,
  icon,
}: {
  title: string;
  text?: string;
  children: ReactNode;
  action?: ReactNode;
  icon?: IconDefinition;
}) {
  return (
    <section>
      <div className="mb-2.5 flex items-center gap-2.5">
        {icon && (
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ink text-brand-400">
            <FontAwesomeIcon icon={icon} className="h-3 w-3" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="text-[14px] font-bold leading-tight text-ink">{title}</h3>
          {text && <p className="text-[12px] leading-snug text-neutral-600">{text}</p>}
        </div>
        {action}
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3">{children}</div>
    </section>
  );
}

/* ---------------- Field wrapper (label context) ---------------- */
type FieldCtx = { label: string; optional?: boolean; badge?: ReactNode };
const FieldContext = createContext<FieldCtx | null>(null);
const useField = () => useContext(FieldContext);

export function F({
  id,
  label,
  optional,
  error,
  hint,
  wide,
  children,
  badge,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  hint?: ReactNode;
  wide?: boolean;
  children: ReactNode;
  badge?: ReactNode;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <FieldContext.Provider value={{ label, optional, badge }}>{children}</FieldContext.Provider>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 flex items-start gap-1.5 px-1 text-[12px] font-medium text-red-600">
          <FontAwesomeIcon icon={faCircleExclamation} className="mt-[2px] h-3 w-3 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1 px-1 text-[11.5px] leading-snug text-neutral-500">{hint}</p>
      ) : null}
    </div>
  );
}

function FloatLabel({ htmlFor, up, withIcon, dim }: { htmlFor: string; up: boolean; withIcon?: boolean; dim?: boolean }) {
  const ctx = useField();
  if (!ctx) return null;
  return (
    <label
      htmlFor={htmlFor}
      className={`pointer-events-none absolute z-[1] flex max-w-[calc(100%-3.25rem)] items-center gap-1.5 transition-all duration-200 ease-out ${withIcon ? "left-10" : "left-3.5"} ${
        up ? "top-[7px] text-[10.5px] font-semibold tracking-wide text-neutral-500" : `top-1/2 -translate-y-1/2 text-[14px] sm:text-[14.5px] ${dim ? "text-neutral-400" : "text-neutral-500"}`
      }`}
    >
      <span className="truncate">
        {ctx.label}
        {ctx.optional && <span className="font-normal text-neutral-400"> (optional)</span>}
      </span>
      {up && ctx.badge}
    </label>
  );
}

/** Field box: white, halki shadow, focus par orange ring */
export const boxCls = (error?: string | boolean, open?: boolean) =>
  `h-12 w-full rounded-xl bg-white text-[14.5px] font-medium text-ink outline-none ring-1 transition-[box-shadow,background-color] duration-200 placeholder:font-normal placeholder:text-neutral-400 disabled:cursor-not-allowed disabled:bg-white/60 disabled:text-neutral-500 sm:h-[52px] sm:text-[15px] ${
    error
      ? "ring-red-400 shadow-[0_0_0_3px_rgba(239,68,68,0.12)]"
      : open
        ? "ring-2 ring-brand-500 shadow-[0_0_0_4px_rgba(255,106,0,0.12)]"
        : "shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-black/[0.08] hover:ring-black/20 focus:ring-2 focus:ring-brand-500 focus:shadow-[0_0_0_4px_rgba(255,106,0,0.12)]"
  }`;

type InProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & {
  id: string;
  value: string;
  onValue: (v: string) => void;
  error?: string;
  icon?: IconDefinition;
  suffix?: ReactNode;
  ok?: boolean;
};

export function In({ id, value, onValue, error, icon, suffix, ok, className = "", placeholder, type, ...rest }: InProps) {
  const [focus, setFocus] = useState(false);
  const labelled = !!useField();
  const up = !labelled || focus || !!value || type === "date";
  const showOk = ok && !error && !!value;
  return (
    <div className="relative">
      {icon && (
        <FontAwesomeIcon
          icon={icon}
          className={`pointer-events-none absolute left-3.5 top-1/2 z-[1] h-3.5 w-3.5 -translate-y-1/2 transition-colors ${focus ? "text-brand-500" : "text-neutral-400"}`}
        />
      )}
      <FloatLabel htmlFor={id} up={up} withIcon={!!icon} dim={rest.disabled} />
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onValue(e.target.value)}
        onFocus={(e) => {
          setFocus(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocus(false);
          rest.onBlur?.(e);
        }}
        placeholder={labelled ? (focus ? placeholder : "") : placeholder}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${boxCls(error)} ${labelled ? "pb-1 pt-[18px]" : ""} ${icon ? "pl-10" : "pl-3.5"} ${suffix || showOk ? "pr-11" : "pr-3.5"} ${className}`}
        {...rest}
      />
      {showOk && !suffix && <FontAwesomeIcon icon={faCircleCheck} className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500" />}
      {suffix && <span className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center">{suffix}</span>}
    </div>
  );
}

/* ---------------- Popup: desktop popover / mobile bottom sheet ---------------- */

function Popup({
  open,
  onClose,
  title,
  anchor,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  anchor: React.RefObject<HTMLDivElement | null>;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const mobile = useIsMobile();
  const sheet = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useOutside([anchor, sheet], open, onClose);

  useEffect(() => {
    if (!open || !mobile) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, mobile]);

  if (mobile) {
    if (!open || !mounted) return null;
    return createPortal(
      <div className="fixed inset-0 z-[200]" role="dialog" aria-label={title}>
        <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" />
        <div ref={sheet} className="absolute inset-x-0 bottom-0 flex max-h-[82dvh] flex-col rounded-t-3xl bg-white text-ink shadow-2xl">
          <span aria-hidden="true" className="mx-auto mt-2 h-1 w-10 rounded-full bg-neutral-300" />
          <div className="flex items-center justify-between px-4 pb-2 pt-2">
            <p className="text-[15px] font-bold">{title}</p>
            <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100">
              <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
            </button>
          </div>
          {children}
          {footer}
          <div className="pb-[env(safe-area-inset-bottom)]" />
        </div>
      </div>,
      document.body
    );
  }

  return (
    <div
      ref={sheet}
      className={`absolute inset-x-0 top-[calc(100%+6px)] z-50 origin-top overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_-18px_rgba(0,0,0,0.35)] ring-1 ring-black/[0.08] transition duration-150 ${
        open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
      }`}
    >
      {children}
      {footer}
    </div>
  );
}

function SearchBox({ value, onChange, placeholder, autoFocus, onEnter }: { value: string; onChange: (v: string) => void; placeholder: string; autoFocus?: boolean; onEnter?: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (autoFocus) setTimeout(() => ref.current?.focus(), 40);
  }, [autoFocus]);
  return (
    <div className="border-b border-neutral-100 px-3 pb-2.5 pt-1 sm:p-2.5">
      <div className="relative">
        <FontAwesomeIcon icon={faMagnifyingGlass} className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
        <input
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && onEnter) {
              e.preventDefault();
              onEnter();
            }
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          className="h-11 w-full rounded-xl bg-neutral-100 pl-9 pr-3 text-[15px] font-medium text-ink outline-none placeholder:font-normal placeholder:text-neutral-500 focus:bg-white focus:ring-2 focus:ring-brand-500/40 sm:h-10 sm:text-sm"
        />
      </div>
    </div>
  );
}

/* ---------------- Dropdown (single) ---------------- */

export const OTHER = "Other";

export function Dropdown({
  id,
  value,
  onChange,
  options,
  placeholder = "Select",
  error,
  disabled,
  allowOther,
  withOtherOption,
  icon,
  emptyText = "No match",
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  /** Pehle se A to Z sorted */
  options: readonly string[];
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  /** Search box me likha hua bhi chun sakte hain */
  allowOther?: boolean;
  /** List ke aakhir me "Other" */
  withOtherOption?: boolean;
  icon?: IconDefinition;
  emptyText?: string;
}) {
  const ctx = useField();
  const labelled = !!ctx;
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();
  const all = useMemo(() => (withOtherOption && !options.includes(OTHER) ? [...options, OTHER] : [...options]), [options, withOtherOption]);
  const searchable = all.length > 7 || !!allowOther;

  const close = () => {
    setOpen(false);
    setQ("");
  };

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? all.filter((o) => o.toLowerCase().includes(s)) : all;
  }, [all, q]);
  const custom = allowOther && q.trim() && !all.some((o) => o.toLowerCase() === q.trim().toLowerCase()) ? q.trim() : "";
  const items = custom ? [...filtered, custom] : filtered;

  useEffect(() => {
    if (open) setActive(Math.max(0, filtered.indexOf(value)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const pick = (v: string) => {
    onChange(v);
    close();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      else setActive((a) => Math.min(items.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (items[active]) pick(items[active]);
    } else if (e.key === "Escape") close();
  };

  return (
    <div ref={wrap} className="relative" onKeyDown={onKey}>
      {labelled && <FloatLabel htmlFor={id} up={!!value} withIcon={!!icon} dim={disabled} />}
      <button
        id={id}
        type="button"
        disabled={disabled}
        title={disabled ? placeholder : undefined}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={!!error}
        onClick={() => (open ? close() : setOpen(true))}
        className={`${boxCls(error, open)} flex items-center gap-2.5 px-3.5 text-left ${labelled ? "pb-1 pt-[18px]" : ""}`}
      >
        {icon && <FontAwesomeIcon icon={icon} className="h-3.5 w-3.5 shrink-0 text-neutral-400" />}
        <span className={`min-w-0 flex-1 truncate ${value ? "" : labelled ? "invisible" : "font-normal text-neutral-400"}`}>{value || placeholder}</span>
        {value && !error && <FontAwesomeIcon icon={faCircleCheck} className="h-4 w-4 shrink-0 text-emerald-500" />}
        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors ${open ? "bg-brand-500 text-white" : "bg-neutral-100 text-neutral-600"}`}>
          <FontAwesomeIcon icon={faChevronDown} className={`h-2.5 w-2.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </span>
      </button>

      <Popup open={open} onClose={close} title={ctx?.label ?? placeholder} anchor={wrap}>
        {searchable && (
          <SearchBox
            value={q}
            onChange={(v) => {
              setQ(v);
              setActive(0);
            }}
            placeholder={allowOther ? "Search or type your own" : "Search"}
            autoFocus={open}
            onEnter={() => items[active] && pick(items[active])}
          />
        )}
        <ul ref={listRef} id={listId} role="listbox" className="max-h-[52dvh] overflow-y-auto overscroll-contain p-1.5 sm:max-h-64">
          {items.length === 0 && <li className="px-3 py-3 text-sm text-neutral-500">{emptyText}</li>}
          {items.map((o, i) => {
            const sel = o === value;
            const isCustom = custom && i === items.length - 1;
            return (
              <li
                key={`${o}-${i}`}
                data-i={i}
                role="option"
                aria-selected={sel}
                onPointerEnter={() => setActive(i)}
                onClick={() => pick(o)}
                className={`relative flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-3 text-[15px] transition-colors sm:py-2.5 sm:text-[14.5px] ${
                  sel ? "bg-brand-50 font-semibold text-brand-800" : i === active ? "bg-neutral-100 text-ink" : "text-neutral-800"
                }`}
              >
                <span className="truncate">
                  {isCustom ? (
                    <span className="font-semibold text-brand-700">
                      <FontAwesomeIcon icon={faPlus} className="mr-2 h-3 w-3" />
                      Use &ldquo;{o}&rdquo;
                    </span>
                  ) : o === OTHER && withOtherOption ? (
                    <span>Other (type your own)</span>
                  ) : (
                    o
                  )}
                </span>
                {sel && <FontAwesomeIcon icon={faCheck} className="h-3.5 w-3.5 shrink-0 text-brand-600" />}
              </li>
            );
          })}
        </ul>
      </Popup>
    </div>
  );
}

/* ---------------- Multi select (chips + search) ---------------- */

export function MultiSelect({
  id,
  values,
  onChange,
  options,
  placeholder = "Select",
  allowOther,
  max = 40,
  groups,
  error,
  emptyText,
}: {
  id: string;
  values: string[];
  onChange: (v: string[]) => void;
  options: readonly string[];
  placeholder?: string;
  allowOther?: boolean;
  max?: number;
  /** City wise list */
  groups?: { label: string; options: string[] }[];
  error?: string;
  emptyText?: string;
}) {
  const ctx = useField();
  const labelled = !!ctx;
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const wrap = useRef<HTMLDivElement>(null);
  const close = () => {
    setOpen(false);
    setQ("");
  };

  const s = q.trim().toLowerCase();
  const sections = groups ?? [{ label: "", options: [...options] }];
  const shown = sections.map((g) => ({ ...g, options: s ? g.options.filter((o) => o.toLowerCase().includes(s)) : g.options })).filter((g) => g.options.length);
  const all = sections.flatMap((g) => g.options);
  const custom = allowOther && q.trim() && !all.some((o) => o.toLowerCase() === s) && !values.includes(q.trim()) ? q.trim() : "";

  const toggle = (v: string) => {
    if (values.includes(v)) onChange(values.filter((x) => x !== v));
    else if (values.length < max) onChange([...values, v]);
  };

  return (
    <div ref={wrap} className="relative">
      <div
        id={id}
        role="button"
        tabIndex={0}
        aria-expanded={open}
        aria-invalid={!!error}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
          }
          if (e.key === "Escape") close();
        }}
        className={`${boxCls(error, open)} flex h-auto min-h-12 cursor-pointer flex-wrap items-center gap-1.5 pl-2.5 pr-11 sm:min-h-[52px] ${labelled && values.length ? "pb-2 pt-[22px]" : "py-2"}`}
      >
        {labelled ? (
          <FloatLabel htmlFor={id} up={values.length > 0} />
        ) : (
          values.length === 0 && <span className="px-1 font-normal text-neutral-400">{placeholder}</span>
        )}
        {values.map((v) => (
          <span key={v} className="relative z-[2] inline-flex h-7 items-center gap-1 rounded-lg bg-ink pl-2.5 pr-1 text-[12.5px] font-semibold text-white">
            {v}
            <button
              type="button"
              aria-label={`Remove ${v}`}
              onClick={(e) => {
                e.stopPropagation();
                toggle(v);
              }}
              className="flex h-5 w-5 items-center justify-center rounded-md text-white/70 hover:bg-white/15 hover:text-white"
            >
              <FontAwesomeIcon icon={faXmark} className="h-2.5 w-2.5" />
            </button>
          </span>
        ))}
        <span
          className={`absolute right-3.5 top-3 flex h-6 w-6 items-center justify-center rounded-md transition-colors sm:top-[14px] ${open ? "bg-brand-500 text-white" : "bg-neutral-100 text-neutral-600"}`}
        >
          <FontAwesomeIcon icon={faChevronDown} className={`h-2.5 w-2.5 transition-transform ${open ? "rotate-180" : ""}`} />
        </span>
      </div>

      <Popup
        open={open}
        onClose={close}
        title={ctx?.label ?? placeholder}
        anchor={wrap}
        footer={
          <div className="flex items-center justify-between border-t border-neutral-100 px-3 py-2.5">
            <span className="text-[13px] font-medium text-neutral-600">{values.length} selected</span>
            <button type="button" onClick={close} className="h-10 rounded-xl bg-ink px-5 text-sm font-semibold text-white hover:bg-neutral-800 sm:h-9">
              Done
            </button>
          </div>
        }
      >
        <SearchBox
          value={q}
          onChange={setQ}
          placeholder={allowOther ? "Search or add your own" : "Search"}
          autoFocus={open}
          onEnter={() => {
            if (custom) {
              toggle(custom);
              setQ("");
            } else if (shown[0]?.options[0]) {
              toggle(shown[0].options[0]);
              setQ("");
            }
          }}
        />
        <div className="max-h-[50dvh] overflow-y-auto overscroll-contain p-1.5 sm:max-h-64">
          {shown.length === 0 && !custom && <p className="px-3 py-3 text-sm text-neutral-500">{emptyText ?? (allowOther ? "Type to add your own" : "No match")}</p>}
          {shown.map((g) => (
            <div key={g.label || "all"}>
              {g.label && <p className="sticky top-0 z-[1] bg-white px-3 pb-1 pt-2.5 text-[11px] font-bold uppercase tracking-[0.08em] text-neutral-500">{g.label}</p>}
              {g.options.map((o) => {
                const on = values.includes(o);
                return (
                  <button
                    key={`${g.label}-${o}`}
                    type="button"
                    onClick={() => toggle(o)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[15px] transition-colors hover:bg-neutral-100 sm:py-2.5 sm:text-[14.5px] ${on ? "bg-brand-50 font-semibold text-brand-800" : "text-neutral-800"}`}
                  >
                    <span
                      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                        on ? "border-brand-500 bg-brand-500 text-white" : "border-neutral-300 bg-white"
                      }`}
                    >
                      {on && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />}
                    </span>
                    {o}
                  </button>
                );
              })}
            </div>
          ))}
          {custom && (
            <button
              type="button"
              onClick={() => {
                toggle(custom);
                setQ("");
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-3 text-left text-[15px] font-semibold text-brand-700 hover:bg-brand-50 sm:py-2.5 sm:text-[14.5px]"
            >
              <FontAwesomeIcon icon={faPlus} className="h-3 w-3" />
              Add &ldquo;{custom}&rdquo;
            </button>
          )}
        </div>
      </Popup>
    </div>
  );
}

/* ---------------- Option card ---------------- */
export function OptionCard({
  checked,
  onChange,
  title,
  text,
  icon,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  title: string;
  text?: string;
  icon?: IconDefinition;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`group flex items-center gap-2.5 rounded-xl bg-white px-3 py-2.5 text-left ring-1 transition-all duration-200 ${
        checked ? "ring-2 ring-brand-500 shadow-[0_0_0_4px_rgba(255,106,0,0.1)]" : "shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-black/[0.08] hover:-translate-y-px hover:ring-black/20"
      }`}
    >
      {icon && (
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${checked ? "bg-brand-500 text-white" : "bg-neutral-100 text-neutral-700 group-hover:bg-ink group-hover:text-brand-400"}`}>
          <FontAwesomeIcon icon={icon} className="h-3.5 w-3.5" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-bold leading-tight text-ink sm:text-sm">{title}</span>
        {text && <span className="mt-0.5 block text-[11.5px] leading-tight text-neutral-600">{text}</span>}
      </span>
      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${checked ? "border-brand-500 bg-brand-500 text-white" : "border-neutral-300 bg-white"}`}>
        {checked && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5" />}
      </span>
    </button>
  );
}

/* ---------------- Pill toggle ---------------- */
export function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold ring-1 transition-all duration-150 sm:h-9 sm:px-3.5 sm:text-[13px] ${
        on ? "bg-ink text-white ring-ink" : "bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-black/[0.1] hover:ring-ink"
      }`}
    >
      {on && <FontAwesomeIcon icon={faCheck} className="h-2.5 w-2.5 text-brand-400" />}
      {children}
    </button>
  );
}