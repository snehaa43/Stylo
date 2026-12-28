import type { Metadata } from "next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ForgotPasswordForm } from "@/features/authentication/components/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Request a password reset link for your Stylo account.",
};

export default function ForgotPasswordPage() {
  return (
    <Card className="rounded-none border border-[#d6c9bc] bg-white/96 text-foreground shadow-2xl backdrop-blur-md">
      <CardHeader className="space-y-2 pb-4 pt-8 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#7a5b47]">
          Account Recovery
        </p>
        <CardTitle className="font-editorial text-3xl font-medium tracking-tight text-[#3b2112]">
          Forgot your password?
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Enter the email associated with your account and we&apos;ll send you a
          link to reset your password.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-6 pb-8 sm:px-8">
        <ForgotPasswordForm />
      </CardContent>
    </Card>
  );
}
