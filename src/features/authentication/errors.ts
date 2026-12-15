export type AuthCallbackErrorCode =
  | "oauth_error"
  | "missing_code"
  | "auth_callback_failed"
  | "auth_unavailable";

const CALLBACK_ERROR_MESSAGES: Record<AuthCallbackErrorCode, string> = {
  oauth_error:
    "Sign-in with your provider was cancelled or could not be completed. Please try again.",
  missing_code:
    "The authentication link is incomplete or expired. Please request a new one.",
  auth_callback_failed:
    "We could not verify your sign-in link. It may have expired — please try again.",
  auth_unavailable:
    "Authentication is temporarily unavailable. Check your environment configuration and try again.",
};

export function getAuthCallbackErrorMessage(
  code: string | undefined
): string | null {
  if (!code) return null;
  if (code in CALLBACK_ERROR_MESSAGES) {
    return CALLBACK_ERROR_MESSAGES[code as AuthCallbackErrorCode];
  }
  return "We could not complete sign-in. Please try again.";
}

/**
 * Converts a Supabase Auth error into a clear, non-sensitive message suitable
 * for displaying in the UI. Avoids leaking internal details or secrets.
 */
export function toSafeAuthErrorMessage(
  error: { code?: string; message?: string; status?: number } | null | undefined,
  context: "login" | "signup" | "oauth" | "reset" | "update_password"
): string {
  const code = error?.code?.toLowerCase() ?? "";
  const msg = error?.message?.toLowerCase() ?? "";

  if (code === "over_request_rate_limit" || error?.status === 429) {
    return "Too many attempts. Please wait a moment and try again.";
  }

  if (context === "login") {
    if (
      code === "invalid_credentials" ||
      msg.includes("invalid login credentials")
    ) {
      return "Incorrect email or password. Please check your details and try again.";
    }
    if (code === "email_not_confirmed" || msg.includes("email not confirmed")) {
      return "Please confirm your email address before signing in. Check your inbox for the verification link.";
    }
    return "Unable to sign in right now. Please try again.";
  }

  if (context === "signup") {
    if (
      code === "user_already_exists" ||
      msg.includes("already registered") ||
      msg.includes("already exists")
    ) {
      return "An account with this email already exists. Try signing in or resetting your password.";
    }
    if (code === "weak_password") {
      return "Please choose a stronger password with at least 8 characters, including a letter and a number.";
    }
    return "Unable to create your account right now. Please try again.";
  }

  if (context === "oauth") {
    return "Unable to start Google sign-in right now. Please try again or use email and password.";
  }

  if (context === "update_password") {
    if (code === "same_password" || msg.includes("different from the old")) {
      return "Your new password must be different from your current password.";
    }
    return "Unable to update your password right now. Please request a fresh reset link and try again.";
  }

  return "Something went wrong. Please try again.";
}
