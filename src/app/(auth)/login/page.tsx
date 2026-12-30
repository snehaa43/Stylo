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
      <CardHeader className="space-y-1 px-4 pb-3 pt-5 text-center sm:space-y-2 sm:px-6 sm:pb-4 sm:pt-8">
        <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#7a5b47] sm:text-[11px]">
          Welcome Back
        </p>
        <CardTitle className="font-editorial text-2xl font-medium tracking-tight text-[#3b2112] sm:text-3xl">
          Sign in to Stylo
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground sm:text-sm">
          Continue to your digital wardrobe, Style DNA, and AI Stylist.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-4 pb-5 sm:px-8 sm:pb-8">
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
