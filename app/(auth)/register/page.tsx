import { Suspense } from "react";
import RegisterForm from "@/features/auth/components/RegisterForm";
import { parseRoleParam } from "@/lib/constants/auth";

type Props = { searchParams: Promise<{ role?: string | string[] }> };

async function RegisterContent({ searchParams }: Props) {
  const { role } = await searchParams;
  const value = Array.isArray(role) ? role[0] : role;
  return <RegisterForm initialRole={parseRoleParam(value)} />;
}

export default function RegisterPage({ searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <div className="flex h-[500px] w-full items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
        </div>
      }
    >
      <RegisterContent searchParams={searchParams} />
    </Suspense>
  );
}