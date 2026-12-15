"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getStyleDnaService } from "@/features/style-dna/services/styleDnaService";
import { updateProfileAction } from "@/features/profile/actions";

export default function OnboardingBudgetPage() {
  const router = useRouter();
  const [budget, setBudget] = useState("5000");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function finishOnboarding(saveBudget: boolean) {
    setError(null);
    startTransition(async () => {
      try {
        const dnaService = getStyleDnaService();
        const { profile } = await dnaService.getStyleDna();
        await dnaService.saveStyleDna({
          preferredStyles: profile.preferredStyles,
          preferredColors: profile.preferredColors,
          preferredFits: profile.preferredFits,
          dislikedStyles: profile.dislikedStyles,
          comfortPreferences: profile.comfortPreferences,
          onboardingCompleted: true,
        });

        if (saveBudget && budget.trim()) {
          const parsed = Number(budget.trim());
          if (!Number.isFinite(parsed) || parsed < 0) {
            setError("Enter a valid non-negative budget amount.");
            return;
          }
          await updateProfileAction({
            name: "Stylo Member",
            avatarUrl: "",
            budget: budget.trim(),
          }).catch(() => undefined);
        }

        router.push("/onboarding/complete");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not complete onboarding."
        );
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-editorial text-2xl font-medium">
          Clothing budget (optional)
        </CardTitle>
        <CardDescription>
          Used only when you run Smart Buy checks to compare a potential
          purchase against your comfort zone. Stylo never pressures you to buy.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {error ? <Alert variant="destructive">{error}</Alert> : null}

        <div className="space-y-2">
          <Label htmlFor="onboarding-budget">Monthly clothing budget (INR)</Label>
          <Input
            id="onboarding-budget"
            type="number"
            min="0"
            step="100"
            placeholder="e.g. 5000"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            Leave blank or skip if you prefer not to set a clothing budget.
          </p>
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <Button asChild variant="outline">
          <Link href="/onboarding/preferences">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
        </Button>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            disabled={isPending}
            onClick={() => finishOnboarding(false)}
          >
            Skip
          </Button>
          <Button
            type="button"
            disabled={isPending}
            onClick={() => finishOnboarding(true)}
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : null}
            Finish setup
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
