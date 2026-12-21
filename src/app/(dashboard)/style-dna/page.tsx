"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, RotateCcw, Save } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import { ErrorState, LoadingCardGrid } from "@/components/shared/states";
import { StyleDnaInsightsReport } from "@/features/style-dna/components/style-dna-insights-report";
import { getStyleDnaService } from "@/features/style-dna/services/styleDnaService";
import { useServiceQuery } from "@/hooks/use-service-query";
import {
  COLOR_PALETTE_OPTIONS,
  COMFORT_OPTIONS,
  FIT_OPTIONS,
  STYLE_TAG_LABELS,
  STYLE_TAGS,
} from "@/types/domain";
import { cn } from "@/utils/cn";

export default function StyleDnaPage() {
  const router = useRouter();
  const service = getStyleDnaService();
  const { data, loading, error, refetch, setData } = useServiceQuery(
    () => service.getStyleDna(),
    []
  );

  const [styles, setStyles] = useState<string[] | null>(null);
  const [colors, setColors] = useState<string[] | null>(null);
  const [fits, setFits] = useState<string[] | null>(null);
  const [comfort, setComfort] = useState<string[] | null>(null);
  const [dislikes, setDislikes] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  if (loading) return <LoadingCardGrid count={2} />;
  if (error || !data) {
    return (
      <ErrorState
        message={error ?? "Unable to load your Style DNA."}
        onRetry={refetch}
      />
    );
  }

  const activeStyles = styles ?? data.profile.preferredStyles;
  const activeColors = colors ?? data.profile.preferredColors;
  const activeFits = fits ?? data.profile.preferredFits;
  const activeComfort = comfort ?? data.profile.comfortPreferences;
  const activeDislikes = dislikes ?? data.profile.dislikedStyles.join(", ");

  function toggle(list: string[], value: string, setter: (v: string[]) => void) {
    setter(
      list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value]
    );
  }

  async function handleSave() {
    setBusy(true);
    setFeedback(null);
    try {
      const updated = await service.saveStyleDna({
        preferredStyles: activeStyles,
        preferredColors: activeColors,
        preferredFits: activeFits,
        comfortPreferences: activeComfort,
        dislikedStyles: activeDislikes
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        onboardingCompleted: true,
      });
      setData(updated);
      setStyles(null);
      setColors(null);
      setFits(null);
      setComfort(null);
      setDislikes(null);
      setFeedback({ type: "success", text: "Style DNA preferences saved." });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Could not save Style DNA.",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleReset() {
    setBusy(true);
    setFeedback(null);
    try {
      const cleared = await service.resetStyleDna();
      setData(cleared);
      setStyles([]);
      setColors([]);
      setFits([]);
      setComfort([]);
      setDislikes("");
      setFeedback({
        type: "success",
        text: "Style DNA reset. You can select new preferences or restart onboarding anytime.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Could not reset Style DNA.",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Your Style DNA"
        description="Your editable personal fashion identity. Recommendations respect your explicit choices and constraints."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link
                href={
                  data.profile.questionnaireResponses
                    ? "/discover?edit=1"
                    : "/discover"
                }
              >
                {data.profile.questionnaireResponses
                  ? "Edit Questionnaire Responses"
                  : "Take Style DNA Questionnaire"}
              </Link>
            </Button>
          </div>
        }
      />

      {feedback ? (
        <Alert variant={feedback.type === "error" ? "destructive" : "success"}>
          {feedback.text}
        </Alert>
      ) : null}

      {/* Full AI-generated 7-section Style DNA Dossier matching questionnaire output */}
      {data.profile.questionnaireAnalysis ? (
        <StyleDnaInsightsReport
          analysis={data.profile.questionnaireAnalysis}
          responses={data.profile.questionnaireResponses}
          onEditAnswers={() => router.push("/discover?edit=1")}
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Plain-language style summary</CardTitle>
            <CardDescription>
              Updated {new Date(data.profile.updatedAt).toLocaleDateString()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="border border-border bg-muted/40 p-4 text-sm leading-relaxed text-foreground">
              {data.profile.summary ??
                "No Style DNA summary yet. Complete the 10-question Style DNA questionnaire or choose your preferences below."}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Editable preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Edit preferences</CardTitle>
          <CardDescription>
            Select styles, colors, fits, comfort needs, and dislikes.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Preferred styles</Label>
            <div className="flex flex-wrap gap-2">
              {STYLE_TAGS.map((tag) => {
                const selected = activeStyles.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggle(activeStyles, tag, setStyles)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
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

          <div className="space-y-2">
            <Label>Preferred colors</Label>
            <div className="flex flex-wrap gap-2">
              {COLOR_PALETTE_OPTIONS.map((c) => {
                const selected = activeColors.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggle(activeColors, c, setColors)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:bg-muted"
                    )}
                  >
                    {c.replaceAll("_", " ")}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Preferred fits</Label>
            <div className="flex flex-wrap gap-2">
              {FIT_OPTIONS.map((f) => {
                const selected = activeFits.includes(f);
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggle(activeFits, f, setFits)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:bg-muted"
                    )}
                  >
                    {f}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Comfort preferences</Label>
            <div className="flex flex-wrap gap-2">
              {COMFORT_OPTIONS.map((opt) => {
                const selected = activeComfort.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggle(activeComfort, opt, setComfort)}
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
            <Label htmlFor="dna-dislikes">
              Disliked styles or constraints (comma-separated)
            </Label>
            <Input
              id="dna-dislikes"
              value={activeDislikes}
              onChange={(e) => setDislikes(e.target.value)}
              placeholder="e.g. neon, tight collars, wool"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => void handleReset()}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Style DNA
            </Button>
            <Button
              type="button"
              disabled={busy}
              onClick={() => void handleSave()}
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              Save Style DNA
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Preference signal log with source & timestamp (PRD §7.2 acceptance) */}
      <Card>
        <CardHeader>
          <CardTitle>Recorded preference signals</CardTitle>
          <CardDescription>
            Every explicit preference and feedback signal is stored with its
            source and timestamp.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.signals.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No feedback signals recorded yet. Like or dislike inspiration
              looks in Discover or rate outfits in AI Stylist.
            </p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {data.signals.slice(0, 10).map((sig) => (
                <li
                  key={sig.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        sig.sentiment === "dislike" ? "outline" : "sage"
                      }
                      className="capitalize"
                    >
                      {sig.sentiment}
                    </Badge>
                    <span className="font-medium text-foreground">
                      {sig.preferenceValue}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({sig.preferenceType})
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary" className="capitalize">
                      {sig.source}
                    </Badge>
                    <time dateTime={sig.createdAt}>
                      {new Date(sig.createdAt).toLocaleDateString()}
                    </time>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </FadeIn>
  );
}
