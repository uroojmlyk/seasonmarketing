// FILE PATH: features/auth/components/RegisterForm.tsx   (REPLACE)
// Sign up ka darwaza:
//   1) "Choose Your Registration Form" (CategoryPicker): Form A, B, C, D aur un ki categories
//   2) Form A / B / C / D -> RegistrationForm (category ke naam se, jaise "Sub-Dealer Registration")
//      Baqi business roles (agar link se aayen) -> BusinessRegisterForm (pehle wala company form)
//      Investor / Buyer, Property Owner (neeche ki line) -> IndividualEnrolment (pehle wala form)
// - Adhoora form is device par save rehta hai; wapas aane par wahin se shuru.
// - Form ke andar "Registering As" se category badlo, ya "Change form" se wapas choose page: data nahi mitta.
// - Purane links (?role=agent) aur purane drafts bhi sahi form kholte hain.
"use client";

import { useEffect, useState } from "react";
import type { PublicRole } from "@/features/auth/types/auth.types";
import { isIndividualEnrolRole, type IndividualEnrolRole } from "@/lib/constants/enrolment-options";
import { categoryForRole, findCategory, isNewFormId, type NewFormId } from "@/lib/constants/registration-forms";
import CategoryPicker, { type PickedCategory } from "@/features/auth/components/enrolment/CategoryPicker";
import IndividualEnrolment from "@/features/auth/components/enrolment/IndividualEnrolment";
import RegistrationForm from "@/features/auth/components/enrolment/RegistrationForm";
import BusinessRegisterForm from "@/features/auth/components/BusinessRegisterForm";
import { loadDraft, saveDraft, type SavedDraft } from "@/features/auth/components/enrolment/types";

interface RegisterFormProps {
  initialRole?: PublicRole;
  /** Navbar menu se: category ka naam (jaise "Sub-Dealer"). Sahi ho to seedha wahi form khulta hai */
  initialCategory?: string;
}

type View =
  | { kind: "picker" }
  | { kind: "form"; form: NewFormId; category: string }
  | { kind: "simple"; role: IndividualEnrolRole }
  | { kind: "business"; role: PublicRole };

/** Ye roles ab naye forms (A / B / C / D) me hain */
const newFormOf = (role: string | undefined) => {
  const found = findCategory(categoryForRole(role));
  return found && isNewFormId(found.form.id) ? { form: found.form.id as NewFormId, category: found.category.label } : null;
};

export default function RegisterForm({ initialRole, initialCategory }: RegisterFormProps) {
  const [view, setView] = useState<View>({ kind: "picker" });
  const [draft, setDraft] = useState<SavedDraft | null>(null);
  const [ready, setReady] = useState(false);
  /** Har dafa form dobara khulne par naya mount (draft dobara parhne ke liye) */
  const [mountKey, setMountKey] = useState(0);

  // Pichla adhoora form (isi device par) ya link wala role
  useEffect(() => {
    const saved = loadDraft();
    const savedForm = saved?.form && isNewFormId(saved.form) ? saved.form : null;
    const savedCategory = saved?.data.category;

    const fromLink = initialCategory ? findCategory(initialCategory) : null;
    if (fromLink && isNewFormId(fromLink.form.id)) {
      // Category link: isi form ka adhoora data ho to saath lao
      if (saved && saved.form === fromLink.form.id) setDraft(saved);
      setView({ kind: "form", form: fromLink.form.id as NewFormId, category: fromLink.category.label });
    } else if (initialRole) {
      const target = newFormOf(initialRole);
      if (target) {
        // Link me category: pehle se bhara data saath (agar wahi form ho to wahi category rehne do)
        const category = savedForm === target.form && savedCategory && findCategory(savedCategory)?.category.role === initialRole ? savedCategory : target.category;
        if (saved) setDraft(saved);
        setView({ kind: "form", form: target.form, category });
      } else if (isIndividualEnrolRole(initialRole)) {
        if (saved && !savedForm && saved.role === initialRole) setDraft(saved);
        setView({ kind: "simple", role: initialRole });
      } else {
        setView({ kind: "business", role: initialRole });
      }
    } else if (saved) {
      if (savedForm && savedCategory && findCategory(savedCategory)) {
        setDraft(saved);
        setView({ kind: "form", form: savedForm, category: savedCategory });
      } else if (!savedForm && newFormOf(saved.role)) {
        // Purana 8 section draft (agent / consultant): naye Form A me, data saath
        const t = newFormOf(saved.role)!;
        setDraft({ ...saved, step: 0 });
        setView({ kind: "form", form: t.form, category: t.category });
      } else if (isIndividualEnrolRole(saved.role)) {
        setDraft(saved);
        setView({ kind: "simple", role: saved.role });
      }
    }
    setReady(true);
  }, [initialRole, initialCategory]);

  const backToPicker = () => setView({ kind: "picker" });

  /** Choose page se category: bhara hua data saath lao */
  const pick = (c: PickedCategory) => {
    const saved = loadDraft();
    const sameForm = saved?.form === c.form;
    setDraft(saved ? { ...saved, step: sameForm ? saved.step : 0, form: c.form } : null);
    setMountKey((k) => k + 1);
    setView({ kind: "form", form: c.form as NewFormId, category: c.label });
  };

  const simple = (role: PublicRole) => {
    if (!isIndividualEnrolRole(role)) return;
    const saved = loadDraft();
    setDraft(saved && !saved.form ? { ...saved, role } : null);
    setMountKey((k) => k + 1);
    setView({ kind: "simple", role });
  };

  /** Form ke andar "Registering As" badla: sirf category / role badlo */
  const changeCategory = (label: string) => {
    setView((v) => (v.kind === "form" ? { ...v, category: label } : v));
    const saved = loadDraft();
    const found = findCategory(label);
    if (saved && found) saveDraft({ ...saved, role: found.category.role, data: { ...saved.data, category: label } });
  };

  /** Purane form ke andar category badli */
  const switchRole = (r: IndividualEnrolRole) => {
    setView({ kind: "simple", role: r });
    const saved = loadDraft();
    if (saved) saveDraft({ ...saved, role: r });
  };

  if (!ready) {
    return (
      <div className="mx-auto flex h-[420px] w-full max-w-[1200px] items-center justify-center bg-white/90">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
      </div>
    );
  }

  if (view.kind === "form") {
    return (
      <RegistrationForm
        key={`${view.form}-${mountKey}`}
        formId={view.form}
        category={view.category}
        initial={draft?.data}
        initialStep={draft?.form === view.form ? draft.step : 0}
        restored={!!draft}
        onCategoryChange={changeCategory}
        onChangeForm={backToPicker}
      />
    );
  }

  if (view.kind === "simple") {
    return (
      <IndividualEnrolment
        key={mountKey}
        role={view.role}
        initial={draft && !draft.form ? draft.data : undefined}
        initialStep={draft && !draft.form ? draft.step : 0}
        restored={!!draft && !draft.form}
        onRoleChange={switchRole}
        onChangeRole={backToPicker}
      />
    );
  }

  if (view.kind === "business") {
    return <BusinessRegisterForm key={view.role} initialRole={view.role} onChangeRole={backToPicker} />;
  }

  const saved = typeof window !== "undefined" ? loadDraft() : null;
  return (
    <div className="mx-auto w-full max-w-[1200px] rounded-2xl border border-neutral-200 bg-white px-4 py-5 text-ink shadow-[0_30px_80px_-28px_rgba(0,0,0,0.55)] sm:rounded-3xl sm:px-8 sm:py-8 2xl:max-w-[1360px]">
      <CategoryPicker selected={saved?.form ? saved.data.category : undefined} onPick={pick} onSimple={simple} />
    </div>
  );
}