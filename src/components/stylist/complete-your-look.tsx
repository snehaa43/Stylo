"use client";

import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export const AMAZON_SHOPPING_URL = "https://link.amazon/B0fhkzHTA";

export interface CompleteYourLookProps {
  occasion?: string | null;
  shoppingUrl?: string;
}

/**
 * Editorial "Complete Your Look" Amazon shopping section rendered immediately
 * below generated outfit recommendations on /stylist.
 */
export function CompleteYourLook({
  occasion,
  shoppingUrl = AMAZON_SHOPPING_URL,
}: CompleteYourLookProps) {
  const occasionLabel = occasion ? occasion.replaceAll("_", " ") : null;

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
          Explore pieces on Amazon to complement your outfit.
        </p>
      </div>

      <div className="flex flex-col gap-5 rounded-xl border border-border/80 bg-card p-6 shadow-2xs transition-all duration-200 hover:border-foreground/20 hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div className="flex items-start gap-4">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl shadow-xs">
            <Image
              src="/images/affiliate/amazon-logo.svg"
              alt="Amazon"
              width={56}
              height={56}
              className="h-full w-full object-contain"
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              Amazon Shopping
            </p>
            <h3 className="font-editorial text-xl font-medium text-foreground">
              {occasionLabel
                ? `Finish your ${occasionLabel} outfit`
                : "Finish your outfit with complementary pieces"}
            </h3>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Browse footwear, bags, watches, jewelry, and everyday essentials
              directly on Amazon to pair with the pieces from your wardrobe.
            </p>
          </div>
        </div>

        <Button
          asChild
          size="default"
          className="shrink-0 rounded-lg px-6 text-sm font-medium"
        >
          <a
            href={shoppingUrl}
            target="_blank"
            rel="noopener noreferrer sponsored nofollow"
          >
            Shop on Amazon
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </Button>
      </div>
    </section>
  );
}
