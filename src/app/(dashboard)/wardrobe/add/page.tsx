"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Camera, Loader2, Sparkles, Upload } from "lucide-react";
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
import { Select } from "@/components/ui/select";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import { getWardrobeService } from "@/features/wardrobe/services/wardrobeService";
import {
  validateImageFileClient,
  wardrobeItemCreateSchema,
  type WardrobeItemCreateInput,
} from "@/lib/validations/wardrobe";
import {
  FIT_OPTIONS,
  OCCASION_LABELS,
  OCCASIONS,
  STYLE_TAG_LABELS,
  STYLE_TAGS,
  WARDROBE_CATEGORIES,
  WARDROBE_CATEGORY_LABELS,
  WARDROBE_STATUS_LABELS,
  WARDROBE_STATUSES,
  type ClothingAnalysisResult,
  type Occasion,
} from "@/types/domain";
import { cn } from "@/utils/cn";

export default function AddWardrobeItemPage() {
  const router = useRouter();
  const service = getWardrobeService();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(
    "/images/wardrobe/ivory-linen-shirt.svg"
  );
  const [fileError, setFileError] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisMeta, setAnalysisMeta] =
    useState<ClothingAnalysisResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(wardrobeItemCreateSchema),
    defaultValues: {
      name: "",
      category: "tops" as const,
      subcategory: "",
      color: "",
      pattern: "solid",
      style: "minimal",
      fit: "regular",
      occasions: ["college", "casual"] as Occasion[],
      imagePath: "/images/wardrobe/ivory-linen-shirt.svg",
      status: "available" as const,
      isFavorite: false,
      price: null as number | null,
      currency: "INR",
    },
  });

  const selectedOccasions = watch("occasions") ?? [];

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFileError(null);
    const file = e.target.files?.[0];
    // Reset input value so selecting the same file again still triggers onChange.
    e.target.value = "";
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

  async function handleAnalyze() {
    setAnalyzing(true);
    setFileError(null);
    setSubmitError(null);
    try {
      const result = await service.analyzeImage(selectedFile, watch("name"));
      setAnalysisMeta(result);
      setValue("name", result.name, { shouldValidate: true });
      setValue("category", result.category, { shouldValidate: true });
      setValue("subcategory", result.subcategory ?? "");
      setValue("color", result.color, { shouldValidate: true });
      setValue("pattern", result.pattern);
      setValue("style", result.style);
      setValue("fit", result.fit);
      setValue("occasions", result.occasions);
      if (result.imagePath) {
        setValue("imagePath", result.imagePath);
      }
      if (result.imageUrl && !selectedFile) {
        setPreviewUrl(result.imageUrl);
      }
    } catch (err) {
      setFileError(
        err instanceof Error
          ? err.message
          : "AI analysis is temporarily unavailable. You can still enter attributes manually."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  function toggleOccasion(occ: Occasion) {
    const next = selectedOccasions.includes(occ)
      ? selectedOccasions.filter((o) => o !== occ)
      : [...selectedOccasions, occ];
    setValue("occasions", next);
  }

  async function onSubmit(values: WardrobeItemCreateInput) {
    setSubmitError(null);
    try {
      await service.createItem(values);
      router.push("/wardrobe");
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Could not save clothing item."
      );
    }
  }

  return (
    <FadeIn className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/wardrobe">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Wardrobe
          </Link>
        </Button>
      </div>

      <PageHeader
        title="Add clothing item"
        description="Upload a photo from your device or camera, run optional AI attribute detection, and review or correct every field before saving."
      />

      {/* Step 1: Upload & optional AI analysis */}
      <Card>
        <CardHeader>
          <CardTitle>1. Photo &amp; AI attribute detection</CardTitle>
          <CardDescription>
            Accepted formats: JPG, PNG, or WebP up to 5 MB. AI suggestions are
            always editable before saving.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {fileError ? <Alert variant="destructive">{fileError}</Alert> : null}

          <div className="grid gap-4 sm:grid-cols-12 sm:items-center">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted/40 sm:col-span-5">
              <Image
                src={previewUrl}
                alt="Clothing item preview"
                fill
                unoptimized={previewUrl.startsWith("blob:")}
                sizes="260px"
                className="object-cover"
              />
            </div>

            <div className="space-y-3 sm:col-span-7">
              <div className="space-y-2">
                <Label htmlFor="wardrobe-file">Choose or capture photo</Label>
                <div className="flex flex-wrap gap-2">
                  <label
                    htmlFor="wardrobe-file"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    Choose image
                  </label>
                  <input
                    id="wardrobe-file"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={analyzing}
                    onClick={() => void handleAnalyze()}
                  >
                    {analyzing ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                    )}
                    {analyzing ? "Analyzing…" : "Analyze attributes"}
                  </Button>
                </div>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  {selectedFile
                    ? `Selected: ${selectedFile.name}`
                    : "You can also analyze using a sample placeholder or fill fields manually."}
                </p>
              </div>

              {analysisMeta ? (
                <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-foreground">
                      AI detection review
                    </span>
                    <Badge
                      variant={
                        analysisMeta.confidence === "high" ? "sage" : "blush"
                      }
                      className="capitalize"
                    >
                      {analysisMeta.confidence} confidence
                    </Badge>
                  </div>
                  <p className="mt-1 text-muted-foreground">
                    {analysisMeta.notes}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Editable metadata form */}
      <Card>
        <CardHeader>
          <CardTitle>2. Verify &amp; edit clothing details</CardTitle>
          <CardDescription>
            Every AI-suggested field can be manually corrected here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4"
            noValidate
          >
            {submitError ? (
              <Alert variant="destructive">{submitError}</Alert>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="item-name">Item name</Label>
                <Input
                  id="item-name"
                  placeholder="e.g. Black Cotton Kurti"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                />
                {errors.name ? (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.name.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="item-category">Category</Label>
                <Select id="item-category" {...register("category")}>
                  {WARDROBE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {WARDROBE_CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="item-color">Primary color</Label>
                <Input
                  id="item-color"
                  placeholder="e.g. ivory, black, pastel blush"
                  aria-invalid={Boolean(errors.color)}
                  {...register("color")}
                />
                {errors.color ? (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.color.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="item-pattern">Pattern</Label>
                <Input
                  id="item-pattern"
                  placeholder="e.g. solid, block print, zari border"
                  {...register("pattern")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="item-style">Style</Label>
                <Select id="item-style" {...register("style")}>
                  {STYLE_TAGS.map((tag) => (
                    <option key={tag} value={tag}>
                      {STYLE_TAG_LABELS[tag]}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="item-fit">Fit</Label>
                <Select id="item-fit" {...register("fit")}>
                  {FIT_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="item-status">Availability status</Label>
                <Select id="item-status" {...register("status")}>
                  {WARDROBE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {WARDROBE_STATUS_LABELS[st]}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="item-price">
                  Purchase price (INR, optional)
                </Label>
                <Input
                  id="item-price"
                  type="number"
                  min="0"
                  placeholder="Optional — used only for cost-per-wear"
                  {...register("price", {
                    setValueAs: (v) =>
                      v === "" || v === null ? null : Number(v),
                  })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Suitable occasions</Label>
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map((occ) => {
                  const active = selectedOccasions.includes(occ);
                  return (
                    <button
                      key={occ}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleOccasion(occ)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                        active
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground hover:bg-muted"
                      )}
                    >
                      {OCCASION_LABELS[occ]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button asChild variant="outline" type="button">
                <Link href="/wardrobe">Cancel</Link>
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : null}
                Save to Wardrobe
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </FadeIn>
  );
}
