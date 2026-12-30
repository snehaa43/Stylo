"use client";

import Link from "next/link";
import { Shirt } from "lucide-react";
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
import { Progress } from "@/components/ui/progress";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import {
  EmptyState,
  ErrorState,
  LoadingCardGrid,
} from "@/components/shared/states";
import { getAnalyticsService } from "@/features/analytics/services/analyticsService";
import { useServiceQuery } from "@/hooks/use-service-query";

export default function WardrobeInsightsPage() {
  const service = getAnalyticsService();
  const { data, loading, error, refetch } = useServiceQuery(
    () => service.getWardrobeInsights(),
    []
  );

  if (loading) return <LoadingCardGrid count={3} />;
  if (error || !data) {
    return (
      <ErrorState
        message={error ?? "Unable to compute wardrobe insights."}
        onRetry={refetch}
      />
    );
  }

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Wardrobe Insights & Gap Analysis"
        description="Understand how you use your clothes and where versatile additions could unlock more combinations — with measured data clearly separated from estimates."
      />

      <Alert>{data.measuredVsEstimatedNote}</Alert>

      {/* Summary metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <Badge variant="sage" className="w-fit">
              Measured
            </Badge>
            <CardDescription>Total wardrobe items</CardDescription>
            <CardTitle className="font-editorial text-3xl font-medium">
              {data.totalItems}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <Badge variant="sage" className="w-fit">
              Measured
            </Badge>
            <CardDescription>Currently available</CardDescription>
            <CardTitle className="font-editorial text-3xl font-medium">
              {data.availableItems}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <Badge variant="sage" className="w-fit">
              Measured
            </Badge>
            <CardDescription>Confirmed wear events</CardDescription>
            <CardTitle className="font-editorial text-3xl font-medium">
              {data.recordedWearEvents}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <Badge variant="outline" className="w-fit">
              Estimated
            </Badge>
            <CardDescription>Potential combinations</CardDescription>
            <CardTitle className="font-editorial text-3xl font-medium">
              {data.estimatedCombinations}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {data.totalItems === 0 ? (
        <EmptyState
          icon={Shirt}
          title="No wardrobe data yet"
          description="Add clothing items to view category and color distribution, unused items, and wardrobe gap explanations."
          action={
            <Button asChild size="sm">
              <Link href="/wardrobe/add">Add clothing item</Link>
            </Button>
          }
        />
      ) : (
        <>
          {/* Category & color distribution */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Category distribution</span>
                  <Badge variant="sage">Measured</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.categoryDistribution.map((row) => (
                  <div key={row.category} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-foreground">
                        {row.label}
                      </span>
                      <span className="text-muted-foreground">{row.count}</span>
                    </div>
                    <Progress
                      value={(row.count / Math.max(1, data.totalItems)) * 100}
                      label={`${row.label} share`}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Color distribution</span>
                  <Badge variant="sage">Measured</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {data.colorDistribution.map((row) => (
                  <Badge
                    key={row.color}
                    variant="secondary"
                    className="capitalize px-3 py-1 text-xs"
                  >
                    {row.color.replaceAll("_", " ")} · {row.count}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Items not used recently */}
          {data.unusedRecently.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Items with no recorded wear yet</CardTitle>
                <CardDescription>
                  Consider restyling these pieces before shopping for new ones.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {data.unusedRecently.map((item) => (
                  <Button key={item.id} asChild variant="outline" size="sm">
                    <Link href={`/wardrobe/${item.id}`}>{item.name}</Link>
                  </Button>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </>
      )}
    </FadeIn>
  );
}
