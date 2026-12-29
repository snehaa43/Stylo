"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bookmark, Loader2, RefreshCw, Sparkles } from "lucide-react";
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
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState, ErrorState } from "@/components/shared/states";
import { CompleteYourLook } from "@/components/stylist/complete-your-look";
import { OutfitCard } from "@/components/stylist/outfit-card";
import { getAffiliateService } from "@/features/affiliate/services/affiliateService";
import { getStylistService } from "@/features/recommendations/services/stylistService";
import {
  recommendOutfitsSchema,
  type RecommendOutfitsInput,
} from "@/lib/validations/stylist";
import {
  OCCASION_LABELS,
  OCCASIONS,
  STYLE_TAG_LABELS,
  STYLE_TAGS,
  type MatchedAffiliateProduct,
  type Outfit,
} from "@/types/domain";

export default function StylistPage() {
  const service = getStylistService();
  const affiliateService = getAffiliateService();
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [affiliateProducts, setAffiliateProducts] = useState<
    MatchedAffiliateProduct[]
  >([]);
  const [affiliateLoading, setAffiliateLoading] = useState(false);
  const [affiliateDisclosure, setAffiliateDisclosure] = useState<
    string | undefined
  >(undefined);
  const [activeOccasion, setActiveOccasion] = useState<string | null>(null);
  const affiliateRequestRef = useRef(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [refineNote, setRefineNote] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    formState: { isSubmitting },
  } = useForm({
    resolver: zodResolver(recommendOutfitsSchema),
    defaultValues: {
      occasion: "college" as const,
      style: "minimal",
      weatherOverride: "",
      comfort: "breathable fabrics",
      commute: "",
      extraRequirements: "",
      location: "",
      count: 3,
    },
  });

  async function loadAffiliateMatches(
    generatedOutfits: Outfit[],
    occasion: string,
    style?: string
  ) {
    const requestId = ++affiliateRequestRef.current;
    if (generatedOutfits.length === 0) {
      setAffiliateProducts([]);
      setAffiliateLoading(false);
      return;
    }

    setAffiliateLoading(true);
    try {
      const response = await affiliateService.recommendForOutfits({
        outfitIds: generatedOutfits.map((o) => o.id),
        occasion,
        style,
      });
      if (affiliateRequestRef.current !== requestId) return;
      setAffiliateProducts(response.products);
      setAffiliateDisclosure(response.disclosure);
    } catch {
      // Affiliate failures must never break or distract from outfit recommendations.
      if (affiliateRequestRef.current !== requestId) return;
      setAffiliateProducts([]);
    } finally {
      if (affiliateRequestRef.current === requestId) {
        setAffiliateLoading(false);
      }
    }
  }

  async function onSubmit(values: RecommendOutfitsInput) {
    setError(null);
    setNotice(null);
    affiliateRequestRef.current += 1;
    setAffiliateProducts([]);
    setAffiliateLoading(false);
    try {
      const result = await service.recommend({
        ...values,
        weatherOverride: values.weatherOverride?.trim() || null,
        comfort: values.comfort?.trim() || null,
        commute: values.commute?.trim() || null,
        extraRequirements: values.extraRequirements?.trim() || null,
        location: values.location?.trim() || null,
      });
      setOutfits(result.outfits);
      setActiveOccasion(values.occasion);
      if (result.notice) {
        setNotice(result.notice);
      }
      // Load complementary Amazon affiliate products asynchronously after outfits render.
      if (result.outfits.length > 0) {
        void loadAffiliateMatches(result.outfits, values.occasion, values.style);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not generate outfit recommendations right now."
      );
    }
  }

  async function handleSave(outfit: Outfit) {
    setBusyId(outfit.id);
    try {
      const updated = await service.toggleSaveOutfit(outfit.id, !outfit.isSaved);
      setOutfits((prev) => prev.map((o) => (o.id === outfit.id ? updated : o)));
      setNotice(
        updated.isSaved
          ? `Saved "${updated.name}" to your Saved Outfits.`
          : `Removed "${updated.name}" from Saved Outfits.`
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleFeedback(outfit: Outfit, type: "like" | "dislike") {
    setBusyId(outfit.id);
    try {
      await service.submitFeedback({ outfitId: outfit.id, feedbackType: type });
      setOutfits((prev) =>
        prev.map((o) => (o.id === outfit.id ? { ...o, feedback: type } : o))
      );
      setNotice(`Recorded your ${type} feedback for "${outfit.name}".`);
    } finally {
      setBusyId(null);
    }
  }

  async function handleReplaceItem(outfit: Outfit, itemId: string) {
    setBusyId(outfit.id);
    try {
      const refined = await service.refine({
        outfitId: outfit.id,
        instruction:
          refineNote.trim() || "Swap this piece for another available wardrobe item",
        replaceItemId: itemId,
      });
      setOutfits((prev) => prev.map((o) => (o.id === outfit.id ? refined : o)));
      setNotice(`Swapped item in "${refined.name}".`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="AI Stylist"
        description="Generate personalized outfit combinations using only available items from your own wardrobe, complete with explanations and context transparency."
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href="/outfits">
              <Bookmark className="h-4 w-4" aria-hidden="true" />
              Saved Outfits
            </Link>
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Choose your context</CardTitle>
          <CardDescription>
            Override weather or add commute and dress-code requirements. Items
            marked in laundry or archived are automatically excluded.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="stylist-occasion">Occasion</Label>
                <Select id="stylist-occasion" {...register("occasion")}>
                  {OCCASIONS.map((occ) => (
                    <option key={occ} value={occ}>
                      {OCCASION_LABELS[occ]}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="stylist-style">Preferred style</Label>
                <Select id="stylist-style" {...register("style")}>
                  {STYLE_TAGS.map((tag) => (
                    <option key={tag} value={tag}>
                      {STYLE_TAG_LABELS[tag]}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="stylist-weather">
                  Weather override (optional)
                </Label>
                <Input
                  id="stylist-weather"
                  placeholder="e.g. Humid 31°C, light rain"
                  {...register("weatherOverride")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="stylist-comfort">Comfort preference</Label>
                <Input
                  id="stylist-comfort"
                  placeholder="e.g. breathable fabrics, all-day walking"
                  {...register("comfort")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="stylist-commute">Commute (optional)</Label>
                <Input
                  id="stylist-commute"
                  placeholder="e.g. Metro + 15 min walk"
                  {...register("commute")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="stylist-location">
                  City for live weather (optional)
                </Label>
                <Input
                  id="stylist-location"
                  placeholder="e.g. Mumbai, Bengaluru"
                  {...register("location")}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="stylist-extra">Extra requirements (optional)</Label>
              <Textarea
                id="stylist-extra"
                placeholder="e.g. Presenting in front of faculty, avoid heavy layers"
                {...register("extraRequirements")}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                )}
                {isSubmitting
                  ? "Building combinations…"
                  : "Generate outfit recommendations"}
              </Button>

              {outfits.length > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={() =>
                    void onSubmit(
                      recommendOutfitsSchema.parse(getValues())
                    )
                  }
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Regenerate
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      {error ? <ErrorState message={error} /> : null}
      {notice ? <Alert variant="success">{notice}</Alert> : null}

      {outfits.length === 0 && !isSubmitting ? (
        <EmptyState
          icon={Sparkles}
          title="Ready to style your wardrobe"
          description="Select an occasion above and click Generate outfit recommendations. Every suggestion references only verified, available items you own."
        />
      ) : null}

      {outfits.length > 0 ? (
        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-editorial text-2xl font-medium text-foreground">
              Recommended outfits ({outfits.length})
            </h2>
            <Input
              value={refineNote}
              onChange={(e) => setRefineNote(e.target.value)}
              placeholder="Optional swap note before clicking Swap on an item…"
              aria-label="Optional swap note"
              className="sm:max-w-xs"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {outfits.map((outfit) => (
              <OutfitCard
                key={outfit.id}
                outfit={outfit}
                busy={busyId === outfit.id}
                onSave={(o) => void handleSave(o)}
                onFeedback={(o, t) => void handleFeedback(o, t)}
                onReplaceItem={(o, id) => void handleReplaceItem(o, id)}
              />
            ))}
          </div>
        </section>
      ) : null}

      {outfits.length > 0 ? (
        <CompleteYourLook
          products={affiliateProducts}
          loading={affiliateLoading}
          occasion={activeOccasion}
          disclosure={affiliateDisclosure}
          onProductClick={(product) =>
            affiliateService.trackClick({
              productId: product.id,
              matchedCategory: product.matchedCategory,
              occasion: activeOccasion,
            })
          }
        />
      ) : null}
    </FadeIn>
  );
}
