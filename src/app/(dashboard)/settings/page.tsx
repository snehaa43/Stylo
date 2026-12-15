import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LogoutButton } from "@/features/authentication/components/logout-button";
import { ChangePasswordForm } from "@/features/profile/components/change-password-form";
import { getCurrentUserProfile } from "@/features/profile/queries";

export const metadata: Metadata = {
  title: "Settings",
  description: "Manage your Stylo account and security settings.",
};

function formatDate(isoString: string | undefined): string {
  if (!isoString) return "Unavailable";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Unavailable";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export default async function SettingsPage() {
  const session = await getCurrentUserProfile();
  if (!session) {
    redirect("/login");
  }

  const provider =
    typeof session.user.app_metadata?.provider === "string"
      ? session.user.app_metadata.provider
      : "email";

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1">
        <h1 className="font-editorial text-3xl font-medium tracking-tight text-foreground">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your account details, password, and active session.
        </p>
      </div>

      {/* Account info */}
      <Card>
        <CardHeader>
          <CardTitle>Account details</CardTitle>
          <CardDescription>
            Information linked to your authenticated Stylo session.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex flex-col justify-between gap-1 rounded-lg bg-muted/50 px-4 py-3 sm:flex-row sm:items-center">
            <span className="text-muted-foreground">Email address</span>
            <span className="font-medium text-foreground">
              {session.user.email ?? "Not available"}
            </span>
          </div>
          <div className="flex flex-col justify-between gap-1 rounded-lg bg-muted/50 px-4 py-3 sm:flex-row sm:items-center">
            <span className="text-muted-foreground">Sign-in provider</span>
            <Badge variant="secondary" className="w-fit capitalize">
              {provider}
            </Badge>
          </div>
          <div className="flex flex-col justify-between gap-1 rounded-lg bg-muted/50 px-4 py-3 sm:flex-row sm:items-center">
            <span className="text-muted-foreground">Member since</span>
            <span className="font-medium text-foreground">
              {formatDate(session.user.created_at)}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Password management */}
      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
          <CardDescription>
            Update the password for your account. If you originally signed up
            with Google, setting a password also enables email/password sign-in.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>

      {/* Session / Sign out */}
      <Card>
        <CardHeader>
          <CardTitle>Active session</CardTitle>
          <CardDescription>
            Sign out to immediately invalidate your current session on this
            browser.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LogoutButton variant="outline" label="Sign out of Stylo" />
        </CardContent>
      </Card>

      {/* Account deletion (explicit Phase 1 deferral per PRD §7.1 / DECISIONS.md) */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div className="space-y-1">
            <CardTitle>Account deletion</CardTitle>
            <CardDescription>
              Permanently remove your account and associated data
            </CardDescription>
          </div>
          <Badge variant="outline">Deferred</Badge>
        </CardHeader>
        <CardContent>
          <Alert>
            Self-service account deletion is scheduled to ship once Stylo&apos;s
            full data model and Supabase Storage buckets are in place so every
            dependent record and uploaded image can be deleted atomically and
            verified end-to-end. See <code>docs/DECISIONS.md</code> for details.
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
