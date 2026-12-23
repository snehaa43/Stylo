"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowDownRight,
  ExternalLink,
  Globe,
  Loader2,
  Search,
  ShoppingBag,
  Trash2,
  Upload,
} from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  type SmartBuyWebSearchItem,
  type SmartBuyWebSearchResult,
  type WardrobeCategory,
} from "@/types/domain";
import { cn } from "@/utils/cn";

const OCCASION_PRESETS = [
  "College",
  "Office",
  "Casual Outing",
  "Date Night",
  "Party",
  "Festive / Wedding",
  "Travel",
  "Formal Event",
];

export default function SmartBuyPage() {
  const service = getSmartBuyService();
  const { data: items, loading, error, refetch, setData } = useServiceQuery(
    () => service.listShoppingItems(),
    []
  );

  // Web search state
  const [occasionInput, setOccasionInput] = useState("");
  const [queryInput, setQueryInput] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [searchingWeb, setSearchingWeb] = useState(false);
  const [webSearchError, setWebSearchError] = useState<string | null>(null);
  const [webSearchResult, setWebSearchResult] =
    useState<SmartBuyWebSearchResult | null>(null);

  // Purchase evaluation state
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const assessSectionRef = useRef<HTMLElement | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(smartBuyAnalyzeSchema),
    defaultValues: {
      productName: "",
      categoryHint: "tops" as WardrobeCategory,
      colorHint: "",
      price: null as number | null,
      currency: "INR",
      notes: "",
    },
  });

  async function handleWebSearch(e: React.FormEvent) {
    e.preventDefault();
    const trimmedOccasion = occasionInput.trim();
    if (trimmedOccasion.length < 2) {
      setWebSearchError(
        "Enter or select an occasion first (e.g. Office, College, Festive)."
      );
      return;
    }

    setSearchingWeb(true);
    setWebSearchError(null);
    try {
      const result = await service.searchWeb({
        occasion: trimmedOccasion,
        query: queryInput.trim() || undefined,
        category: categoryFilter
          ? (categoryFilter as WardrobeCategory)
          : undefined,
      });
      setWebSearchResult(result);
    } catch (err) {
      setWebSearchError(
        err instanceof Error
          ? err.message
          : "Could not search the web for matching clothing right now."
      );
    } finally {
      setSearchingWeb(false);
    }
  }

  function handlePrefillFromWebItem(item: SmartBuyWebSearchItem) {
    setValue("productName", item.title.slice(0, 100), { shouldValidate: true });
    setValue("categoryHint", item.category, { shouldValidate: true });
    setValue("colorHint", item.color.slice(0, 40), { shouldValidate: true });
    assessSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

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
    <FadeIn className="space-y-8">
      <PageHeader
        title="Smart Buy"
        description="Search the web for occasion-matched pieces that complement your wardrobe, or evaluate a potential purchase against your closet and budget."
      />

      {/* Section 1: Search the Web for Matching Clothing */}
      <section className="border border-border bg-white">
        <div className="border-b border-border px-6 py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-editorial text-xl font-medium text-[#3b2112]">
                <Globe className="h-4 w-4 text-[#56331c]" aria-hidden="true" />
                Search Web for Matching Clothing
              </h2>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Enter an occasion and search the web for clothing pieces that
                pair with what you already own and align with your Style DNA.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-5 p-6">
          <form onSubmit={handleWebSearch} className="space-y-4">
            {webSearchError ? (
              <Alert variant="destructive">{webSearchError}</Alert>
            ) : null}

            {/* Quick occasion chips */}
            <div className="space-y-2">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#7a5b47]">
                Quick occasions
              </p>
              <div className="flex flex-wrap gap-2">
                {OCCASION_PRESETS.map((preset) => {
                  const isSelected =
                    occasionInput.trim().toLowerCase() === preset.toLowerCase();
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setOccasionInput(preset);
                        setWebSearchError(null);
                      }}
                      className={cn(
                        "border px-3 py-1.5 text-xs font-medium transition-colors",
                        isSelected
                          ? "border-[#3b2112] bg-[#3b2112] text-white"
                          : "border-[#e5dfd7] bg-[#faf7f2]/60 text-[#3b2112] hover:border-[#3b2112] hover:bg-[#faf7f2]"
                      )}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
              <div className="space-y-2 lg:col-span-5">
                <Label htmlFor="sb-web-occasion">Occasion</Label>
                <Input
                  id="sb-web-occasion"
                  value={occasionInput}
                  onChange={(e) => {
                    setOccasionInput(e.target.value);
                    if (webSearchError) setWebSearchError(null);
                  }}
                  placeholder="e.g. College traditional day, Office presentation, Summer brunch"
                  disabled={searchingWeb}
                  className="rounded-none border-[#d6c9bc] focus-visible:ring-[#3b2112]"
                />
              </div>

              <div className="space-y-2 lg:col-span-4">
                <Label htmlFor="sb-web-query">
                  Piece or style detail (optional)
                </Label>
                <Input
                  id="sb-web-query"
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder="e.g. linen blazer, silk kurta, loafers"
                  disabled={searchingWeb}
                  className="rounded-none border-[#d6c9bc] focus-visible:ring-[#3b2112]"
                />
              </div>

              <div className="space-y-2 lg:col-span-3">
                <Label htmlFor="sb-web-category">Category (optional)</Label>
                <Select
                  id="sb-web-category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  disabled={searchingWeb}
                  className="rounded-none border-[#d6c9bc]"
                >
                  <option value="">Any category</option>
                  {WARDROBE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {WARDROBE_CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                disabled={searchingWeb}
                className="rounded-none bg-[#3b2112] text-white hover:bg-[#56331c]"
              >
                {searchingWeb ? (
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Search className="h-4 w-4" aria-hidden="true" />
                )}
                {searchingWeb ? "Searching the web…" : "Search Web"}
              </Button>

              {webSearchResult ? (
                <button
                  type="button"
                  onClick={() => {
                    setWebSearchResult(null);
                    setWebSearchError(null);
                  }}
                  className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Clear results
                </button>
              ) : null}
            </div>
          </form>

          {/* Search loading state */}
          {searchingWeb ? (
            <div className="flex items-center gap-3 border border-[#e5dfd7] bg-[#faf7f2]/70 px-4 py-5 text-sm text-[#56331c]">
              <Loader2
                className="h-4 w-4 animate-spin"
                aria-hidden="true"
              />
              Searching the web for {occasionInput.trim()} pieces that match
              your wardrobe and Style DNA…
            </div>
          ) : null}

          {/* Search results */}
          {!searchingWeb && webSearchResult ? (
            <div className="space-y-4 border-t border-border pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-editorial text-lg font-medium text-[#3b2112]">
                      Matching clothing for {webSearchResult.occasion}
                    </h3>
                    <Badge
                      variant={webSearchResult.usedWebSearch ? "sage" : "outline"}
                      className="rounded-none text-[10px] uppercase tracking-wider"
                    >
                      {webSearchResult.usedWebSearch
                        ? "Live web search"
                        : webSearchResult.isFallback
                          ? "Curated web links"
                          : "AI + web shopping links"}
                    </Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {webSearchResult.summary}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {webSearchResult.items.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between gap-4 border border-[#e5dfd7] bg-[#faf7f2]/40 p-5"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className="rounded-none border-[#d6c9bc] bg-white text-[10px] uppercase tracking-wider text-[#56331c]"
                        >
                          {WARDROBE_CATEGORY_LABELS[item.category]}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="rounded-none border-[#e5dfd7] bg-white text-[10px] capitalize text-muted-foreground"
                        >
                          {item.color}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="rounded-none border-[#e5dfd7] bg-white text-[10px] capitalize text-muted-foreground"
                        >
                          {item.style.replaceAll("_", " ")}
                        </Badge>
                      </div>

                      <div>
                        <h4 className="font-editorial text-lg font-medium text-[#3b2112]">
                          {item.title}
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                          {item.whyItMatches}
                        </p>
                      </div>

                      {item.pairsWithOwned.length > 0 ? (
                        <div className="space-y-1.5">
                          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#7a5b47]">
                            Pairs with your wardrobe
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {item.pairsWithOwned.map((ownedName) => (
                              <span
                                key={ownedName}
                                className="border border-[#d6c9bc] bg-white px-2 py-0.5 text-xs text-[#3b2112]"
                              >
                                {ownedName}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-[#e5dfd7] pt-3">
                      <a
                        href={item.shopUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 border border-[#3b2112] bg-[#3b2112] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#56331c]"
                      >
                        Search on Web
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>

                      {item.sourceUrl ? (
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 border border-[#d6c9bc] bg-white px-3 py-1.5 text-xs font-medium text-[#3b2112] transition-colors hover:border-[#3b2112] hover:bg-[#faf7f2]"
                        >
                          Web source
                          <ExternalLink
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                        </a>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => handlePrefillFromWebItem(item)}
                        className="inline-flex items-center gap-1 border border-[#d6c9bc] bg-white px-3 py-1.5 text-xs font-medium text-[#56331c] transition-colors hover:border-[#3b2112] hover:text-[#3b2112]"
                      >
                        <ArrowDownRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Assess in Smart Buy
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {webSearchResult.webSources.length > 0 ? (
                <div className="border border-[#e5dfd7] bg-white p-4">
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#7a5b47]">
                    Web sources consulted
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {webSearchResult.webSources.slice(0, 8).map((source) => (
                      <a
                        key={source.url}
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 border border-[#e5dfd7] bg-[#faf7f2]/70 px-2.5 py-1 text-xs text-[#3b2112] transition-colors hover:border-[#3b2112]"
                      >
                        <span className="max-w-[220px] truncate">
                          {source.title}
                        </span>
                        <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      {/* Section 2: Assess a Potential Purchase */}
      <section
        ref={assessSectionRef}
        className="border border-border bg-white"
      >
        <div className="border-b border-border px-6 py-5">
          <h2 className="flex items-center gap-2 font-editorial text-xl font-medium text-[#3b2112]">
            <ShoppingBag
              className="h-4 w-4 text-[#56331c]"
              aria-hidden="true"
            />
            Assess a potential purchase
          </h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Check for duplicates, estimate new outfit combinations, and compare
            against your stated budget. Price is always user-entered and
            optional.
          </p>
        </div>

        <div className="p-6">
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
                  className="rounded-none border-[#d6c9bc] focus-visible:ring-[#3b2112]"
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
                <Select
                  id="sb-category"
                  className="rounded-none border-[#d6c9bc]"
                  {...register("categoryHint")}
                >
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
                  className="rounded-none border-[#d6c9bc] focus-visible:ring-[#3b2112]"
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
                  className="rounded-none border-[#d6c9bc] focus-visible:ring-[#3b2112]"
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
                    className="inline-flex cursor-pointer items-center gap-2 border border-[#d6c9bc] bg-white px-3.5 py-2 text-sm font-medium text-[#3b2112] transition-colors hover:bg-[#faf7f2]"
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

            <Button
              type="submit"
              disabled={isSubmitting}
              className="rounded-none bg-[#3b2112] text-white hover:bg-[#56331c]"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              )}
              {isSubmitting ? "Comparing with wardrobe…" : "Analyze purchase"}
            </Button>
          </form>
        </div>
      </section>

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
          <h2 className="font-editorial text-2xl font-medium text-[#3b2112]">
            Wishlist &amp; past assessments ({items.length})
          </h2>

          <div className="space-y-4">
            {items.map((item) => (
              <article
                key={item.id}
                className="border border-border bg-white"
              >
                <div className="grid gap-5 p-5 md:grid-cols-12">
                  <div className="relative aspect-[4/3] overflow-hidden border border-border bg-muted/40 md:col-span-3">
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
                        <h3 className="font-editorial text-xl font-medium text-[#3b2112]">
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
                        <Badge
                          variant="blush"
                          className="rounded-none capitalize"
                        >
                          {item.status}
                        </Badge>
                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => void handleDelete(item.id)}
                          className="inline-flex h-8 w-8 items-center justify-center text-muted-foreground hover:bg-muted hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-foreground">
                      {item.report.reasoning}
                    </p>

                    <div className="border border-[#e5dfd7] bg-[#faf7f2]/70 px-3 py-2 text-xs text-muted-foreground">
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
                          className={cn(
                            "rounded-none capitalize",
                            item.status === decision
                              ? "bg-[#3b2112] text-white hover:bg-[#56331c]"
                              : "border-[#d6c9bc] text-[#3b2112] hover:bg-[#faf7f2]"
                          )}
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
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </FadeIn>
  );
}
