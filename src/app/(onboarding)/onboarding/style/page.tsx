"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2, ThumbsDown, ThumbsUp } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { ErrorState, LoadingCardGrid } from "@/components/shared/states";
import { getStyleDnaService } from "@/features/style-dna/services/styleDnaService";
import { useServiceQuery } from "@/hooks/use-service-query";
import { STYLE_TAG_LABELS, STYLE_TAGS } from "@/types/domain";
import { cn } from "@/utils/cn";

export default function OnboardingStylePage() {
  const router = useRouter();
  const service = getStyleDnaService();

  const { data, loading, error, refetch } = useServiceQuery(async () => {
    const [dna, cards] = await Promise.all([
      service.getStyleDna(),
      service.getInspirationCards(),
    ]);
    return { dna, cards };
  }, []);

  const [selectedStyles, setSelectedStyles] = useState<string[] | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [cardReactions, setCardReactions] = useState<
    Record<string, "like" | "dislike">
  >({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const activeStyles = selectedStyles ?? data?.dna.profile.preferredStyles ?? [];

  function toggleStyle(tag: string) {
    setSelectedStyles((prev) => {
      const base = prev ?? data?.dna.profile.preferredStyles ?? [];
      return base.includes(tag)
        ? base.filter((t) => t !== tag)
        : [...base, tag];
    });
  }

  async function handleCardVote(
    cardId: string,
    title: string,
    style: string,
    sentiment: "like" | "dislike"
  ) {
    setCardReactions((prev) => ({ ...prev, [cardId]: sentiment }));
    if (sentiment === "like" && !activeStyles.includes(style)) {
      toggleStyle(style);
    }
    try {
      await service.recordSignal({
        preferenceType: "inspiration",
        preferenceValue: title,
        sentiment,
        source: "onboarding",
      });
    } catch {
      // Non-blocking feedback signal
    }
    if (data && cardIndex < data.cards.length - 1) {
      setCardIndex((i) => i + 1);
    }
  }

  async function handleNext() {
    if (!data) return;
    setSaving(true);
    setSaveError(null);
    try {
      await service.saveStyleDna({
        preferredStyles: activeStyles,
        preferredColors: data.dna.profile.preferredColors,
        preferredFits: data.dna.profile.preferredFits,
        dislikedStyles: data.dna.profile.dislikedStyles,
        comfortPreferences: data.dna.profile.comfortPreferences,
      });
      router.push("/onboarding/preferences");
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Could not save style preferences."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingCardGrid count={2} />;
  if (error || !data) {
    return <ErrorState message={error ?? "Unable to load style setup."} onRetry={refetch} />;
  }

  const currentCard = data.cards[cardIndex];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-editorial text-2xl font-medium">
          Discover your style
        </CardTitle>
        <CardDescription>
          Pick styles that feel like you — including Indian ethnic and
          Indo-western looks — and react to a few inspiration cards.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-8">
        {saveError ? <Alert variant="destructive">{saveError}</Alert> : null}

        {/* Style questionnaire chips */}
        <div className="space-y-3">
          <h2 className="font-sans text-sm font-semibold text-foreground">
            1. Which aesthetics resonate with you?
          </h2>
          <div className="flex flex-wrap gap-2">
            {STYLE_TAGS.map((tag) => {
              const selected = activeStyles.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleStyle(tag)}
                  aria-pressed={selected}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-muted"
                  )}
                >
                  {STYLE_TAG_LABELS[tag]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Swipe / like-dislike inspiration card */}
        {currentCard ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-sans text-sm font-semibold text-foreground">
                2. Inspiration check ({cardIndex + 1} of {data.cards.length})
              </h2>
              <Badge variant="outline" className="capitalize">
                {currentCard.culturalContext.replaceAll("_", "-")}
              </Badge>
            </div>

            <FadeIn key={currentCard.id}>
              <div className="grid gap-4 rounded-xl border border-border bg-muted/35 p-4 sm:grid-cols-12 sm:items-center">
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-border bg-card sm:col-span-5">
                  <Image
                    src={currentCard.imageUrl}
                    alt={currentCard.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 260px"
                    className="object-cover"
                  />
                </div>
                <div className="space-y-3 sm:col-span-7">
                  <div>
                    <h3 className="font-editorial text-xl font-medium text-foreground">
                      {currentCard.title}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {currentCard.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="secondary">
                      {STYLE_TAG_LABELS[currentCard.style]}
                    </Badge>
                    {currentCard.colors.map((c) => (
                      <Badge key={c} variant="outline" className="capitalize">
                        {c.replaceAll("_", " ")}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      type="button"
                      size="sm"
                      variant={
                        cardReactions[currentCard.id] === "dislike"
                          ? "destructive"
                          : "outline"
                      }
                      onClick={() =>
                        void handleCardVote(
                          currentCard.id,
                          currentCard.title,
                          currentCard.style,
                          "dislike"
                        )
                      }
                    >
                      <ThumbsDown className="h-4 w-4" aria-hidden="true" />
                      Not for me
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={
                        cardReactions[currentCard.id] === "like"
                          ? "default"
                          : "secondary"
                      }
                      onClick={() =>
                        void handleCardVote(
                          currentCard.id,
                          currentCard.title,
                          currentCard.style,
                          "like"
                        )
                      }
                    >
                      <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                      Like this look
                    </Button>
                  </div>
                </div>
              </div>
            </FadeIn>
          </div>
        ) : null}
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <Button asChild variant="outline">
          <Link href="/onboarding/profile">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
        </Button>
        <Button type="button" onClick={() => void handleNext()} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          Continue
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </CardFooter>
    </Card>
  );
}
