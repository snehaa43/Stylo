import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/admin-session";
import { getAdminUsageDashboardData } from "@/lib/usage/tracker";
import { AdminUsageDashboard } from "@/features/admin/components/admin-usage-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const initialReport = await getAdminUsageDashboardData("7d");

  return (
    <AdminUsageDashboard
      initialReport={initialReport}
      adminUsername={session.username}
    />
  );
}
