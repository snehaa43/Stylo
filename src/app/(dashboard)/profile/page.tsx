import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCurrentUserProfile } from "@/features/profile/queries";
import { ProfileForm } from "@/features/profile/components/profile-form";

export const metadata: Metadata = {
  title: "Profile",
  description: "View and edit your Stylo profile details.",
};

export default async function ProfilePage() {
  const session = await getCurrentUserProfile();
  if (!session) {
    redirect("/login");
  }

  const initialName =
    session.profile?.name ??
    (typeof session.user.user_metadata?.full_name === "string"
      ? session.user.user_metadata.full_name
      : "");

  const initialAge =
    session.profile?.age !== null && session.profile?.age !== undefined
      ? String(session.profile.age)
      : "";
  const initialCity = session.profile?.city ?? "";
  const initialGender = session.profile?.gender ?? "";
  const initialReferralSource = session.profile?.referral_source ?? "";
  const initialAvatarUrl = session.profile?.avatar_url ?? "";
  const initialBudget =
    session.profile?.budget !== null && session.profile?.budget !== undefined
      ? String(session.profile.budget)
      : "";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="font-editorial text-3xl font-medium tracking-tight text-foreground">
          Your Profile
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your personal details and preferences stored in your private
          Stylo account.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal information</CardTitle>
          <CardDescription>
            Changes are saved directly to your private profile record.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm
            email={session.user.email ?? ""}
            initialName={initialName}
            initialAge={initialAge}
            initialCity={initialCity}
            initialGender={initialGender}
            initialReferralSource={initialReferralSource}
            initialAvatarUrl={initialAvatarUrl}
            initialBudget={initialBudget}
          />
        </CardContent>
      </Card>
    </div>
  );
}
