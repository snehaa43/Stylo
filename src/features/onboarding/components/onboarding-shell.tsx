"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Progress } from "@/components/ui/progress";
import { SampleDataBadge } from "@/components/shared/sample-data-badge";
import { StyloWordmark } from "@/components/shared/stylo-wordmark";

const STEPS = [
  { href: "/onboarding", label: "Welcome" },
  { href: "/onboarding/profile", label: "Profile" },
  { href: "/onboarding/style", label: "Style Discovery" },
  { href: "/onboarding/preferences", label: "Preferences" },
  { href: "/onboarding/budget", label: "Budget" },
  { href: "/onboarding/complete", label: "Complete" },
] as const;

export function OnboardingShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const stepIndex = Math.max(
    0,
    STEPS.findIndex((s) => s.href === pathname)
  );
  const progressValue = ((stepIndex + 1) / STEPS.length) * 100;

  return (
    <div className="flex min-h-screen flex-col bg-transparent">
      <header className="border-b border-border bg-background/85 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              aria-label="Stylo"
              className="inline-flex items-center text-foreground transition-opacity hover:opacity-80"
            >
              <StyloWordmark sizeClassName="h-6" />
            </Link>
            <SampleDataBadge />
          </div>
          <Link
            href="/dashboard"
            className="text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Exit to dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto w-full max-w-3xl px-4 pt-6 sm:px-6">
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Step {stepIndex + 1} of {STEPS.length}:{" "}
            <strong className="font-medium text-foreground">
              {STEPS[stepIndex]?.label}
            </strong>
          </span>
          <span>{Math.round(progressValue)}%</span>
        </div>
        <Progress
          value={progressValue}
          label={`Onboarding step ${stepIndex + 1} of ${STEPS.length}`}
        />
      </div>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
