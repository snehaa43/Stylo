import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  getCurrentUserProfile,
  getDisplayName,
} from "@/features/profile/queries";
import { DashboardOverview } from "@/features/dashboard/components/dashboard-overview";
import { getDashboardInitialData } from "@/features/dashboard/queries";
import {
  isLocalDevEnvironment,
  LOCAL_DEMO_USER_ID,
} from "@/lib/auth/local-demo";
import { isMockModeEnabled } from "@/lib/config/flags";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your Stylo personal fashion workspace.",
};

export default async function DashboardPage() {
  const session = await getCurrentUserProfile();
  if (!session) {
    redirect("/login");
  }

  const displayName = getDisplayName(session.profile, session.user);
  const isLocalDemo =
    isLocalDevEnvironment() && session.user.id === LOCAL_DEMO_USER_ID;
  const initialData =
    isMockModeEnabled() || isLocalDemo
      ? null
      : await getDashboardInitialData(session.user.id);

  return (
    <DashboardOverview
      displayName={displayName}
      profileCity={session.profile?.city ?? null}
      initialData={initialData}
    />
  );
}
