"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validations/auth";
import { updatePasswordAction } from "@/features/authentication/actions";

export function ResetPasswordForm() {
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  function onSubmit(values: ResetPasswordInput) {
    setServerError(null);
    setSuccessMessage(null);
    startTransition(async () => {
      const result = await updatePasswordAction(values);
      if (result.status === "error" && result.message) {
        setServerError(result.message);
      } else if (result.status === "success" && result.message) {
        setSuccessMessage(result.message);
        reset();
      }
    });
  }

  return (
    <div className="space-y-6">
      {successMessage ? (
        <div className="space-y-4">
          <Alert variant="success">{successMessage}</Alert>
          <Button asChild className="w-full">
            <Link href="/dashboard">Continue to dashboard</Link>
          </Button>
        </div>
      ) : (
        <>
          {serverError ? (
            <Alert variant="destructive">{serverError}</Alert>
          ) : null}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-2">
              <Label htmlFor="reset-password">New password</Label>
              <Input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters with letters and numbers"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "reset-password-error" : undefined
                }
                {...register("password")}
              />
              {errors.password ? (
                <p
                  id="reset-password-error"
                  className="text-xs text-destructive"
                  role="alert"
                >
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="reset-confirm-password">
                Confirm new password
              </Label>
              <Input
                id="reset-confirm-password"
                type="password"
                autoComplete="new-password"
                placeholder="Re-enter your new password"
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword
                    ? "reset-confirm-password-error"
                    : undefined
                }
                {...register("confirmPassword")}
              />
              {errors.confirmPassword ? (
                <p
                  id="reset-confirm-password-error"
                  className="text-xs text-destructive"
                  role="alert"
                >
                  {errors.confirmPassword.message}
                </p>
              ) : null}
            </div>

            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Updating password…</span>
                </>
              ) : (
                "Update password"
              )}
            </Button>
          </form>
        </>
      )}
    </div>
  );
}
