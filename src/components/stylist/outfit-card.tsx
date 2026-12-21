"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Bookmark,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ReactNode } from "react";
import type { Outfit } from "@/types/domain";
import { cn } from "@/utils/cn";

interface OutfitCardProps {
  outfit: Outfit;
  onSave?: (outfit: Outfit) => void;
  onFeedback?: (outfit: Outfit, type: "like" | "dislike") => void;
  onReplaceItem?: (outfit: Outfit, itemId: string) => void;
  busy?: boolean;
  showDetailLink?: boolean;
  eyebrow?: string;
  action?: ReactNode;
}

export function OutfitCard({
  outfit,
  onSave,
  onFeedback,
  onReplaceItem,
  busy = false,
  showDetailLink = true,
  eyebrow,
  action,
}: OutfitCardProps) {
  return (
    <Card className="flex flex-col justify-between overflow-hidden">
      <CardHeader className="space-y-3 pb-4">
        {eyebrow || action ? (
          <div className="flex items-center justify-between gap-3">
            {eyebrow ? (
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {eyebrow}
              </p>
            ) : <span />}
            {action ? <div className="shrink-0">{action}</div> : null}
          </div>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="blush" className="capitalize">
              {outfit.occasion.replaceAll("_", " ")}
            </Badge>
            <Badge variant="secondary" className="capitalize">
              {outfit.style.replaceAll("_", " ")}
            </Badge>
            {outfit.contextUsed.weather ? (
              <Badge variant="outline">
                Weather: {outfit.contextUsed.weather}
              </Badge>
            ) : null}
          </div>
          {outfit.isSaved ? <Badge variant="sage">Saved</Badge> : null}
        </div>

        <CardTitle className="font-editorial text-xl font-medium">
          {showDetailLink ? (
            <Link href={`/stylist/${outfit.id}`} className="hover:underline">
              {outfit.name}
            </Link>
          ) : (
            outfit.name
          )}
        </CardTitle>
        <CardDescription className="leading-relaxed">
          {outfit.explanation}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Original wardrobe item images (PRD §7.4) */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {outfit.items.map(({ item }) => (
            <div
              key={item.id}
              className="group relative overflow-hidden rounded-lg border border-border bg-muted/40"
            >
              <Link href={`/wardrobe/${item.id}`} className="block">
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 200px"
                    className="object-cover"
                  />
                </div>
                <div className="p-2">
                  <p className="truncate text-xs font-medium text-foreground">
                    {item.name}
                  </p>
                  <p className="truncate text-[11px] capitalize text-muted-foreground">
                    {item.color}
                  </p>
                </div>
              </Link>
              {onReplaceItem ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onReplaceItem(outfit, item.id)}
                  title={`Swap ${item.name}`}
                  className="absolute right-1.5 top-1.5 inline-flex items-center gap-1 rounded-md border border-border bg-card/95 px-1.5 py-0.5 text-[10px] font-medium text-foreground shadow-2xs hover:bg-muted disabled:opacity-50"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  Swap
                </button>
              ) : null}
            </div>
          ))}
        </div>

        {outfit.stylingTip ? (
          <div className="relative overflow-hidden rounded-xl border border-border/80 bg-[#f6f5f1] px-8 py-6 text-center shadow-[0_10px_24px_-14px_rgba(38,21,12,0.22)] sm:px-14 sm:py-8">
            <Image
              src="/images/styling-tip-bg.jpg"
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 560px"
              aria-hidden="true"
              className="pointer-events-none object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_66%_78%_at_50%_50%,rgba(247,246,242,0.9)_0%,rgba(247,246,242,0.42)_64%,transparent_100%)]"
            />
            <div className="relative z-10 mx-auto max-w-md space-y-1.5">
              <p className="font-editorial text-xs uppercase tracking-[0.26em] text-[#26150c]/85">
                Styling Tip
              </p>
              <p className="text-sm leading-relaxed text-[#26150c]">
                {outfit.stylingTip}
              </p>
            </div>
          </div>
        ) : null}
      </CardContent>

      {onSave || onFeedback ? (
        <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4">
          <div className="flex items-center gap-2">
            {onFeedback ? (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant={outfit.feedback === "like" ? "default" : "outline"}
                  disabled={busy}
                  onClick={() => onFeedback(outfit, "like")}
                  aria-pressed={outfit.feedback === "like"}
                >
                  <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Like
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={
                    outfit.feedback === "dislike" ? "destructive" : "outline"
                  }
                  disabled={busy}
                  onClick={() => onFeedback(outfit, "dislike")}
                  aria-pressed={outfit.feedback === "dislike"}
                >
                  <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Dislike
                </Button>
              </>
            ) : null}
          </div>

          {onSave ? (
            <Button
              type="button"
              size="sm"
              variant={outfit.isSaved ? "secondary" : "default"}
              disabled={busy}
              onClick={() => onSave(outfit)}
              className={cn(outfit.isSaved && "text-foreground")}
            >
              <Bookmark
                className={cn(
                  "h-3.5 w-3.5",
                  outfit.isSaved && "fill-current"
                )}
                aria-hidden="true"
              />
              {outfit.isSaved ? "Saved" : "Save outfit"}
            </Button>
          ) : null}
        </CardFooter>
      ) : null}
    </Card>
  );
}
