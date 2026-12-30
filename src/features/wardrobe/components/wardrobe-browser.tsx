"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Grid2x2, Heart, Plus, Search, Shirt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FadeIn } from "@/components/shared/motion-wrapper";
import { PageHeader } from "@/components/shared/page-header";
import {
  EmptyState,
  ErrorState,
  LoadingCardGrid,
} from "@/components/shared/states";
import { WardrobeItemCard } from "@/components/wardrobe/wardrobe-item-card";
import { WardrobeRail } from "@/components/wardrobe/wardrobe-rail";
import { getWardrobeService } from "@/features/wardrobe/services/wardrobeService";
import { useServiceQuery } from "@/hooks/use-service-query";
import {
  WARDROBE_CATEGORIES,
  WARDROBE_CATEGORY_LABELS,
  WARDROBE_STATUS_LABELS,
  WARDROBE_STATUSES,
  type PaginatedResult,
  type WardrobeCategory,
  type WardrobeItem,
  type WardrobeStatus,
} from "@/types/domain";
import { cn } from "@/utils/cn";

export function WardrobeBrowser({
  initialData = null,
}: {
  initialData?: PaginatedResult<WardrobeItem> | null;
}) {
  const service = getWardrobeService();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState<WardrobeCategory | "all">("all");
  const [status, setStatus] = useState<WardrobeStatus | "all">("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, loading, error, refetch, setData } = useServiceQuery(
    () =>
      service.listItems({
        search: debouncedSearch,
        category,
        status,
        favoritesOnly,
        page,
        pageSize: 12,
      }),
    [debouncedSearch, category, status, favoritesOnly, page],
    { initialData }
  );

  async function handleToggleFavorite(item: WardrobeItem) {
    try {
      const updated = await service.updateItem(item.id, {
        isFavorite: !item.isFavorite,
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((w) => (w.id === item.id ? updated : w)),
            }
          : prev
      );
    } catch {
      // ignore transient toggle failure
    }
  }

  return (
    <FadeIn className="space-y-6">
      <PageHeader
        title="Digital Wardrobe"
        description="Browse, filter, and organize the clothes you own across western, ethnic, and Indo-western categories."
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/wardrobe/categories">
                <Grid2x2 className="h-4 w-4" aria-hidden="true" />
                Categories
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/wardrobe/add">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add clothing
              </Link>
            </Button>
          </>
        }
      />

      {/* Interactive dynamic hanging clothing rail populated from user's wardrobe */}
      <WardrobeRail
        items={data?.items ?? []}
        totalCount={data?.total ?? 0}
        loading={loading && !data}
        activeCategory={category}
        activeStatus={status}
        favoritesOnly={favoritesOnly}
      />

      {/* Search & filter bar */}
      <div className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search color, item, occasion…"
            aria-label="Search wardrobe"
            className="pl-9"
          />
        </div>

        <Select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value as WardrobeCategory | "all");
            setPage(1);
          }}
        >
          <option value="all">All categories</option>
          {WARDROBE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {WARDROBE_CATEGORY_LABELS[cat]}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filter by availability status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as WardrobeStatus | "all");
            setPage(1);
          }}
        >
          <option value="all">All statuses</option>
          {WARDROBE_STATUSES.map((st) => (
            <option key={st} value={st}>
              {WARDROBE_STATUS_LABELS[st]}
            </option>
          ))}
        </Select>

        <Button
          type="button"
          variant={favoritesOnly ? "default" : "outline"}
          aria-pressed={favoritesOnly}
          onClick={() => {
            setFavoritesOnly((prev) => !prev);
            setPage(1);
          }}
        >
          <Heart
            className={`h-4 w-4 ${favoritesOnly ? "fill-current" : ""}`}
            aria-hidden="true"
          />
          Favorites only
        </Button>
      </div>

      {loading && !data ? <LoadingCardGrid count={6} /> : null}
      {error ? <ErrorState message={error} onRetry={refetch} /> : null}

      {!error && data && data.items.length === 0 ? (
        <EmptyState
          icon={Shirt}
          title="No matching wardrobe items"
          description="Try clearing your filters or upload a new piece of clothing to grow your digital wardrobe."
          action={
            <Button asChild size="sm">
              <Link href="/wardrobe/add">Add clothing item</Link>
            </Button>
          }
        />
      ) : null}

      {!error && data && data.items.length > 0 ? (
        <>
          <div
            className={cn(
              "grid gap-4 sm:grid-cols-2 lg:grid-cols-3 transition-opacity duration-150",
              loading && "opacity-60"
            )}
          >
            {data.items.map((item) => (
              <WardrobeItemCard
                key={item.id}
                item={item}
                onToggleFavorite={(target) => void handleToggleFavorite(target)}
              />
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 text-xs text-muted-foreground">
            <span>
              Showing {data.items.length} of {data.total} items (Page {data.page})
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={!data.hasMore}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      ) : null}
    </FadeIn>
  );
}
