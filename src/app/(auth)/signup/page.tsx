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
      <CardHeader className="space-y-2 pb-4 pt-8 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#7a5b47]">
          Get Started
        </p>
        <CardTitle className="font-editorial text-3xl font-medium tracking-tight text-[#3b2112]">
          Create your account
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Build your personal wardrobe and discover your Style DNA.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-6 pb-8 sm:px-8">
        <SignupForm />
      </CardContent>
    </Card>
  );
}
