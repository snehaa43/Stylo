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
    <Card className="rounded-none border border-[#d6c9bc] bg-white/96 text-foreground shadow-2xl backdrop-blur-md">
      <CardHeader className="space-y-2 pb-4 pt-8 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#7a5b47]">
          Account Security
        </p>
        <CardTitle className="font-editorial text-3xl font-medium tracking-tight text-[#3b2112]">
          Set a new password
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
          Choose a strong password for your Stylo account.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-6 pb-8 sm:px-8">
        {user ? (
          <ResetPasswordForm />
        ) : (
          <div className="space-y-4">
            <Alert variant="destructive">
              This password reset link is missing or has expired. Please request
              a new reset link.
            </Alert>
            <Button
              asChild
              className="h-11 w-full rounded-none bg-[#3b2112] text-white hover:bg-[#56331c]"
            >
              <Link href="/forgot-password">Request a new reset link</Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
