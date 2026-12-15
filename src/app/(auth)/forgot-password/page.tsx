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
    <Card>
      <CardHeader className="space-y-1.5 text-center">
        <CardTitle className="font-editorial text-2xl font-medium">
          Forgot your password?
        </CardTitle>
        <CardDescription>
          Enter the email associated with your account and we&apos;ll send you a
          link to reset your password.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ForgotPasswordForm />
      </CardContent>
    </Card>
  );
}
