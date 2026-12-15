"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  WARDROBE_CATEGORY_LABELS,
  WARDROBE_STATUS_LABELS,
  type WardrobeItem,
} from "@/types/domain";
import { cn } from "@/utils/cn";

interface WardrobeItemCardProps {
  item: WardrobeItem;
  onToggleFavorite?: (item: WardrobeItem) => void;
  compact?: boolean;
}

export function WardrobeItemCard({
  item,
  onToggleFavorite,
  compact = false,
}: WardrobeItemCardProps) {
  const statusVariant =
    item.status === "available"
      ? "sage"
      : item.status === "in_laundry"
        ? "blush"
        : "outline";

  return (
    <Card className="group overflow-hidden transition-shadow duration-150 hover:shadow-sm">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted/50">
        <Link href={`/wardrobe/${item.id}`} className="block h-full w-full">
          <Image
            src={item.imageUrl}
            alt={`${item.name} (${item.color})`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
          />
        </Link>

        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <Badge variant={statusVariant}>
            {WARDROBE_STATUS_LABELS[item.status]}
          </Badge>
        </div>

        {onToggleFavorite ? (
          <button
            type="button"
            onClick={() => onToggleFavorite(item)}
            aria-label={
              item.isFavorite
                ? `Remove ${item.name} from favorites`
                : `Add ${item.name} to favorites`
            }
            aria-pressed={item.isFavorite}
            className={cn(
              "absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-card/90 backdrop-blur-xs transition-colors hover:bg-card",
              item.isFavorite ? "text-destructive" : "text-muted-foreground"
            )}
          >
            <Heart
              className={cn("h-4 w-4", item.isFavorite && "fill-current")}
              aria-hidden="true"
            />
          </button>
        ) : null}
      </div>

      <CardContent className={cn("space-y-2", compact ? "p-3.5" : "p-4")}>
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/wardrobe/${item.id}`}
            className="line-clamp-1 text-sm font-semibold text-foreground hover:underline"
          >
            {item.name}
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <Badge variant="secondary" className="font-normal">
            {WARDROBE_CATEGORY_LABELS[item.category]}
          </Badge>
          <Badge variant="outline" className="capitalize font-normal">
            {item.color}
          </Badge>
          {item.fit && !compact ? (
            <Badge variant="outline" className="capitalize font-normal">
              {item.fit}
            </Badge>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
