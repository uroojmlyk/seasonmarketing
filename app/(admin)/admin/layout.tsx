// FILE PATH: app/(admin)/admin/layout.tsx   (NEW)
import DashboardLayout from "@/app/(dashboard)/dashboard/layout";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <DashboardLayout>{children}</DashboardLayout>;
}