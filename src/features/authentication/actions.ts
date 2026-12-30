"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  isLocalDemoHostname,
  isLocalDevEnvironment,
  LOCAL_DEMO_COOKIE,
  LOCAL_DEMO_UI_COOKIE,
} from "@/lib/auth/local-demo";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type ResetPasswordInput,
  type SignupInput,
} from "@/lib/validations/auth";
import { sanitizeRedirectPath } from "@/utils/redirect";
import { toSafeAuthErrorMessage } from "./errors";

export interface AuthActionResult {
  status: "idle" | "success" | "verify_email" | "error";
  message?: string;
  code?: "email_not_confirmed";
}

async function getRequestOrigin(): Promise<string> {
  const headerList = await headers();
  const origin = headerList.get("origin");
  if (origin && (origin.startsWith("http://") || origin.startsWith("https://"))) {
    return origin;
  }

  const forwardedHost = headerList.get("x-forwarded-host");
  const host = forwardedHost ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  if (host) {
    return `${proto}://${host}`;
  }

  return "http://localhost:3000";
}

export async function signUpAction(
  input: SignupInput
): Promise<AuthActionResult> {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ??
        "Please check your registration details.",
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "Authentication is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const supabase = await createClient();
  const origin = await getRequestOrigin();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.name,
      },
      emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
    },
  });

  if (error) {
    return {
      status: "error",
      message: toSafeAuthErrorMessage(error, "signup"),
    };
  }

  // Supabase returns an empty identities array when email already exists and
  // enumeration protection is enabled.
  if (data.user && data.user.identities && data.user.identities.length === 0) {
    return {
      status: "error",
      message:
        "An account with this email already exists. Try signing in or resetting your password.",
    };
  }

  if (data.session) {
    redirect("/dashboard");
  }

  return {
    status: "verify_email",
    message:
      "Account created! Check your email for a confirmation link to finish signing in.",
  };
}

export async function signInAction(
  input: LoginInput,
  nextPath?: string
): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Please enter your email and password.",
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "Authentication is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    const errCode = error.code?.toLowerCase() ?? "";
    const errMsg = error.message?.toLowerCase() ?? "";
    const isUnconfirmed =
      errCode === "email_not_confirmed" ||
      errMsg.includes("email not confirmed");

    return {
      status: "error",
      message: toSafeAuthErrorMessage(error, "login"),
      ...(isUnconfirmed ? { code: "email_not_confirmed" as const } : {}),
    };
  }

  redirect(sanitizeRedirectPath(nextPath, "/dashboard"));
}

export async function resendVerificationEmailAction(
  email: string
): Promise<AuthActionResult> {
  const parsed = forgotPasswordSchema.safeParse({ email });
  if (!parsed.success) {
    return {
      status: "error",
      message: "Enter a valid email address to resend verification.",
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "Authentication is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const supabase = await createClient();
  const origin = await getRequestOrigin();

  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/dashboard`,
    },
  });

  if (error) {
    return {
      status: "error",
      message: toSafeAuthErrorMessage(error, "reset"),
    };
  }

  return {
    status: "success",
    message:
      "Confirmation email resent. Please check your inbox and spam folder.",
  };
}

export async function signInWithGoogleAction(
  nextPath?: string
): Promise<AuthActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "Authentication is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const supabase = await createClient();
  const origin = await getRequestOrigin();
  const safeNext = sanitizeRedirectPath(nextPath, "/dashboard");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
    },
  });

  if (error || !data.url) {
    return {
      status: "error",
      message: toSafeAuthErrorMessage(error, "oauth"),
    };
  }

  redirect(data.url);
}

export async function signInAsLocalDemoAction(
  nextPath?: string
): Promise<AuthActionResult> {
  if (!isLocalDevEnvironment()) {
    return {
      status: "error",
      message: "Demo login is only available in local development.",
    };
  }

  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  if (!isLocalDemoHostname(host)) {
    return {
      status: "error",
      message: "Demo login is restricted to localhost.",
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(LOCAL_DEMO_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  cookieStore.set(LOCAL_DEMO_UI_COOKIE, "1", {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });

  redirect(sanitizeRedirectPath(nextPath, "/dashboard"));
}

export async function signOutAction(): Promise<void> {
  if (isLocalDevEnvironment()) {
    const cookieStore = await cookies();
    cookieStore.delete(LOCAL_DEMO_COOKIE);
    cookieStore.delete(LOCAL_DEMO_UI_COOKIE);
  }

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }

  redirect("/login");
}

export async function requestPasswordResetAction(
  input: ForgotPasswordInput
): Promise<AuthActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Enter a valid email address.",
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "Authentication is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const supabase = await createClient();
  const origin = await getRequestOrigin();

  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${origin}/auth/callback?next=/reset-password`,
    }
  );

  // Only surface rate-limit errors; otherwise return a generic confirmation so
  // we do not reveal whether an email is registered.
  if (error && (error.status === 429 || error.code === "over_request_rate_limit")) {
    return {
      status: "error",
      message: toSafeAuthErrorMessage(error, "reset"),
    };
  }

  return {
    status: "success",
    message:
      "If an account exists for that email address, we've sent a password reset link. Check your inbox and spam folder.",
  };
}

export async function updatePasswordAction(
  input: ResetPasswordInput
): Promise<AuthActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ?? "Please enter a valid new password.",
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      status: "error",
      message:
        "Authentication is not configured yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      status: "error",
      message:
        "Your session has expired. Please request a new password reset link.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return {
      status: "error",
      message: toSafeAuthErrorMessage(error, "update_password"),
    };
  }

  return {
    status: "success",
    message: "Your password has been updated.",
  };
}
