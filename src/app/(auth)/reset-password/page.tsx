import type { Metadata } from "next";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getAuthenticatedUser } from "@/features/authentication/queries";
import { ResetPasswordForm } from "@/features/authentication/components/reset-password-form";

export const metadata: Metadata = {
  title: "Set new password",
  description: "Choose a new password for your Stylo account.",
};

export default async function ResetPasswordPage() {
  const user = await getAuthenticatedUser();

  return (
    <Card>
      <CardHeader className="space-y-1.5 text-center">
        <CardTitle className="font-editorial text-2xl font-medium">
          Set a new password
        </CardTitle>
        <CardDescription>
          Choose a strong password for your Stylo account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {user ? (
          <ResetPasswordForm />
        ) : (
          <div className="space-y-4">
            <Alert variant="destructive">
              This password reset link is missing or has expired. Please request
              a new reset link.
            </Alert>
            <Button asChild className="w-full">
              <Link href="/forgot-password">Request a new reset link</Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
