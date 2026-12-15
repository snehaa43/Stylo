"use client";

import { Suspense, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LifeBuoy, Loader2, Sparkles } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState } from "@/components/shared/states";
import { getContextualService } from "@/features/outfit-rescue/services/contextualService";
import { getWardrobeService } from "@/features/wardrobe/services/wardrobeService";
import { useServiceQuery } from "@/hooks/use-service-query";
import {
  outfitRescueSchema,
  type OutfitRescueInput,
} from "@/lib/validations/contextual";
import {
  OCCASION_LABELS,
  OCCASIONS,
  type OutfitRescueResult,
} from "@/types/domain";

function OutfitRescueContent() {
  const searchParams = useSearchParams();
  const initialItem = searchParams.get("item") ?? "";
  const contextualService = getContextualService();

  const { data: wardrobe } = useServiceQuery(
    () =>
      getWardrobeService().listItems({
        status: "available",
        page: 1,
        pageSize: 50,
      }),
    []
  );

  const [result, setResult] = useState<OutfitRescueResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refinement, setRefinement] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<OutfitRescueInput>({
    resolver: zodResolver(outfitRescueSchema),
    defaultValues: {
      question: initialItem
        ? "Give me practical ways to restyle this wardrobe item for everyday wear."
        : "",
      selectedItemId: initialItem || null,
      occasion: "college",
    },
  });

  async function onSubmit(values: OutfitRescueInput) {
    setError(null);
    try {
      const res = await contextualService.runOutfitRescue({
        ...values,
        selectedItemId: values.selectedItemId || null,
        followUpContext: refinement.trim() || null,
      });
      setResult(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Outfit Rescue could not complete right now."
      );
    }
  }

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Outfit Rescue"
        description="Solve immediate styling dilemmas — like restyling a black kurti or finding an event look from clothes you already own. Owned-wardrobe ideas are always separated from general tips."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LifeBuoy className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
            Describe your styling dilemma
          </CardTitle>
          <CardDescription>
            Optionally anchor the solution around one item from your closet.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rescue-question">What do you need help with?</Label>
              <Textarea
                id="rescue-question"
                placeholder="e.g. How can I style my black cotton kurti for a college seminar without looking too dressy?"
                aria-invalid={Boolean(errors.question)}
                {...register("question")}
              />
              {errors.question ? (
                <p className="text-xs text-destructive" role="alert">
                  {errors.question.message}
                </p>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="rescue-item">
                  Anchor wardrobe item (optional)
                </Label>
                <Select id="rescue-item" {...register("selectedItemId")}>
                  <option value="">Any available items</option>
                  {wardrobe?.items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} ({item.color})
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="rescue-occasion">Occasion</Label>
                <Select id="rescue-occasion" {...register("occasion")}>
                  {OCCASIONS.map((occ) => (
                    <option key={occ} value={occ}>
                      {OCCASION_LABELS[occ]}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              )}
              {isSubmitting ? "Finding options…" : "Get rescue options"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error ? <ErrorState message={error} /> : null}

      {result ? (
        <div className="space-y-6">
          <Alert>{result.summary}</Alert>

          {/* Owned-wardrobe suggestions */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <h2 className="font-editorial text-2xl font-medium">
                From your wardrobe
              </h2>
              <Badge variant="sage">Owned items</Badge>
            </div>
            {result.wardrobeSuggestions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No matching available items found in your wardrobe for this
                request yet.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {result.wardrobeSuggestions.map((s) => (
                  <Card key={s.title}>
                    <CardHeader>
                      <CardTitle>{s.title}</CardTitle>
                      <CardDescription>{s.explanation}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-3 gap-2">
                        {s.items.map((item) => (
                          <div
                            key={item.id}
                            className="overflow-hidden rounded-lg border border-border bg-muted/40"
                          >
                            <div className="relative aspect-[4/3]">
                              <Image
                                src={item.imageUrl}
                                alt={item.name}
                                fill
                                sizes="140px"
                                className="object-cover"
                              />
                            </div>
                            <p className="truncate p-1.5 text-[11px] font-medium">
                              {item.name}
                            </p>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        <strong className="text-foreground">Trade-off:</strong>{" "}
                        {s.tradeOff}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* General suggestions */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <h2 className="font-editorial text-2xl font-medium">
                General styling ideas
              </h2>
              <Badge variant="outline">Not from your wardrobe</Badge>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {result.generalSuggestions.map((g) => (
                <Card key={g.title}>
                  <CardHeader>
                    <CardTitle>{g.title}</CardTitle>
                    <CardDescription>{g.explanation}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      <strong className="text-foreground">Trade-off:</strong>{" "}
                      {g.tradeOff}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Refinement follow-up */}
          <Card>
            <CardHeader>
              <CardTitle>Refine these options</CardTitle>
              <CardDescription>{result.followUpPrompt}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:flex-row">
              <Textarea
                value={refinement}
                onChange={(e) => setRefinement(e.target.value)}
                placeholder="e.g. Make it suitable for light evening rain"
                className="min-h-[60px]"
              />
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting || !refinement.trim()}
                onClick={() => void onSubmit(getValues())}
              >
                Refine
              </Button>
            </CardContent>
          </Card>
        </div>
      ) : null}
    </FadeIn>
  );
}

export default function OutfitRescuePage() {
  return (
    <Suspense fallback={<div className="py-12 text-sm text-muted-foreground">Loading Outfit Rescue…</div>}>
      <OutfitRescueContent />
    </Suspense>
  );
}
