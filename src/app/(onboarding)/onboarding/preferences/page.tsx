"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ErrorState, LoadingCardGrid } from "@/components/shared/states";
import { getStyleDnaService } from "@/features/style-dna/services/styleDnaService";
import { useServiceQuery } from "@/hooks/use-service-query";
import {
  COLOR_PALETTE_OPTIONS,
  COMFORT_OPTIONS,
  FIT_OPTIONS,
} from "@/types/domain";
import { cn } from "@/utils/cn";

export default function OnboardingPreferencesPage() {
  const router = useRouter();
  const service = getStyleDnaService();
  const { data, loading, error, refetch } = useServiceQuery(
    () => service.getStyleDna(),
    []
  );

  const [colors, setColors] = useState<string[] | null>(null);
  const [fits, setFits] = useState<string[] | null>(null);
  const [comfort, setComfort] = useState<string[] | null>(null);
  const [dislikesText, setDislikesText] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  if (loading) return <LoadingCardGrid count={2} />;
  if (error || !data) {
    return (
      <ErrorState
        message={error ?? "Unable to load preferences."}
        onRetry={refetch}
      />
    );
  }

  const activeColors = colors ?? data.profile.preferredColors;
  const activeFits = fits ?? data.profile.preferredFits;
  const activeComfort = comfort ?? data.profile.comfortPreferences;
  const activeDislikes =
    dislikesText ?? data.profile.dislikedStyles.join(", ");

  function toggleValue(
    value: string,
    current: string[],
    setter: (next: string[]) => void
  ) {
    setter(
      current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value]
    );
  }

  async function handleSave() {
    if (!data) return;
    setSaving(true);
    setSaveError(null);
    try {
      const dislikedStyles = activeDislikes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      await service.saveStyleDna({
        preferredStyles: data.profile.preferredStyles,
        preferredColors: activeColors,
        preferredFits: activeFits,
        dislikedStyles,
        comfortPreferences: activeComfort,
      });
      router.push("/onboarding/budget");
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Could not save preferences."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-editorial text-2xl font-medium">
          Colors, fits &amp; comfort
        </CardTitle>
        <CardDescription>
          Help Stylo understand what feels comfortable and what you prefer to
          avoid.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {saveError ? <Alert variant="destructive">{saveError}</Alert> : null}

        <div className="space-y-2.5">
          <Label>Preferred colors</Label>
          <div className="flex flex-wrap gap-2">
            {COLOR_PALETTE_OPTIONS.map((color) => {
              const selected = activeColors.includes(color);
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => toggleValue(color, activeColors, setColors)}
                  aria-pressed={selected}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-muted"
                  )}
                >
                  {color.replaceAll("_", " ")}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <Label>Preferred fits</Label>
          <div className="flex flex-wrap gap-2">
            {FIT_OPTIONS.map((fit) => {
              const selected = activeFits.includes(fit);
              return (
                <button
                  key={fit}
                  type="button"
                  onClick={() => toggleValue(fit, activeFits, setFits)}
                  aria-pressed={selected}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-muted"
                  )}
                >
                  {fit}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <Label>Comfort priorities</Label>
          <div className="flex flex-wrap gap-2">
            {COMFORT_OPTIONS.map((opt) => {
              const selected = activeComfort.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggleValue(opt, activeComfort, setComfort)}
                  aria-pressed={selected}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-muted"
                  )}
                >
                  {opt.replaceAll("_", " ")}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="disliked-styles">
            Disliked styles or constraints{" "}
            <span className="font-normal text-muted-foreground">
              (comma-separated, optional)
            </span>
          </Label>
          <Input
            id="disliked-styles"
            placeholder="e.g. neon colors, tight collars, high heels"
            value={activeDislikes}
            onChange={(e) => setDislikesText(e.target.value)}
          />
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <Button asChild variant="outline">
          <Link href="/onboarding/style">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Link>
        </Button>
        <Button type="button" onClick={() => void handleSave()} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          Continue
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </CardFooter>
    </Card>
  );
}
