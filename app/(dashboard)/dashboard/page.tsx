// FILE PATH: app/(dashboard)/dashboard/page.tsx   (REPLACE)
// /dashboard khulne par user ko uske role ke dashboard par bhejo.
// Server par session se role aata hai (pehle localStorage se aata tha, jo ghalat dashboard khol deta tha).
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { roleHome } from "@/lib/auth/roles";

export const dynamic = "force-dynamic";

export default async function DashboardIndexPage() {
  const user = await getSession();
  if (!user) redirect("/sign-in?redirect=/dashboard");
  redirect(roleHome(user.role));
}