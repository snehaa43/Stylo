"use client";

import { useState } from "react";
import Image from "next/image";
import { ExternalLink, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AMAZON_AFFILIATE_DISCLOSURE } from "@/lib/affiliate/matcher";
import type { MatchedAffiliateProduct } from "@/types/domain";

const OPTIMIZABLE_HOSTS = new Set([
  "m.media-amazon.com",
  "images-na.ssl-images-amazon.com",
  "images-eu.ssl-images-amazon.com",
  "images-fe.ssl-images-amazon.com",
  "images.unsplash.com",
]);

function shouldOptimizeImage(url: string): boolean {
  if (url.startsWith("/")) return true;
  try {
    const host = new URL(url).hostname.toLowerCase();
    return OPTIMIZABLE_HOSTS.has(host) || host.endsWith(".supabase.co");
  } catch {
    return false;
  }
}

interface ProductCardProps {
  product: MatchedAffiliateProduct;
  occasion?: string | null;
  onProductClick?: (product: MatchedAffiliateProduct) => void;
}

function AffiliateProductCard({
  product,
  onProductClick,
}: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(product.imageUrl) && !imageFailed;
  const isEditorialPreview = Boolean(
    product.imageUrl?.startsWith("/images/affiliate/")
  );

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md">
      <div>
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f6f4ef]">
          {showImage && product.imageUrl ? (
            <>
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                loading="lazy"
                unoptimized={!shouldOptimizeImage(product.imageUrl)}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                onError={() => setImageFailed(true)}
                className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
              />
              {isEditorialPreview ? (
                <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-card/85 px-2 py-0.5 text-[10px] font-medium tracking-wide text-muted-foreground backdrop-blur-xs">
                  Style preview
                </span>
              ) : null}
            </>
          ) : (
            <div
              className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-muted-foreground"
              aria-label={`${product.name} preview unavailable`}
            >
              <ShoppingBag
                className="h-7 w-7 text-muted-foreground/60"
                aria-hidden="true"
              />
              <span className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground/80">
                {product.category.replaceAll("_", " ")}
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2 p-3.5 sm:p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant="secondary"
              className="rounded-full px-2 py-0.5 text-[10px] font-medium capitalize"
            >
              {product.category.replaceAll("_", " ")}
            </Badge>
            {product.color ? (
              <span className="text-[11px] capitalize text-muted-foreground">
                {product.color.replaceAll("_", " ")}
              </span>
            ) : null}
            {product.style ? (
              <span className="text-[11px] capitalize text-muted-foreground">
                · {product.style.replaceAll("_", " ")}
              </span>
            ) : null}
          </div>

          <h3 className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
            {product.name}
          </h3>

          {product.reason ? (
            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {product.reason}
            </p>
          ) : null}
        </div>
      </div>

      <div className="px-3.5 pb-3.5 pt-1 sm:px-4 sm:pb-4">
        <Button
          asChild
          variant="outline"
          size="sm"
          className="w-full rounded-lg border-foreground/20 text-xs font-medium hover:bg-foreground hover:text-background"
        >
          <a
            href={product.affiliateUrl}
            target="_blank"
            rel="noopener noreferrer sponsored nofollow"
            onClick={() => onProductClick?.(product)}
          >
            Shop on Amazon
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </Button>
      </div>
    </article>
  );
}

export interface CompleteYourLookProps {
  products: MatchedAffiliateProduct[];
  loading: boolean;
  occasion?: string | null;
  disclosure?: string;
  onProductClick?: (product: MatchedAffiliateProduct) => void;
}

/**
 * Editorial "Complete Your Look" shopping continuation section.
 * Rendered strictly below generated outfit recommendations on /stylist.
 * Automatically stays hidden when no relevant catalogue matches exist.
 */
export function CompleteYourLook({
  products,
  loading,
  occasion,
  disclosure = AMAZON_AFFILIATE_DISCLOSURE,
  onProductClick,
}: CompleteYourLookProps) {
  if (!loading && products.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="complete-your-look-heading"
      className="space-y-4 border-t border-border/70 pt-8"
    >
      <div className="space-y-1">
        <h2
          id="complete-your-look-heading"
          className="font-editorial text-2xl font-medium text-foreground"
        >
          Complete Your Look
        </h2>
        <p className="text-sm text-muted-foreground">
          Pieces we picked to complement your outfit.
        </p>
      </div>

      {loading ? (
        <div
          className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"
          aria-label="Finding complementary pieces"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-xl border border-border/70 bg-card"
            >
              <div className="aspect-[4/5] w-full animate-pulse bg-muted/60" />
              <div className="space-y-2.5 p-4">
                <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
                <div className="h-8 w-full animate-pulse rounded-lg bg-muted/70" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <AffiliateProductCard
                key={product.id}
                product={product}
                occasion={occasion}
                onProductClick={onProductClick}
              />
            ))}
          </div>

          <p className="pt-1 text-xs text-muted-foreground/85">{disclosure}</p>
        </>
      )}
    </section>
  );
}
