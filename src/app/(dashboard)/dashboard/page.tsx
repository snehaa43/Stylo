import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  getCurrentUserProfile,
  getDisplayName,
} from "@/features/profile/queries";
import { DashboardOverview } from "@/features/dashboard/components/dashboard-overview";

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
  return (
    <DashboardOverview
      displayName={displayName}
      profileCity={session.profile?.city ?? null}
    />
  );
}
