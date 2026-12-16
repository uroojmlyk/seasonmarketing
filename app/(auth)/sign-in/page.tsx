// FILE PATH: app/(auth)/sign-in/page.tsx   (REPLACE)
import { Suspense } from "react";
import type { Metadata } from "next";
import SignInForm from "@/features/auth/components/SignInForm";

export const metadata: Metadata = { title: "Sign in | Season Marketing" };

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex h-[440px] w-full max-w-[960px] items-center justify-center rounded-[22px] bg-black/40">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  );
}