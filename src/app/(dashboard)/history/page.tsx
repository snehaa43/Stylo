"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, History } from "lucide-react";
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
import {
  EmptyState,
  ErrorState,
  LoadingCardGrid,
} from "@/components/shared/states";
import { getAnalyticsService } from "@/features/analytics/services/analyticsService";
import { useServiceQuery } from "@/hooks/use-service-query";

export default function OutfitHistoryPage() {
  const service = getAnalyticsService();
  const [page, setPage] = useState(1);

  const { data, loading, error, refetch } = useServiceQuery(
    () => service.listHistory(page, 10),
    [page]
  );

  if (loading) return <LoadingCardGrid count={2} />;
  if (error || !data) {
    return (
      <ErrorState
        message={error ?? "Unable to load outfit history."}
        onRetry={refetch}
      />
    );
  }

  // Detect repeated outfits across recorded history (PRD §3.1 E, §7.10)
  const counts = new Map<string, { name: string; count: number }>();
  for (const entry of data.items) {
    const prev = counts.get(entry.outfitId);
    counts.set(entry.outfitId, {
      name: entry.outfitName,
      count: (prev?.count ?? 0) + 1,
    });
  }
  const repeated = Array.from(counts.values()).filter((c) => c.count > 1);

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Outfit History"
        description="Confirmed outfits you actually wore — separate from future plans. Used for repetition awareness and accurate wear counts."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/calendar">Open Calendar</Link>
          </Button>
        }
      />

      {repeated.length > 0 ? (
        <Alert>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              Repeated recently:{" "}
              <strong>
                {repeated.map((r) => `${r.name} (${r.count}×)`).join(", ")}
              </strong>
              . Want a fresh alternative from your closet?
            </span>
            <Button asChild size="sm" variant="outline">
              <Link href="/stylist">Explore alternatives</Link>
            </Button>
          </div>
        </Alert>
      ) : null}

      {data.items.length === 0 ? (
        <EmptyState
          icon={History}
          title="No confirmed wear history yet"
          description="Mark a scheduled look as Worn in Outfit Calendar or log an outfit from its detail page."
          action={
            <Button asChild size="sm">
              <Link href="/calendar">Go to Calendar</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {data.items.map((entry) => (
              <Card key={entry.id}>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <CheckCircle2
                        className="h-4 w-4 text-[var(--success)]"
                        aria-hidden="true"
                      />
                      <Link
                        href={`/stylist/${entry.outfitId}`}
                        className="hover:underline"
                      >
                        {entry.outfitName}
                      </Link>
                    </CardTitle>
                    <CardDescription>
                      Worn on{" "}
                      <time dateTime={entry.wornAt}>
                        {new Date(entry.wornAt).toLocaleDateString()}
                      </time>
                      {entry.notes ? ` · ${entry.notes}` : ""}
                    </CardDescription>
                  </div>
                  <Badge variant="secondary" className="capitalize">
                    {entry.occasion.replaceAll("_", " ")}
                  </Badge>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-1.5">
                  {entry.items.map((item) => (
                    <Badge key={item.id} variant="outline">
                      {item.name}
                    </Badge>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
            <span>
              Showing {data.items.length} of {data.total} wear events
            </span>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!data.hasMore}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </FadeIn>
  );
}
