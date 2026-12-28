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
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import {
  resendVerificationEmailAction,
  signInAction,
} from "@/features/authentication/actions";
import { GoogleAuthButton } from "./google-auth-button";

interface LoginFormProps {
  nextPath?: string;
  initialError?: string | null;
  initialInfo?: string | null;
}

export function LoginForm({
  nextPath,
  initialError,
  initialInfo,
}: LoginFormProps) {
  const [isPending, startTransition] = useTransition();
  const [isResending, startResendTransition] = useTransition();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(
    initialError ?? null
  );
  const [infoMessage, setInfoMessage] = useState<string | null>(
    initialInfo ?? null
  );
  const [needsConfirmationEmail, setNeedsConfirmationEmail] = useState<
    string | null
  >(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  function onSubmit(values: LoginInput) {
    setServerError(null);
    setInfoMessage(null);
    setNeedsConfirmationEmail(null);
    startTransition(async () => {
      const result = await signInAction(values, nextPath);
      if (result?.status === "error" && result.message) {
        setServerError(result.message);
        if (result.code === "email_not_confirmed") {
          setNeedsConfirmationEmail(values.email);
        }
      }
    });
  }

  function handleResendConfirmation() {
    if (!needsConfirmationEmail) return;
    startResendTransition(async () => {
      const res = await resendVerificationEmailAction(needsConfirmationEmail);
      if (res.status === "success" && res.message) {
        setServerError(null);
        setInfoMessage(res.message);
      } else if (res.message) {
        setServerError(res.message);
      }
    });
  }

  return (
    <div className="space-y-5">
      {infoMessage ? <Alert variant="success">{infoMessage}</Alert> : null}
      {serverError ? (
        <Alert variant="destructive" className="space-y-2.5">
          <p>{serverError}</p>
          {needsConfirmationEmail ? (
            <button
              type="button"
              disabled={isResending}
              onClick={handleResendConfirmation}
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

      <GoogleAuthButton label="Continue with Google" nextPath={nextPath} />

      <div className="relative flex items-center gap-3">
        <Separator className="flex-1 bg-[#e5dfd7]" />
        <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
          or with email
        </span>
        <Separator className="flex-1 bg-[#e5dfd7]" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="login-email" className="text-xs font-semibold text-[#3b2112]">
            Email
          </Label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="h-11 rounded-none border-[#d6c9bc] bg-white focus-visible:ring-[#3b2112]"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            {...register("email")}
          />
          {errors.email ? (
            <p
              id="login-email-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="login-password"
              className="text-xs font-semibold text-[#3b2112]"
            >
              Password
            </Label>
            <Link
              href="/forgot-password"
              className="text-xs text-[#7a5b47] underline-offset-4 transition-colors hover:text-[#3b2112] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              className="h-11 rounded-none border-[#d6c9bc] bg-white pr-10 focus-visible:ring-[#3b2112]"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "login-password-error" : undefined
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
              id="login-password-error"
              className="text-xs text-destructive"
              role="alert"
            >
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          className="h-11 w-full rounded-none bg-[#3b2112] text-sm font-medium text-white hover:bg-[#56331c]"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Signing in…</span>
            </>
          ) : (
            "Sign in"
          )}
        </Button>
      </form>

      <p className="pt-1 text-center text-sm text-muted-foreground">
        New to Stylo?{" "}
        <Link
          href="/signup"
          className="font-semibold text-[#3b2112] underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
