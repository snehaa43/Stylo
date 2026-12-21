"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingCardGrid } from "@/components/shared/states";
import { StyleDnaQuestionnaire } from "@/features/style-dna/components/style-dna-questionnaire";

function DiscoverContent() {
  const searchParams = useSearchParams();
  const initialEdit = searchParams.get("edit") === "1";

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Discover Style Inspiration"
        description="Complete the 10-question Style DNA questionnaire so Stylo AI can analyse your aesthetic, palette, silhouettes, lifestyle, and styling goals."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/style-dna">View Style DNA</Link>
          </Button>
        }
      />

      <StyleDnaQuestionnaire mode="discover" initialEdit={initialEdit} />
    </FadeIn>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense fallback={<LoadingCardGrid count={2} />}>
      <DiscoverContent />
    </Suspense>
  );
}
