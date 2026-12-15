"use client";

import Link from "next/link";
import { TrendingUp } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState, LoadingCardGrid } from "@/components/shared/states";
import { getAnalyticsService } from "@/features/analytics/services/analyticsService";
import { useServiceQuery } from "@/hooks/use-service-query";

export default function StyleEvolutionPage() {
  const service = getAnalyticsService();
  const { data, loading, error, refetch } = useServiceQuery(
    () => service.getStyleEvolution(),
    []
  );

  if (loading) return <LoadingCardGrid count={2} />;
  if (error || !data) {
    return (
      <ErrorState
        message={error ?? "Unable to load Style Evolution report."}
        onRetry={refetch}
      />
    );
  }

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Style Evolution"
        description="Track how your explicit style preferences and wardrobe habits shift over time. Every report states the exact period and data used."
        badge={<Badge variant="outline">{data.periodLabel}</Badge>}
      />

      {/* Explicit transparency about data period & sources (PRD §7.11 acceptance) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp
              className="h-4 w-4 text-accent-foreground"
              aria-hidden="true"
            />
            Report period &amp; data used
          </CardTitle>
          <CardDescription>
            Period: {data.periodLabel} · Data sources:{" "}
            {data.dataSourcesUsed.join(" · ")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!data.hasSufficientData ? (
            <Alert>
              <strong>Not enough history yet for a trend claim:</strong>{" "}
              {data.insufficientDataReason}
            </Alert>
          ) : (
            <p className="rounded-xl border border-border bg-muted/40 p-4 text-sm leading-relaxed text-foreground">
              {data.monthlySummary}
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Frequently represented styles &amp; colors</CardTitle>
            <CardDescription>Based on your recorded wardrobe</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {data.topStyles.map((s) => (
                <Badge key={s.style} variant="blush" className="capitalize">
                  {s.style.replaceAll("_", " ")} ({s.count})
                </Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {data.topColors.map((c) => (
                <Badge key={c.color} variant="secondary" className="capitalize">
                  {c.color.replaceAll("_", " ")} ({c.count})
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Most-used outfits</CardTitle>
            <CardDescription>Confirmed wear logs only</CardDescription>
          </CardHeader>
          <CardContent>
            {data.mostUsedOutfits.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No worn outfits recorded in this period.{" "}
                <Link href="/calendar" className="underline">
                  Confirm outfits in Calendar
                </Link>
                .
              </p>
            ) : (
              <ul className="divide-y divide-border text-sm">
                {data.mostUsedOutfits.map((o) => (
                  <li
                    key={o.outfitId}
                    className="flex items-center justify-between py-2"
                  >
                    <Link
                      href={`/stylist/${o.outfitId}`}
                      className="font-medium hover:underline"
                    >
                      {o.outfitName}
                    </Link>
                    <Badge variant="outline">{o.wearCount}×</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent explicit preference changes</CardTitle>
            <CardDescription>
              Logged from Onboarding, Discover, and AI Stylist feedback
            </CardDescription>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/style-dna">Edit Style DNA</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {data.recentPreferenceChanges.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No explicit preference changes recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {data.recentPreferenceChanges.map((change, idx) => (
                <li
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <span className="font-medium text-foreground">
                    {change.preference}
                  </span>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary" className="capitalize">
                      {change.sentiment}
                    </Badge>
                    <Badge variant="outline" className="capitalize">
                      {change.source}
                    </Badge>
                    <span>
                      {new Date(change.recordedAt).toLocaleDateString()}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </FadeIn>
  );
}
