"use client";

import { useState, useTransition } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { signInWithDemoAction } from "@/features/authentication/actions";

interface DemoLoginButtonProps {
  nextPath?: string;
}

export function DemoLoginButton({ nextPath }: DemoLoginButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleDemoSignIn() {
    setErrorMessage(null);
    startTransition(async () => {
      const result = await signInWithDemoAction(nextPath);
      if (result?.status === "error" && result.message) {
        setErrorMessage(result.message);
      }
    });
  }

  return (
    <div className="space-y-2.5">
      <Button
        type="button"
        variant="secondary"
        className="w-full"
        onClick={handleDemoSignIn}
        disabled={isPending}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{isPending ? "Opening demo…" : "Continue with Demo Account"}</span>
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        Local MVP preview — works without Supabase (disabled in production).
      </p>
      {errorMessage ? (
        <Alert variant="destructive">{errorMessage}</Alert>
      ) : null}
    </div>
  );
}
