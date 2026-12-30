"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { signupSchema, type SignupInput } from "@/lib/validations/auth";
import {
  resendVerificationEmailAction,
  signUpAction,
} from "@/features/authentication/actions";
import { GoogleAuthButton } from "./google-auth-button";

export function SignupForm() {
  const [isPending, startTransition] = useTransition();
  const [isResending, startResendTransition] = useTransition();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [verifyMessage, setVerifyMessage] = useState<string | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  function onSubmit(values: SignupInput) {
    setServerError(null);
    setVerifyMessage(null);
    setPendingEmail(null);
    startTransition(async () => {
      const result = await signUpAction(values);
      if (result?.status === "error" && result.message) {
        setServerError(result.message);
      } else if (result?.status === "verify_email" && result.message) {
        setVerifyMessage(result.message);
        setPendingEmail(values.email);
      }
    });
  }

  function handleResend() {
    if (!pendingEmail) return;
    startResendTransition(async () => {
      const res = await resendVerificationEmailAction(pendingEmail);
      if (res.status === "success" && res.message) {
        setServerError(null);
        setVerifyMessage(res.message);
      } else if (res.message) {
        setServerError(res.message);
      }
    });
  }

  return (
    <div className="space-y-3.5 sm:space-y-5">
      {verifyMessage ? (
        <Alert variant="success" className="space-y-2.5">
          <p>{verifyMessage}</p>
          {pendingEmail ? (
            <button
              type="button"
              disabled={isResending}
              onClick={handleResend}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-current px-3 py-1 text-xs font-semibold transition-opacity hover:opacity-80 disabled:opacity-50"
            >
              {isResending ? (
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              ) : null}
              {isResending ? "Resending…" : "Resend confirmation email"}
            </button>
          ) : null}
        </Alert>
      ) : null}
      {serverError ? <Alert variant="destructive">{serverError}</Alert> : null}

      <GoogleAuthButton label="Continue with Google" />

      <div className="relative flex items-center gap-3">
        <Separator className="flex-1 bg-[#e5dfd7]" />
        <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
          or with email
        </span>
        <Separator className="flex-1 bg-[#e5dfd7]" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-2.5 sm:space-y-4" noValidate>
        <div className="space-y-1 sm:space-y-1.5">
          <Label
            htmlFor="signup-name"
            className="text-xs font-semibold text-[#3b2112]"
          >
            Full name
          </Label>
          <Input
            id="signup-name"
            type="text"
            autoComplete="name"
            placeholder="Aanya Sharma"
            className="h-9 rounded-none border-[#d6c9bc] bg-white text-xs focus-visible:ring-[#3b2112] sm:h-11 sm:text-sm"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "signup-name-error" : undefined}
            {...register("name")}
          />
          {errors.name ? (
            <p
              id="signup-name-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {errors.name.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1 sm:space-y-1.5">
          <Label
            htmlFor="signup-email"
            className="text-xs font-semibold text-[#3b2112]"
          >
            Email
          </Label>
          <Input
            id="signup-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="h-9 rounded-none border-[#d6c9bc] bg-white text-xs focus-visible:ring-[#3b2112] sm:h-11 sm:text-sm"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "signup-email-error" : undefined}
            {...register("email")}
          />
          {errors.email ? (
            <p
              id="signup-email-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1 sm:space-y-1.5">
          <Label
            htmlFor="signup-password"
            className="text-xs font-semibold text-[#3b2112]"
          >
            Password
          </Label>
          <div className="relative">
            <Input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters with letters and numbers"
              className="h-9 rounded-none border-[#d6c9bc] bg-white pr-10 text-xs focus-visible:ring-[#3b2112] sm:h-11 sm:text-sm"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "signup-password-error" : undefined
              }
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-[#7a5b47] transition-colors hover:text-[#3b2112]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password ? (
            <p
              id="signup-password-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1 sm:space-y-1.5">
          <Label
            htmlFor="signup-confirm-password"
            className="text-xs font-semibold text-[#3b2112]"
          >
            Confirm password
          </Label>
          <Input
            id="signup-confirm-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            className="h-9 rounded-none border-[#d6c9bc] bg-white text-xs focus-visible:ring-[#3b2112] sm:h-11 sm:text-sm"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={
              errors.confirmPassword
                ? "signup-confirm-password-error"
                : undefined
            }
            {...register("confirmPassword")}
          />
          {errors.confirmPassword ? (
            <p
              id="signup-confirm-password-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {errors.confirmPassword.message}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          className="h-9 w-full rounded-none bg-[#3b2112] text-xs font-medium text-white hover:bg-[#56331c] sm:h-11 sm:text-sm"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Creating account…</span>
            </>
          ) : (
            "Create account"
          )}
        </Button>
      </form>

      <p className="text-center text-[11px] text-muted-foreground sm:text-xs">
        By creating an account, you agree to our{" "}
        <Link href="/terms" className="underline underline-offset-4">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline underline-offset-4">
          Privacy Policy
        </Link>
        .
      </p>

      <p className="text-center text-xs text-muted-foreground sm:text-sm">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#3b2112] underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
