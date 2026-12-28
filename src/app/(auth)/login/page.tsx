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
    <Card className="rounded-none border border-[#d6c9bc] bg-white/96 text-foreground shadow-2xl backdrop-blur-md">
      <CardHeader className="space-y-2 pb-4 pt-8 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#7a5b47]">
          Welcome Back
        </p>
        <CardTitle className="font-editorial text-3xl font-medium tracking-tight text-[#3b2112]">
          Sign in to Stylo
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Continue to your digital wardrobe, Style DNA, and AI Stylist.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-6 pb-8 sm:px-8">
        <LoginForm
          nextPath={params.next}
          initialError={callbackError}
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
