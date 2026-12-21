"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { StyleDnaQuestionnaire } from "@/features/style-dna/components/style-dna-questionnaire";

export default function OnboardingStylePage() {
  return (
    <FadeIn className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Step 2 · Style DNA Discovery
          </p>
          <h1 className="mt-1 font-editorial text-2xl text-foreground sm:text-3xl">
            Build your personal Style DNA
          </h1>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/onboarding/profile">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Profile
          </Link>
        </Button>
      </div>

      <StyleDnaQuestionnaire mode="onboarding" />
    </FadeIn>
  );
}
