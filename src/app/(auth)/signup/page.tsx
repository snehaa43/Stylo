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
    <Card className="rounded-none border border-[#d6c9bc] bg-white/96 text-foreground shadow-2xl backdrop-blur-md">
      <CardHeader className="space-y-1 px-4 pb-3 pt-5 text-center sm:space-y-2 sm:px-6 sm:pb-4 sm:pt-8">
        <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#7a5b47] sm:text-[11px]">
          Get Started
        </p>
        <CardTitle className="font-editorial text-2xl font-medium tracking-tight text-[#3b2112] sm:text-3xl">
          Create your account
        </CardTitle>
        <CardDescription className="text-xs text-muted-foreground sm:text-sm">
          Build your personal wardrobe and discover your Style DNA.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-4 pb-5 sm:px-8 sm:pb-8">
        <SignupForm />
      </CardContent>
    </Card>
  );
}
