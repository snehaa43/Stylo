"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark, Sparkles } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import {
  EmptyState,
  ErrorState,
  LoadingCardGrid,
} from "@/components/shared/states";
import { OutfitCard } from "@/components/stylist/outfit-card";
import { getStylistService } from "@/features/recommendations/services/stylistService";
import { useServiceQuery } from "@/hooks/use-service-query";
import type { Outfit } from "@/types/domain";

export default function SavedOutfitsPage() {
  const service = getStylistService();
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState<string | null>(null);

  const { data, loading, error, refetch, setData } = useServiceQuery(
    () => service.listSavedOutfits(page, 6),
    [page]
  );

  async function handleUnsave(outfit: Outfit) {
    await service.toggleSaveOutfit(outfit.id, false);
    setData((prev) =>
      prev
        ? {
            ...prev,
            items: prev.items.filter((o) => o.id !== outfit.id),
            total: Math.max(0, prev.total - 1),
          }
        : prev
    );
    setNotice(`Removed "${outfit.name}" from Saved Outfits.`);
  }

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Saved Outfits"
        description="Manage your favorite wardrobe combinations and schedule them on your Outfit Calendar."
        actions={
          <Button asChild size="sm">
            <Link href="/stylist">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Generate new outfit
            </Link>
          </Button>
        }
      />

      {notice ? <Alert variant="success">{notice}</Alert> : null}
      {loading ? <LoadingCardGrid count={2} /> : null}
      {error ? <ErrorState message={error} onRetry={refetch} /> : null}

      {!loading && !error && data && data.items.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved outfits yet"
          description="Generate looks in AI Stylist and click Save outfit to collect your go-to combinations."
          action={
            <Button asChild size="sm">
              <Link href="/stylist">Open AI Stylist</Link>
            </Button>
          }
        />
      ) : null}

      {!loading && !error && data && data.items.length > 0 ? (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            {data.items.map((outfit) => (
              <OutfitCard
                key={outfit.id}
                outfit={outfit}
                onSave={(o) => void handleUnsave(o)}
              />
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
            <span>
              Showing {data.items.length} of {data.total} saved outfits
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
      ) : null}
    </FadeIn>
  );
}
