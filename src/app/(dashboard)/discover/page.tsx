"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import { StyleDnaQuestionnaire } from "@/features/style-dna/components/style-dna-questionnaire";

export default function DiscoverPage() {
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

      <StyleDnaQuestionnaire mode="discover" />
    </FadeIn>
  );
}
