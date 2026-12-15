"use client";

import { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Camera, Loader2, ShieldCheck, Upload } from "lucide-react";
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
import {
  outfitCheckSchema,
  type OutfitCheckInput,
} from "@/lib/validations/contextual";
import { validateImageFileClient } from "@/lib/validations/wardrobe";
import {
  OCCASION_LABELS,
  OCCASIONS,
  type OutfitCheckResult,
} from "@/types/domain";

export default function OutfitRealityCheckPage() {
  const service = getContextualService();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("/images/wardrobe/planned-look.svg");
  const [fileError, setFileError] = useState<string | null>(null);
  const [result, setResult] = useState<OutfitCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<OutfitCheckInput>({
    resolver: zodResolver(outfitCheckSchema),
    defaultValues: {
      occasion: "office",
      contextNotes: "",
    },
  });

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = validateImageFileClient(file);
    if (!validation.valid) {
      setFileError(validation.error ?? "Invalid image file.");
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function onSubmit(values: OutfitCheckInput) {
    setError(null);
    try {
      const res = await service.runOutfitCheck(values, selectedFile);
      setResult(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not evaluate your planned outfit right now."
      );
    }
  }

  return (
    <FadeIn className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Outfit Reality Check"
        description="Upload a planned outfit for respectful, constructive feedback on coordination, practicality, and occasion suitability — never attractiveness or body-worth ratings."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
            Share your planned look
          </CardTitle>
          <CardDescription>
            Image analysis is supportive guidance, not an objective guarantee.
            Stylo states uncertainty whenever lighting or fabric details are
            unclear.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {fileError ? <Alert variant="destructive">{fileError}</Alert> : null}

            <div className="grid gap-4 sm:grid-cols-12 sm:items-center">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted/40 sm:col-span-5">
                <Image
                  src={previewUrl}
                  alt="Planned outfit preview"
                  fill
                  unoptimized={previewUrl.startsWith("blob:")}
                  sizes="260px"
                  className="object-cover"
                />
              </div>

              <div className="space-y-3 sm:col-span-7">
                <label
                  htmlFor="check-file"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  Upload planned outfit (JPG/PNG/WebP, max 5 MB)
                </label>
                <input
                  id="check-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />
                <p className="text-xs text-muted-foreground">
                  {selectedFile
                    ? `Selected: ${selectedFile.name}`
                    : "Optional in preview mode — upload a photo for visual coordination checks."}
                </p>

                <div className="space-y-2">
                  <Label htmlFor="check-occasion">Occasion</Label>
                  <Select id="check-occasion" {...register("occasion")}>
                    {OCCASIONS.map((occ) => (
                      <option key={occ} value={occ}>
                        {OCCASION_LABELS[occ]}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="check-context">
                Dress code, weather, or commute notes (optional)
              </Label>
              <Textarea
                id="check-context"
                placeholder="e.g. Outdoor evening wedding reception, moderate breeze"
                {...register("contextNotes")}
              />
            </div>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              )}
              {isSubmitting ? "Reviewing…" : "Run Reality Check"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error ? <ErrorState message={error} /> : null}

      {result ? (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="sage" className="capitalize">
                {result.occasion.replaceAll("_", " ")}
              </Badge>
              <Badge variant="outline">Constructive guidance</Badge>
            </div>
            <CardTitle className="font-editorial text-2xl font-medium">
              Feedback summary
            </CardTitle>
            <CardDescription className="text-foreground/90">
              {result.suitabilitySummary}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Coordination
              </h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-muted-foreground">
                {result.coordinationNotes.map((n, idx) => (
                  <li key={idx}>{n}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Practicality &amp; dress code
              </h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-muted-foreground">
                {result.practicalityNotes.map((n, idx) => (
                  <li key={idx}>{n}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Small optional adjustments
              </h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-muted-foreground">
                {result.suggestedAdjustments.map((n, idx) => (
                  <li key={idx}>{n}</li>
                ))}
              </ul>
            </div>

            <Alert>
              <strong>Uncertainty &amp; limitations:</strong>{" "}
              {result.uncertaintyNotes}
            </Alert>

            <p className="text-xs text-muted-foreground">{result.disclaimer}</p>
          </CardContent>
        </Card>
      ) : null}
    </FadeIn>
  );
}
