"use client";

import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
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
import { getWardrobeService } from "@/features/wardrobe/services/wardrobeService";
import { useServiceQuery } from "@/hooks/use-service-query";
import {
  WARDROBE_CATEGORIES,
  WARDROBE_CATEGORY_LABELS,
  type WardrobeCategory,
} from "@/types/domain";

export default function WardrobeCategoriesPage() {
  const service = getWardrobeService();
  const { data, loading, error, refetch } = useServiceQuery(
    () => service.listItems({ page: 1, pageSize: 100 }),
    []
  );

  if (loading) return <LoadingCardGrid count={6} />;
  if (error || !data) {
    return (
      <ErrorState
        message={error ?? "Unable to load wardrobe categories."}
        onRetry={refetch}
      />
    );
  }

  const countByCat = new Map<WardrobeCategory, number>();
  for (const item of data.items) {
    countByCat.set(item.category, (countByCat.get(item.category) ?? 0) + 1);
  }

  return (
    <FadeIn className="space-y-6">
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/wardrobe">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Wardrobe
          </Link>
        </Button>
      </div>

      <PageHeader
        title="Wardrobe Categories"
        description="First-class support for western, Indian ethnic (sarees, kurtas, kurtis, lehengas), and Indo-western clothing."
        actions={
          <Button asChild size="sm">
            <Link href="/wardrobe/add">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add item
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {WARDROBE_CATEGORIES.map((category) => {
          const count = countByCat.get(category) ?? 0;
          return (
            <Card key={category}>
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
                <CardTitle className="text-base">
                  {WARDROBE_CATEGORY_LABELS[category]}
                </CardTitle>
                <Badge variant={count > 0 ? "sage" : "outline"}>{count}</Badge>
              </CardHeader>
              <CardContent>
                <CardDescription>
                  {count > 0
                    ? `${count} item${count === 1 ? "" : "s"} recorded in this category.`
                    : "No items in this category yet."}
                </CardDescription>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </FadeIn>
  );
}
