// FILE PATH: features/search/components/filters/FilterUI.tsx   (REPLACE)
// Professional custom dropdowns (native <select> ki jagah), poori website ke filters ke liye.
// - Desktop / tablet: field ke neeche saaf popover (portal me, is liye kisi section ke overflow se nahi katta).
// - Mobile: neeche se khulne wali "bottom sheet" (bari, ungli se asaan), "Done" button ke saath.
// - Esc se band, bahar click se band, focus wapas field par, ek waqt me ek hi dropdown khula.
"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { pageZoom } from "@/lib/utils/zoom";
import { createPortal } from "react-dom";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown, faXmark } from "@fortawesome/free-solid-svg-icons";

/* ---------------- ek waqt me ek dropdown ---------------- */
export function useFilterMenus() {
  const [openId, setOpenId] = useState<string | null>(null);
  const bind = useCallback(
    (id: string) => ({
      open: openId === id,
      onOpenChange: (v: boolean) => setOpenId(v ? id : null),
    }),
    [openId]
  );
  return { openId, setOpenId, bind };
}

const useIsMobile = () => {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const on = () => setMobile(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return mobile;
};

/* ---------------- Popover / bottom sheet ---------------- */
export interface FilterPopoverProps {
  label: string;
  /** Chuni hui value ka text (khali ho to placeholder) */
  value?: string;
  placeholder: string;
  icon?: IconDefinition;
  title?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClear?: () => void;
  children: ReactNode;
  /** Popover ki chaurai (desktop) */
  width?: number;
  /** Trigger ka look: "search" (bara location field), "field" (label + value) ya "pill" (chhota filter button) */
  variant?: "search" | "field" | "pill";
  className?: string;
  badge?: number;
  /** Mobile par chhota naam (pill variant) */
  shortLabel?: string;
  /** Wrapper div ki class (jaise mobile par chhupana) */
  wrapperClassName?: string;
  /** "dark": home hero ke andhere (glass) background ke liye trigger ka rang */
  tone?: "light" | "dark";
  /** Sheeshe wale form ke andar (home hero): safed haroof, chhota khana */
  glass?: boolean;
  /** "sm": chhota trigger (home hero). Dropdown ka size wahi rehta hai */
  size?: "md" | "sm";
}

export function FilterPopover({
  label,
  value,
  placeholder,
  icon,
  title,
  open,
  onOpenChange,
  onClear,
  children,
  width = 380,
  variant = "field",
  className = "",
  badge,
  shortLabel,
  wrapperClassName = "",
  tone = "light",
  size = "md",
  glass = false,
}: FilterPopoverProps) {
  const dark = tone === "dark";
  const sm = size === "sm";
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [pos, setPos] = useState<{ top?: number; bottom?: number; left: number; maxH: number; w?: number } | null>(null);
  /** Band hote waqt bhi thori der maujood rehta hai, taake narmi se band ho */
  const [alive, setAlive] = useState(false);
  const mobile = useIsMobile();

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (open) {
      setAlive(true);
      return;
    }
    const t = setTimeout(() => setAlive(false), 220);
    return () => clearTimeout(t);
  }, [open]);

  const place = useCallback(() => {
    const t = triggerRef.current;
    if (!t) return;
    // Bari screens par page zoom hota hai: screen ke pixels ko CSS pixels me badlo
    const z = pageZoom();
    const b = t.getBoundingClientRect();
    const r = { top: b.top / z, bottom: b.bottom / z, left: b.left / z };
    const vw = window.innerWidth / z;
    const vh = window.innerHeight / z;
    // Home hero: list hamesha search ke dabbe ki chaurai me, dabaye hue khane ke bilkul neeche khulti hai.
    // Jagah kam ho to bas utni hi upar sarakti hai jitni zaroori ho, heading ya navbar ko kabhi nahi dhaanpti.
    const form = glass ? t.closest("form")?.getBoundingClientRect() : null;
    if (form) {
      const top0 = form.top / z;
      const room = vh - 12;
      const h = Math.min(panelRef.current?.scrollHeight ?? 300, 340);
      const top = Math.max(top0, Math.min(r.bottom + 6, room - h));
      const next = { top, left: form.left / z, w: form.width / z, maxH: Math.max(220, Math.min(340, room - top)) };
      setPos((o) => (o && o.top === next.top && o.left === next.left && o.w === next.w && o.maxH === next.maxH ? o : next));
      return;
    }
    const w = Math.min(width, vw - 24);
    const left = Math.max(12, Math.min(r.left, vw - w - 12));
    const below = vh - r.bottom - 16;
    const above = r.top - 16;
    // Neeche jagah kam ho to dropdown upar khule
    if (below < 420 && above > below) setPos({ bottom: vh - r.top + 8, left, maxH: above - 8 });
    else setPos({ top: r.bottom + 8, left, maxH: Math.max(260, below - 8) });
  }, [width, glass]);

  useLayoutEffect(() => {
    if (!open || mobile) return;
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    // Andar ki cheezein badlein (Homes / Plots) to jagah dobara naapo
    const ro = glass && panelRef.current ? new ResizeObserver(place) : null;
    if (ro && panelRef.current) ro.observe(panelRef.current);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, mobile, place, glass, alive]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onOpenChange(false);
        triggerRef.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      onOpenChange(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    // Mobile sheet khuli ho to peeche ka page scroll na ho
    if (mobile) document.body.style.overflow = "hidden";
    // Pehla focusable element
    const f = panelRef.current?.querySelector<HTMLElement>("input, button[data-autofocus]");
    if (f && !mobile) setTimeout(() => f.focus(), 30);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      document.body.style.overflow = "";
    };
  }, [open, mobile, onOpenChange]);

  const filled = !!value;

  const trigger =
    variant === "search" ? (
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        aria-label={sm ? `${label}: ${value || placeholder}` : undefined}
        className={`flex w-full min-w-0 items-center text-left ring-1 transition duration-300 ${sm ? "h-11 gap-2.5 rounded-lg px-3" : "h-14 gap-3 rounded-xl px-4"} ${
          dark
            ? `bg-white/[0.07] hover:bg-white/[0.12] ${open ? "ring-brand-500" : "ring-white/15 hover:ring-white/30"}`
            : `bg-neutral-100 hover:bg-neutral-200/70 ${open ? "bg-white ring-brand-500" : "ring-transparent"}`
        } ${className}`}
      >
        {icon && <FontAwesomeIcon icon={icon} className="h-4 w-4 shrink-0 text-brand-500" />}
        <span className="min-w-0 flex-1">
          {!sm && <span className={`block text-[11px] font-bold uppercase leading-none tracking-[0.08em] ${dark ? "text-white/70" : "text-neutral-600"}`}>{label}</span>}
          <span className={`block truncate leading-tight ${sm ? "text-[15px]" : "mt-1 text-base"} ${filled ? `font-semibold ${dark ? "text-white" : "text-ink"}` : `font-medium ${dark ? "text-white/60" : "text-neutral-500"}`}`}>{value || placeholder}</span>
        </span>
        {filled && onClear && (
          <span
            role="button"
            tabIndex={0}
            aria-label={`Clear ${label}`}
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                onClear();
              }
            }}
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${dark ? "bg-white/15 text-white hover:bg-white/25" : "bg-white text-neutral-600 hover:text-ink"}`}
          >
            <FontAwesomeIcon icon={faXmark} className="h-3 w-3" />
          </span>
        )}
      </button>
    ) : variant === "field" ? (
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className={`flex h-full w-full min-w-0 items-center gap-2 text-left ${
          glass ? `min-h-[50px] px-3.5 py-1.5 transition-colors duration-300 hover:bg-white/15 ${open ? "bg-white/20" : ""}` : `min-h-[66px] px-4 py-2.5 transition-colors hover:bg-neutral-100 lg:min-h-[78px] lg:px-5 ${open ? "bg-neutral-100" : ""}`
        } ${className}`}
      >
        <span className="min-w-0 flex-1">
          <span className={`block font-semibold ${glass ? "text-[12px] leading-4 text-white/80" : "text-[13.5px] text-neutral-600"}`}>{label}</span>
          <span className={`block truncate ${glass ? "text-[14.5px] font-semibold leading-5" : "mt-0.5 text-[16px] font-bold"} ${glass ? "text-white" : filled ? "text-ink" : "text-neutral-500"}`}>{value || placeholder}</span>
        </span>
        {!!badge && <span className="rounded bg-brand-500 px-1.5 py-0.5 text-[12px] font-bold leading-none text-white">{badge}</span>}
        <FontAwesomeIcon icon={faChevronDown} className={`h-3 w-3 shrink-0 transition-transform duration-300 ${glass ? "text-white/80" : "text-neutral-500"} ${open ? "rotate-180" : ""}`} />
      </button>
    ) : (
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className={`inline-flex shrink-0 items-center rounded-full border font-semibold transition-colors duration-300 ${sm ? "h-9 gap-1.5 px-3 text-[13px] sm:h-8" : "h-10 gap-2 px-3.5 text-sm sm:h-11 sm:px-4"} ${
          dark
            ? filled || badge
              ? "border-white bg-white text-ink"
              : "border-white/20 bg-white/[0.06] text-white hover:border-white/45 hover:bg-white/[0.12]"
            : filled || badge
              ? "border-brand-500 bg-brand-500 text-white"
              : "border-neutral-300 bg-white text-ink hover:border-brand-500"
        } ${className}`}
      >
        {icon && !sm && <FontAwesomeIcon icon={icon} className={`h-3.5 w-3.5 ${filled || badge ? (dark ? "text-brand-500" : "text-brand-400") : dark ? "text-white/70" : "text-neutral-500"}`} />}
        {value ? (
          <span className={`${sm ? "max-w-[120px]" : "max-w-[180px]"} truncate`}>{value}</span>
        ) : shortLabel ? (
          <>
            <span className={sm ? "" : "sm:hidden"}>{shortLabel}</span>
            {!sm && <span className="hidden sm:inline">{label}</span>}
          </>
        ) : (
          <span>{label}</span>
        )}
        {!!badge && <span className="rounded-full bg-brand-500 px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">{badge}</span>}
        <FontAwesomeIcon icon={faChevronDown} className={`h-2.5 w-2.5 opacity-70 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
    );

  const panel = (open || alive) && mounted && (mobile || pos)
    ? createPortal(
        <>
          {mobile && <div aria-hidden="true" data-open={open} className={`pop-back fixed inset-0 z-[140] ${glass ? "bg-black/35" : "bg-black/55 backdrop-blur-[2px]"}`} />}
          <div
            ref={panelRef}
            role="dialog"
            aria-label={title ?? label}
            inert={!open}
            data-open={open}
            style={mobile ? undefined : { top: pos!.top, bottom: pos!.bottom, left: pos!.left, width: pos!.w ?? Math.min(width, window.innerWidth / pageZoom() - 24), maxHeight: pos!.maxH }}
            className={`${
              mobile
                ? `pop-sheet fixed inset-x-0 bottom-0 z-[150] flex flex-col rounded-t-3xl ${glass ? "pop-glass max-h-[calc(62dvh/var(--z))]" : "max-h-[calc(80dvh/var(--z))] bg-white text-ink shadow-2xl"}`
                : `pop-drop fixed z-[150] flex flex-col overflow-hidden rounded-2xl ${glass ? "pop-glass" : "border border-neutral-200 bg-white text-ink shadow-[0_24px_60px_-20px_rgba(0,0,0,0.35)]"}`
            } ${dark ? "sm-dark" : ""}`}
          >
            <div className={`flex shrink-0 items-center justify-between gap-3 ${glass ? "px-4 pb-1 pt-3" : "border-b border-neutral-100 px-5 py-3"}`}>
              {mobile && <span aria-hidden="true" className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-neutral-300" />}
              <p className={glass ? "text-[15px] font-bold" : "text-base font-bold text-ink"}>{title ?? label}</p>
              {glass ? (
                <span className="flex items-center gap-4 text-[14.5px] font-bold">
                  {onClear && (filled || !!badge) && (
                    <button type="button" onClick={onClear} className="text-white/90 underline underline-offset-4 hover:text-white">
                      Clear
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      triggerRef.current?.focus();
                    }}
                    className="h-9 rounded-lg bg-brand-500 px-4 text-white hover:bg-[#e65c00]"
                  >
                    Done
                  </button>
                </span>
              ) : mobile ? (
                <button type="button" onClick={() => onOpenChange(false)} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-ink">
                  <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
                </button>
              ) : (
                onClear &&
                filled && (
                  <button type="button" onClick={onClear} className="text-sm font-semibold text-brand-600 hover:underline">
                    Clear
                  </button>
                )
              )}
            </div>
            <div className={`pop-body min-h-0 flex-1 overflow-y-auto overscroll-contain ${glass ? "px-4 pb-4 pt-2 max-sm:pb-[max(1rem,env(safe-area-inset-bottom))]" : "px-5 py-4"}`}>{children}</div>
            {!glass && <div className="flex items-center justify-between gap-3 border-t border-neutral-100 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={onClear}
                disabled={!onClear || !filled}
                className="h-11 rounded-full px-3 text-sm font-semibold text-neutral-700 underline-offset-4 hover:underline disabled:opacity-40"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  triggerRef.current?.focus();
                }}
                className="h-11 rounded-full bg-ink px-7 text-sm font-semibold text-white hover:bg-neutral-800"
              >
                Done
              </button>
            </div>}
          </div>
        </>,
        document.body
      )
    : null;

  return (
    <div className={`${variant === "pill" ? "relative shrink-0" : "relative min-w-0"} ${wrapperClassName}`}>
      {trigger}
      {panel}
    </div>
  );
}

/* ---------------- chhote building blocks ---------------- */

export function Chip({ selected, onClick, children, className = "" }: { selected: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-colors ${
        selected ? "border-brand-500 bg-brand-500 text-white" : "border-neutral-300 bg-white text-ink hover:border-brand-500"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return <p className="mb-2.5 text-[13px] font-bold uppercase tracking-[0.06em] text-neutral-600">{children}</p>;
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  dark = false,
  size = "md",
}: {
  value: T;
  options: { value: T; label: string; icon?: IconDefinition }[];
  onChange: (v: T) => void;
  dark?: boolean;
  size?: "md" | "sm";
}) {
  return (
    <div role="tablist" className={`inline-flex shrink-0 rounded-full ${size === "sm" ? "p-0.5" : "p-1"} ${dark ? "bg-white/10" : "bg-neutral-100"}`}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.value)}
            className={`inline-flex items-center whitespace-nowrap rounded-full font-semibold transition-colors ${size === "sm" ? "h-9 gap-1.5 px-3.5 text-[13px] sm:h-8" : "h-9 gap-2 px-3.5 text-sm sm:px-5"} ${
              on ? (dark ? "bg-white text-ink shadow-sm" : "bg-brand-500 text-white shadow-sm") : dark ? "text-white/80 hover:text-white" : "text-neutral-700 hover:text-ink"
            }`}
          >
            {o.icon && <FontAwesomeIcon icon={o.icon} className={`h-3 w-3 ${on ? (dark ? "text-brand-500" : "text-brand-400") : ""}`} />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export const inputCls =
  "h-11 w-full min-w-0 rounded-xl border border-neutral-300 bg-white px-3.5 text-[15px] font-medium text-ink outline-none placeholder:text-neutral-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15";