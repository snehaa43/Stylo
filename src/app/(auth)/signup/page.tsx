import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAuthenticatedUser } from "@/features/authentication/queries";
import { SignupForm } from "@/features/authentication/components/signup-form";
import { isDemoModeEnabled } from "@/lib/auth/demo";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your Stylo account.",
};

export default async function SignupPage() {
  const user = await getAuthenticatedUser();
  if (user) {
    redirect("/dashboard");
  }

  return (
    <Card>
      <CardHeader className="space-y-1.5 text-center">
        <CardTitle className="font-editorial text-2xl font-medium">
          Create your Stylo account
        </CardTitle>
        <CardDescription>
          Start building your personal style foundation.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SignupForm showDemoLogin={isDemoModeEnabled()} />
      </CardContent>
    </Card>
  );
}
