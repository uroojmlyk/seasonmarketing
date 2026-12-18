// FILE PATH: features/auth/components/RegisterForm.tsx   (REPLACE)
// Sign up ka darwaza:
//   1) CategoryPicker: sab categories ek screen par (individuals pehle)
//   2) Individual  -> IndividualEnrolment (8 section Enrollment Form + live preview + auto save)
//      Business    -> BusinessRegisterForm (pehle wala form)
// - Adhoora form is device par save rehta hai; wapas aane par wahin se shuru.
// - Category form ke andar bhi badal sakte hain, aur categories screen par ja kar bhi.
//   Dono soorat me bhara hua data nahi mitta.
"use client";

import { useEffect, useState } from "react";
import type { PublicRole } from "@/features/auth/types/auth.types";
import { isIndividualEnrolRole, type IndividualEnrolRole } from "@/lib/constants/enrolment-options";
import CategoryPicker from "@/features/auth/components/enrolment/CategoryPicker";
import IndividualEnrolment from "@/features/auth/components/enrolment/IndividualEnrolment";
import BusinessRegisterForm from "@/features/auth/components/BusinessRegisterForm";
import { loadDraft, saveDraft, type SavedDraft } from "@/features/auth/components/enrolment/types";

interface RegisterFormProps {
  initialRole?: PublicRole;
}

export default function RegisterForm({ initialRole }: RegisterFormProps) {
  const [role, setRole] = useState<PublicRole | undefined>(initialRole);
  const [started, setStarted] = useState(false);
  const [draft, setDraft] = useState<SavedDraft | null>(null);
  const [ready, setReady] = useState(false);
  /** Har dafa form dobara khulne par naya mount (draft dobara parhne ke liye) */
  const [mountKey, setMountKey] = useState(0);

  // Pichla adhoora form (isi device par) wapas lao
  useEffect(() => {
    const saved = loadDraft();
    if (saved && isIndividualEnrolRole(saved.role)) {
      // Link me koi aur individual category ho to wahi, data wahi
      const r = initialRole && isIndividualEnrolRole(initialRole) ? initialRole : !initialRole ? (saved.role as PublicRole) : undefined;
      if (r) {
        setDraft({ ...saved, role: r });
        setRole(r);
        setStarted(true);
      }
    }
    setReady(true);
  }, [initialRole]);

  /** Sab categories wali screen. Draft save rehta hai. */
  const backToPicker = () => setStarted(false);

  /** Form ke andar category badli: sirf role badlo, data wahi */
  const switchRole = (r: IndividualEnrolRole) => {
    setRole(r);
    const saved = loadDraft();
    if (saved) saveDraft({ ...saved, role: r });
  };

  /** Picker se "Continue": individual ho to bhara hua data saath lao */
  const startForm = () => {
    if (!role) return;
    if (isIndividualEnrolRole(role)) {
      const saved = loadDraft();
      setDraft(saved ? { ...saved, role } : null);
      setMountKey((k) => k + 1);
    }
    setStarted(true);
  };

  if (!ready) {
    return (
      <div className="mx-auto flex h-[420px] w-full max-w-[1200px] items-center justify-center rounded-3xl bg-white/90">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (started && role && isIndividualEnrolRole(role)) {
    return (
      <IndividualEnrolment
        key={mountKey}
        role={role}
        initial={draft?.data}
        initialStep={draft?.step ?? 0}
        restored={!!draft}
        onRoleChange={switchRole}
        onChangeRole={backToPicker}
      />
    );
  }

  if (started && role) {
    return <BusinessRegisterForm key={role} initialRole={role} onChangeRole={backToPicker} />;
  }

  return (
    <div className="mx-auto w-full max-w-[1200px] rounded-3xl bg-white px-4 py-5 text-ink shadow-[0_30px_80px_-24px_rgba(0,0,0,0.6)] sm:px-7 sm:py-6 2xl:max-w-[1360px]">
      <CategoryPicker value={role} onChange={setRole} onContinue={startForm} />
    </div>
  );
}