import { AMAZON_AFFILIATE_DISCLOSURE } from "@/lib/affiliate/matcher";
import { apiFetch } from "@/lib/api/http-client";
import { isMockModeEnabled } from "@/lib/config/flags";
import type {
  AffiliateClickRequest,
  AffiliateRecommendRequest,
} from "@/lib/validations/affiliate";
import type { AffiliateRecommendResult } from "@/types/domain";

export interface AffiliateService {
  recommendForOutfits(
    input: AffiliateRecommendRequest
  ): Promise<AffiliateRecommendResult>;
  trackClick(input: AffiliateClickRequest): void;
}

/**
 * In mock mode, we never invent fake Amazon products or fake affiliate links.
 */
const mockAffiliateService: AffiliateService = {
  async recommendForOutfits() {
    return {
      groups: [],
      products: [],
      missingProducts: [],
      disclosure: AMAZON_AFFILIATE_DISCLOSURE,
      usedFallback: false,
    };
  },
  trackClick() {
    // No-op in mock mode.
  },
};

const httpAffiliateService: AffiliateService = {
  async recommendForOutfits(input) {
    return apiFetch<AffiliateRecommendResult>("/api/affiliate/recommend", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  trackClick(input) {
    if (typeof window === "undefined") return;
    const payload = JSON.stringify(input);
    try {
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/affiliate/click", blob);
        return;
      }
      void fetch("/api/affiliate/click", {
        method: "POST",
        credentials: "same-origin",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: payload,
      });
    } catch {
      // Never disrupt outbound Amazon navigation if click telemetry fails.
    }
  },
};

export function getAffiliateService(): AffiliateService {
  return isMockModeEnabled() ? mockAffiliateService : httpAffiliateService;
}
