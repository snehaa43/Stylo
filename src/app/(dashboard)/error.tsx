"use client";

import { useEffect } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log only non-sensitive error message
    console.error("Dashboard route error:", error.message);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg py-16 space-y-4">
      <Alert variant="destructive">
        Something went wrong while loading this page. Your other Stylo features
        remain unaffected.
      </Alert>
      <Button type="button" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
