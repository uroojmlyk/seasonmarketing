import { Suspense } from "react";
import SignInForm from "@/features/auth/components/SignInForm";

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[400px] w-full items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        </div>
      }
    >
      <SignInForm />
    </Suspense>
  );
}