// FILE PATH: app/(auth)/register/page.tsx   (REPLACE)
import { Suspense } from "react";
import RegisterForm from "@/features/auth/components/RegisterForm";
import { parseRoleParamOptional } from "@/lib/constants/auth";

export const metadata = {
  title: "Create account | Season Marketing",
  description: "Join Season Marketing as an agent, agency, builder, owner, investor or service partner.",
};

type Props = { searchParams: Promise<{ role?: string | string[]; category?: string | string[] }> };

async function RegisterContent({ searchParams }: Props) {
  const { role, category } = await searchParams;
  const value = Array.isArray(role) ? role[0] : role;
  const cat = Array.isArray(category) ? category[0] : category;
  // ?category=Sub-Dealer (navbar ke Agents menu se): seedha usi category ka form.
  // ?role=agent wagaira ho to wo pehle se select, warna user khud chunta hai
  return <RegisterForm initialRole={parseRoleParamOptional(value)} initialCategory={cat} />;
}

export default function RegisterPage({ searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex h-[520px] w-full max-w-[1140px] items-center justify-center rounded-[22px] bg-black/40">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        </div>
      }
    >
      <RegisterContent searchParams={searchParams} />
    </Suspense>
  );
}