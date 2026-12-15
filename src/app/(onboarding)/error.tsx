"use client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function OnboardingError({ reset }: { reset: () => void }) {
  return (
    <div className="space-y-4">
      <Alert variant="destructive">
        Something went wrong during onboarding setup. Please try again.
      </Alert>
      <Button type="button" onClick={reset}>
        Retry
      </Button>
    </div>
  );
}
