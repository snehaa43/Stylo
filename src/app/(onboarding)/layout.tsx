import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/features/authentication/queries";
import { OnboardingShell } from "@/features/onboarding/components/onboarding-shell";

export const dynamic = "force-dynamic";

export default async function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login?next=/onboarding");
  }

  return <OnboardingShell>{children}</OnboardingShell>;
}
