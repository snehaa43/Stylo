import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  getCurrentUserProfile,
  getDisplayName,
  getInitials,
} from "@/features/profile/queries";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentUserProfile();

  if (!session) {
    redirect("/login");
  }

  const displayName = getDisplayName(session.profile, session.user);
  const initials = getInitials(displayName);

  return (
    <DashboardShell
      displayName={displayName}
      email={session.user.email ?? ""}
      avatarUrl={session.profile?.avatar_url ?? null}
      initials={initials}
      isDemo={session.isDemo}
    >
      {children}
    </DashboardShell>
  );
}
