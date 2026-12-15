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
import { getAuthCallbackErrorMessage } from "@/features/authentication/errors";
import { LoginForm } from "@/features/authentication/components/login-form";
import { isDemoModeEnabled } from "@/lib/auth/demo";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Stylo account.",
};

interface LoginPageProps {
  searchParams: Promise<{
    next?: string;
    error?: string;
    message?: string;
  }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const user = await getAuthenticatedUser();
  if (user) {
    redirect("/dashboard");
  }

  const params = await searchParams;
  const callbackError = getAuthCallbackErrorMessage(params.error);

  return (
    <Card>
      <CardHeader className="space-y-1.5 text-center">
        <CardTitle className="font-editorial text-2xl font-medium">
          Welcome back
        </CardTitle>
        <CardDescription>
          Sign in to continue to your personal fashion workspace.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <LoginForm
          nextPath={params.next}
          initialError={callbackError}
          showDemoLogin={isDemoModeEnabled()}
          initialInfo={
            params.message === "password_updated"
              ? "Your password has been updated. Please sign in."
              : null
          }
        />
      </CardContent>
    </Card>
  );
}
