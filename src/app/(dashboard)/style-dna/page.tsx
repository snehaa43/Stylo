"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import {
  EmptyState,
  ErrorState,
  LoadingCardGrid,
} from "@/components/shared/states";
import { StyleDnaInsightsReport } from "@/features/style-dna/components/style-dna-insights-report";
import { getStyleDnaService } from "@/features/style-dna/services/styleDnaService";
import { useServiceQuery } from "@/hooks/use-service-query";

export default function StyleDnaPage() {
  const router = useRouter();
  const service = getStyleDnaService();
  const { data, loading, error, refetch } = useServiceQuery(
    () => service.getStyleDna(),
    []
  );

  if (loading) return <LoadingCardGrid count={2} />;
  if (error || !data) {
    return (
      <ErrorState
        message={error ?? "Unable to load your Style DNA."}
        onRetry={refetch}
      />
    );
  }

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Your Style DNA"
        description="Your personalised fashion identity generated from your Style DNA questionnaire."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link
              href={
                data.profile.questionnaireResponses
                  ? "/discover?edit=1"
                  : "/discover"
              }
            >
              {data.profile.questionnaireResponses
                ? "Edit Preferences"
                : "Take Style DNA Questionnaire"}
            </Link>
          </Button>
        }
      />

      {data.profile.questionnaireAnalysis ? (
        <StyleDnaInsightsReport
          analysis={data.profile.questionnaireAnalysis}
          onEditAnswers={() => router.push("/discover?edit=1")}
        />
      ) : (
        <EmptyState
          title="Your Style DNA is not generated yet"
          description="Answer the 10-question Style DNA questionnaire in Discover so Stylo AI can analyse your aesthetic, palette, silhouettes, and styling goals."
          action={
            <Button asChild size="sm">
              <Link href="/discover">
                Start Style DNA Questionnaire
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          }
        />
      )}
    </FadeIn>
  );
}
