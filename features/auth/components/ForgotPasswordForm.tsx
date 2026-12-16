// FILE PATH: features/auth/components/ForgotPasswordForm.tsx   (REPLACE)
// Password reset abhi support team ke zariye hota hai:
// user apna email aur mobile likhta hai, phir WhatsApp par support ko ready message chala jata hai.
// Jab WhatsApp code (OTP) lagega to ye form khud password reset karega.
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faCircleCheck, faPhone } from "@fortawesome/free-solid-svg-icons";
import { Accent, AuthCard, AuthHeading, Field, PrimaryButton, TextInput, WhatsAppIcon } from "./AuthUI";

/** Season Marketing support (contact page wala number) */
const SUPPORT_WHATSAPP = "923405728128";
const SUPPORT_PHONE_DISPLAY = "+92 340 5728128";
const SUPPORT_TEL = "+923405728128";

const MOBILE_RE = /^03\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeMobile(value: string) {
  let s = value.replace(/[\s-]/g, "");
  if (s.startsWith("+92")) s = "0" + s.slice(3);
  else if (s.startsWith("92") && s.length === 12) s = "0" + s.slice(2);
  return s;
}

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<{ email?: string; phone?: string }>({});
  const [sent, setSent] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    const mobile = normalizeMobile(phone);
    const errs: typeof errors = {};
    if (!EMAIL_RE.test(email.trim())) errs.email = "Enter the email address you signed up with.";
    if (!MOBILE_RE.test(mobile)) errs.phone = "Enter a valid mobile number, for example 0300 1234567.";
    setErrors(errs);
    if (errs.email || errs.phone) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }

    const message = [
      "Hello Season Marketing team,",
      "I forgot my password and need help resetting it.",
      "",
      `Email: ${email.trim().toLowerCase()}`,
      `Mobile: ${mobile}`,
    ].join("\n");

    window.open(`https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    setSent(true);
  }

  if (sent) {
    return (
    <AuthCard
      eyebrow="Account help"
      title={
        <>
          Get back into your <Accent>account</Accent>
        </>
      }
      text="Our support team confirms it is you, then helps you set a new password. It usually takes a few minutes in working hours."
    >
      <div>
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <FontAwesomeIcon icon={faCircleCheck} className="h-6 w-6" />
        </span>
        <div className="mt-6">
          <AuthHeading
            title="Send the message on WhatsApp"
            subtitle="We opened WhatsApp with your request already written. Press send, and our team will confirm your details and help you set a new password, usually within working hours."
          />
        </div>

        <div className="mt-8 space-y-3">
          <button
            type="button"
            onClick={() => setSent(false)}
            className="inline-flex h-12 w-full items-center justify-center rounded-lg border border-neutral-300 bg-white text-[15px] font-semibold text-ink hover:bg-neutral-50"
          >
            WhatsApp did not open? Try again
          </button>
          <Link
            href="/sign-in"
            className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-brand-500 text-[15px] font-semibold text-white hover:bg-brand-600"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    </AuthCard>
    );
  }

  return (
    <AuthCard
      eyebrow="Account help"
      title={
        <>
          Get back into your <Accent>account</Accent>
        </>
      }
      text="Our support team confirms it is you, then helps you set a new password. It usually takes a few minutes in working hours."
    >
    <div>
      <Link href="/sign-in" className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:text-ink">
        <FontAwesomeIcon icon={faArrowLeft} className="h-3 w-3" />
        Back to sign in
      </Link>

      <div className="mt-6">
        <AuthHeading
          title="Reset your password"
          subtitle="Enter the details on your account. Our support team will confirm it is you and help you set a new password."
        />
      </div>

      <form onSubmit={submit} noValidate className="mt-8 space-y-5">
        <Field id="reset-email" label="Email address" error={errors.email}>
          <TextInput
            id="reset-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            maxLength={254}
            value={email}
            onValue={(v) => {
              setEmail(v);
              if (errors.email) setErrors((p) => ({ ...p, email: "" }));
            }}
            error={errors.email}
          />
        </Field>

        <Field id="reset-phone" label="Mobile number on your account" error={errors.phone}>
          <TextInput
            id="reset-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0300 1234567"
            maxLength={16}
            value={phone}
            onValue={(v) => {
              setPhone(v);
              if (errors.phone) setErrors((p) => ({ ...p, phone: "" }));
            }}
            error={errors.phone}
          />
        </Field>

        <PrimaryButton type="submit" className="w-full">
          <span className="inline-flex items-center gap-2">
            <WhatsAppIcon className="h-5 w-5" />
            Request reset on WhatsApp
          </span>
        </PrimaryButton>
      </form>

      <div className="mt-8 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3.5">
        <p className="text-sm font-semibold text-ink">Prefer to call?</p>
        <p className="mt-1 text-sm text-neutral-600">
          Our support team can also help on the phone.{" "}
          <a href={`tel:${SUPPORT_TEL}`} className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline">
            <FontAwesomeIcon icon={faPhone} className="h-3 w-3" />
            {SUPPORT_PHONE_DISPLAY}
          </a>
        </p>
      </div>
    </div>
    </AuthCard>
  );
}