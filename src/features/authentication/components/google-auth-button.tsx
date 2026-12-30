"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { signInWithGoogleAction } from "@/features/authentication/actions";

interface GoogleAuthButtonProps {
  label?: string;
  nextPath?: string;
}

export function GoogleAuthButton({
  label = "Continue with Google",
  nextPath,
}: GoogleAuthButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleClick() {
    setErrorMessage(null);
    startTransition(async () => {
      const result = await signInWithGoogleAction(nextPath);
      if (result?.status === "error" && result.message) {
        setErrorMessage(result.message);
      }
    });
  }

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        className="h-9 w-full rounded-none border-[#d6c9bc] bg-white text-xs font-medium text-[#3b2112] hover:bg-[#faf7f2] sm:h-11 sm:text-sm"
        onClick={handleClick}
        disabled={isPending}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.02c-1.08.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.95H1.29v3.11A12 12 0 0 0 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.3 14.27a7.2 7.2 0 0 1 0-4.54V6.62H1.29a12 12 0 0 0 0 10.76l4.01-3.11Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.78c1.76 0 3.35.61 4.6 1.8l3.45-3.45C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l4.01 3.11c.94-2.84 3.58-4.95 6.7-4.95Z"
            />
          </svg>
        )}
        <span>{label}</span>
      </Button>
      {errorMessage ? (
        <Alert variant="destructive">{errorMessage}</Alert>
      ) : null}
    </div>
  );
}
