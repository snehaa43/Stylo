"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Compass, ThumbsDown, ThumbsUp } from "lucide-react";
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
import { PageHeader } from "@/components/shared/page-header";
import {
  EmptyState,
  ErrorState,
  LoadingCardGrid,
} from "@/components/shared/states";
import { getStyleDnaService } from "@/features/style-dna/services/styleDnaService";
import { useServiceQuery } from "@/hooks/use-service-query";
import { STYLE_TAG_LABELS, type InspirationCard } from "@/types/domain";

export default function DiscoverPage() {
  const service = getStyleDnaService();
  const { data: cards, loading, error, refetch } = useServiceQuery(
    () => service.getInspirationCards(),
    []
  );

  const [votes, setVotes] = useState<Record<string, "like" | "dislike">>({});
  const [notice, setNotice] = useState<string | null>(null);

  async function handleVote(card: InspirationCard, sentiment: "like" | "dislike") {
    setVotes((prev) => ({ ...prev, [card.id]: sentiment }));
    try {
      await service.recordSignal({
        preferenceType: "inspiration",
        preferenceValue: card.title,
        sentiment,
        source: "discover",
      });
      setNotice(
        `Saved ${sentiment === "like" ? "like" : "dislike"} signal for "${card.title}" to your Style DNA history.`
      );
    } catch {
      setNotice("Could not record feedback right now. Please try again.");
    }
  }

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Discover Style Inspiration"
        description="React to western, ethnic, and Indo-western looks. Your feedback is recorded with a timestamp and helps refine your Style DNA."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/style-dna">View Style DNA</Link>
          </Button>
        }
      />

      {notice ? <Alert variant="success">{notice}</Alert> : null}

      {loading ? <LoadingCardGrid count={3} /> : null}
      {error ? <ErrorState message={error} onRetry={refetch} /> : null}

      {!loading && !error && cards && cards.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No inspiration cards available"
          description="Check back later or edit your Style DNA directly."
        />
      ) : null}

      {!loading && !error && cards && cards.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <Card key={card.id} className="flex flex-col justify-between overflow-hidden">
              <div>
                <div className="relative aspect-[4/3] w-full bg-muted/40">
                  <Image
                    src={card.imageUrl}
                    alt={card.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                  <div className="absolute left-3 top-3">
                    <Badge variant="secondary" className="capitalize">
                      {card.culturalContext.replaceAll("_", "-")}
                    </Badge>
                  </div>
                </div>
                <CardHeader className="pb-3">
                  <CardTitle className="font-editorial text-xl font-medium">
                    {card.title}
                  </CardTitle>
                  <CardDescription className="leading-relaxed">
                    {card.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-1.5 pt-0">
                  <Badge variant="blush">{STYLE_TAG_LABELS[card.style]}</Badge>
                  <Badge variant="outline" className="capitalize">
                    {card.occasion.replaceAll("_", " ")}
                  </Badge>
                  {card.colors.map((c) => (
                    <Badge key={c} variant="outline" className="capitalize">
                      {c.replaceAll("_", " ")}
                    </Badge>
                  ))}
                </CardContent>
              </div>
              <CardFooter className="flex items-center justify-between gap-2 border-t border-border pt-4">
                <Button
                  type="button"
                  size="sm"
                  variant={votes[card.id] === "dislike" ? "destructive" : "outline"}
                  onClick={() => void handleVote(card, "dislike")}
                  aria-pressed={votes[card.id] === "dislike"}
                >
                  <ThumbsDown className="h-4 w-4" aria-hidden="true" />
                  Dislike
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={votes[card.id] === "like" ? "default" : "secondary"}
                  onClick={() => void handleVote(card, "like")}
                  aria-pressed={votes[card.id] === "like"}
                >
                  <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                  Like
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : null}
    </FadeIn>
  );
}
