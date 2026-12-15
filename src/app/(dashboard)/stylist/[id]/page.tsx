"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarDays, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import {
  EmptyState,
  ErrorState,
  LoadingCardGrid,
} from "@/components/shared/states";
import { OutfitCard } from "@/components/stylist/outfit-card";
import { getAnalyticsService } from "@/features/analytics/services/analyticsService";
import { getStylistService } from "@/features/recommendations/services/stylistService";
import { useServiceQuery } from "@/hooks/use-service-query";

export default function OutfitDetailPage() {
  const params = useParams<{ id: string }>();
  const stylistService = getStylistService();
  const analyticsService = getAnalyticsService();

  const { data: outfit, loading, error, refetch, setData } = useServiceQuery(
    () => stylistService.getOutfit(params.id),
    [params.id]
  );

  const [instruction, setInstruction] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (loading) return <LoadingCardGrid count={1} />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!outfit) {
    return (
      <EmptyState
        title="Outfit not found"
        description="This outfit may have been removed or belongs to another account."
        action={
          <Button asChild size="sm">
            <Link href="/outfits">Back to Saved Outfits</Link>
          </Button>
        }
      />
    );
  }

  async function handleRefine(e: React.FormEvent) {
    e.preventDefault();
    if (!outfit || !instruction.trim()) return;
    setBusy(true);
    setNotice(null);
    try {
      const updated = await stylistService.refine({
        outfitId: outfit.id,
        instruction: instruction.trim(),
      });
      setData(updated);
      setInstruction("");
      setNotice("Outfit refined based on your feedback.");
    } finally {
      setBusy(false);
    }
  }

  async function handleMarkWorn() {
    if (!outfit) return;
    setBusy(true);
    try {
      await analyticsService.logWearEvent({
        outfitId: outfit.id,
        notes: "Logged from outfit details.",
      });
      setNotice("Recorded in your Outfit History as worn today.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <FadeIn className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/outfits">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Saved Outfits
          </Link>
        </Button>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => void handleMarkWorn()}
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Log as worn
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/calendar">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              Schedule
            </Link>
          </Button>
        </div>
      </div>

      <PageHeader
        title={outfit.name}
        description="Inspect items, swap a piece, refine the look, or log when you actually wear it."
      />

      {notice ? <Alert variant="success">{notice}</Alert> : null}

      <OutfitCard
        outfit={outfit}
        showDetailLink={false}
        busy={busy}
        onSave={async (o) => {
          setBusy(true);
          try {
            const updated = await stylistService.toggleSaveOutfit(
              o.id,
              !o.isSaved
            );
            setData(updated);
          } finally {
            setBusy(false);
          }
        }}
        onFeedback={async (o, type) => {
          setBusy(true);
          try {
            await stylistService.submitFeedback({
              outfitId: o.id,
              feedbackType: type,
            });
            setData({ ...o, feedback: type });
          } finally {
            setBusy(false);
          }
        }}
        onReplaceItem={async (o, itemId) => {
          setBusy(true);
          try {
            const updated = await stylistService.refine({
              outfitId: o.id,
              instruction: "Swap this individual item",
              replaceItemId: itemId,
            });
            setData(updated);
            setNotice("Item swapped with an available alternative.");
          } finally {
            setBusy(false);
          }
        }}
      />

      <Card>
        <CardHeader>
          <CardTitle>Refine this outfit</CardTitle>
          <CardDescription>
            Ask Stylo to make the look cooler, smarter, or more commute-friendly.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRefine} className="flex flex-col gap-3 sm:flex-row">
            <div className="flex-1">
              <Label htmlFor="refine-input" className="sr-only">
                Refinement instruction
              </Label>
              <Input
                id="refine-input"
                value={instruction}
                onChange={(e) => setInstruction(e.target.value)}
                placeholder="e.g. Make it more formal for an internship interview"
              />
            </div>
            <Button type="submit" disabled={busy || !instruction.trim()}>
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              Refine
            </Button>
          </form>
        </CardContent>
      </Card>
    </FadeIn>
  );
}
