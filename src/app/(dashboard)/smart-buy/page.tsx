"use client";

import { useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShoppingBag, Trash2, Upload } from "lucide-react";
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
import {
  EmptyState,
  ErrorState,
  LoadingCardGrid,
} from "@/components/shared/states";
import { getSmartBuyService } from "@/features/smart-buy/services/smartBuyService";
import { useServiceQuery } from "@/hooks/use-service-query";
import {
  smartBuyAnalyzeSchema,
  type SmartBuyAnalyzeInput,
} from "@/lib/validations/smart-buy";
import { validateImageFileClient } from "@/lib/validations/wardrobe";
import {
  WARDROBE_CATEGORIES,
  WARDROBE_CATEGORY_LABELS,
  type ShoppingDecision,
} from "@/types/domain";

export default function SmartBuyPage() {
  const service = getSmartBuyService();
  const { data: items, loading, error, refetch, setData } = useServiceQuery(
    () => service.listShoppingItems(),
    []
  );

  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(smartBuyAnalyzeSchema),
    defaultValues: {
      productName: "",
      categoryHint: "tops" as const,
      colorHint: "",
      price: null as number | null,
      currency: "INR",
      notes: "",
    },
  });

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFileError(null);
    const f = e.target.files?.[0];
    if (!f) return;
    const v = validateImageFileClient(f);
    if (!v.valid) {
      setFileError(v.error ?? "Invalid image file.");
      setFile(null);
      return;
    }
    setFile(f);
  }

  async function onSubmit(values: SmartBuyAnalyzeInput) {
    setSubmitError(null);
    try {
      const created = await service.analyzeProduct(values, file);
      setData((prev) => [created, ...(prev ?? [])]);
      reset();
      setFile(null);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Could not evaluate this product right now."
      );
    }
  }

  async function handleDecision(id: string, status: ShoppingDecision) {
    const updated = await service.updateDecision(id, status);
    setData((prev) =>
      (prev ?? []).map((item) => (item.id === id ? updated : item))
    );
  }

  async function handleDelete(id: string) {
    await service.deleteShoppingItem(id);
    setData((prev) => (prev ?? []).filter((item) => item.id !== id));
  }

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Smart Buy"
        description="Evaluate a potential purchase against your actual wardrobe and stated budget. Transparent reasoning only — never invented prices or opaque scores."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingBag
              className="h-4 w-4 text-accent-foreground"
              aria-hidden="true"
            />
            Assess a potential purchase
          </CardTitle>
          <CardDescription>
            Analysis-only in Release 1 (no affiliate shopping links). Price is
            always user-entered and optional.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {fileError ? <Alert variant="destructive">{fileError}</Alert> : null}
            {submitError ? (
              <Alert variant="destructive">{submitError}</Alert>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="sb-name">Product name</Label>
                <Input
                  id="sb-name"
                  placeholder="e.g. Structured Tan Tote Bag"
                  aria-invalid={Boolean(errors.productName)}
                  {...register("productName")}
                />
                {errors.productName ? (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.productName.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="sb-category">Category</Label>
                <Select id="sb-category" {...register("categoryHint")}>
                  {WARDROBE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {WARDROBE_CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sb-color">Color</Label>
                <Input
                  id="sb-color"
                  placeholder="e.g. tan, ivory, indigo"
                  {...register("colorHint")}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="sb-price">Price (INR, optional)</Label>
                <Input
                  id="sb-price"
                  type="number"
                  min="0"
                  placeholder="Leave blank if unknown"
                  {...register("price", {
                    setValueAs: (v) =>
                      v === "" || v === null ? null : Number(v),
                  })}
                />
              </div>

              <div className="space-y-2 sm:col-span-3">
                <Label htmlFor="sb-file">Product image (optional)</Label>
                <div className="flex flex-wrap items-center gap-3">
                  <label
                    htmlFor="sb-file"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted"
                  >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    Choose image
                  </label>
                  <input
                    id="sb-file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                  <span className="text-xs text-muted-foreground">
                    {file ? file.name : "JPG, PNG, or WebP up to 5 MB"}
                  </span>
                </div>
              </div>
            </div>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              )}
              {isSubmitting ? "Comparing with wardrobe…" : "Analyze purchase"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? <LoadingCardGrid count={2} /> : null}
      {error ? <ErrorState message={error} onRetry={refetch} /> : null}

      {!loading && !error && items && items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No Smart Buy reports yet"
          description="Submit a product above to check for duplicates, estimate new outfit combinations, and compare against your budget."
        />
      ) : null}

      {!loading && !error && items && items.length > 0 ? (
        <section className="space-y-4">
          <h2 className="font-editorial text-2xl font-medium">
            Wishlist &amp; past assessments ({items.length})
          </h2>

          <div className="space-y-4">
            {items.map((item) => (
              <Card key={item.id}>
                <CardContent className="grid gap-5 p-5 md:grid-cols-12">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted/40 md:col-span-3">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="240px"
                      className="object-cover"
                    />
                  </div>

                  <div className="space-y-3 md:col-span-9">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="font-editorial text-xl font-medium">
                          {item.name}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {item.price !== null
                            ? `${item.currency} ${item.price.toLocaleString()}`
                            : "Price not provided"}{" "}
                          · Estimated{" "}
                          <strong>
                            {item.report.estimatedCombinationsUnlocked}
                          </strong>{" "}
                          new combinations unlocked
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="blush" className="capitalize">
                          {item.status}
                        </Badge>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => void handleDelete(item.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-foreground">
                      {item.report.reasoning}
                    </p>

                    <div className="rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                      <strong className="text-foreground">Budget check:</strong>{" "}
                      {item.report.budgetAssessment.summary}
                    </div>

                    {item.report.possibleDuplicates.length > 0 ? (
                      <div className="space-y-1">
                        <p className="text-xs font-semibold text-foreground">
                          Possible duplicates in your closet:
                        </p>
                        <ul className="list-disc pl-5 text-xs text-muted-foreground">
                          {item.report.possibleDuplicates.map((dup) => (
                            <li key={dup.itemId}>
                              <strong className="text-foreground">
                                {dup.itemName}
                              </strong>{" "}
                              — {dup.reason}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {(
                        ["wishlist", "bought", "skipped", "undecided"] as const
                      ).map((decision) => (
                        <Button
                          key={decision}
                          type="button"
                          size="sm"
                          variant={
                            item.status === decision ? "default" : "outline"
                          }
                          className="capitalize"
                          onClick={() => void handleDecision(item.id, decision)}
                        >
                          {decision}
                        </Button>
                      ))}
                    </div>

                    <p className="text-[11px] text-muted-foreground">
                      {item.report.disclaimer}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ) : null}
    </FadeIn>
  );
}
