// FILE PATH: features/auth/components/RegisterForm.tsx   (REPLACE)
// Sign up ka darwaza:
//   1) CategoryPicker: 12 categories ek screen par (individuals pehle)
//   2) Individual  -> IndividualEnrolment (naya 3 step form + live preview + auto save)
//      Business    -> BusinessRegisterForm (pehle wala form, abhi waisa hi)
// Adhoora form is device par save rehta hai; wapas aane par wahin se shuru.
"use client";

import { useEffect, useState } from "react";
import type { PublicRole } from "@/features/auth/types/auth.types";
import { isIndividualEnrolRole } from "@/lib/constants/enrolment-options";
import CategoryPicker from "@/features/auth/components/enrolment/CategoryPicker";
import IndividualEnrolment from "@/features/auth/components/enrolment/IndividualEnrolment";
import BusinessRegisterForm from "@/features/auth/components/BusinessRegisterForm";
import { loadDraft, type SavedDraft } from "@/features/auth/components/enrolment/types";

interface RegisterFormProps {
  initialRole?: PublicRole;
}

export default function RegisterForm({ initialRole }: RegisterFormProps) {
  const [role, setRole] = useState<PublicRole | undefined>(initialRole);
  const [started, setStarted] = useState(false);
  const [draft, setDraft] = useState<SavedDraft | null>(null);
  const [ready, setReady] = useState(false);

  // Pichla adhoora form (isi device par) wapas lao
  useEffect(() => {
    const saved = loadDraft();
    if (saved && isIndividualEnrolRole(saved.role) && (!initialRole || initialRole === saved.role)) {
      setDraft(saved);
      setRole(saved.role as PublicRole);
      setStarted(true);
    }
    setReady(true);
  }, [initialRole]);

  const backToPicker = () => {
    setStarted(false);
    setDraft(null);
  };

  if (!ready) {
    return (
      <div className="mx-auto flex h-[420px] w-full max-w-[1180px] items-center justify-center rounded-3xl bg-white/90">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (started && role && isIndividualEnrolRole(role)) {
    return (
      <IndividualEnrolment
        key={role}
        role={role}
        initial={draft && draft.role === role ? draft.data : undefined}
        initialStep={draft && draft.role === role ? draft.step : 0}
        restored={!!draft && draft.role === role}
        onChangeRole={backToPicker}
      />
    );
  }

  if (started && role) {
    return <BusinessRegisterForm key={role} initialRole={role} onChangeRole={backToPicker} />;
  }

  return (
    <div className="mx-auto w-full max-w-[1180px] rounded-3xl bg-white px-4 py-5 text-ink shadow-[0_30px_80px_-24px_rgba(0,0,0,0.6)] sm:px-7 sm:py-6">
      <CategoryPicker value={role} onChange={setRole} onContinue={() => role && setStarted(true)} />
    </div>
  );
}