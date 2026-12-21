import { apiFetch } from "@/lib/api/http-client";
import { isMockModeEnabled } from "@/lib/config/flags";
import { getMockStore } from "@/lib/mocks/store";
import type {
  OutfitCheckInput,
  OutfitRescueInput,
} from "@/lib/validations/contextual";
import type {
  OutfitCheckResult,
  OutfitRescueResult,
  WeatherSnapshot,
} from "@/types/domain";

export type WeatherQueryInput =
  | string
  | {
      location?: string;
      lat?: number;
      lon?: number;
    };

export interface ContextualService {
  getWeather(query?: WeatherQueryInput): Promise<WeatherSnapshot>;
  runOutfitRescue(input: OutfitRescueInput): Promise<OutfitRescueResult>;
  runOutfitCheck(
    input: OutfitCheckInput,
    file?: File | null
  ): Promise<OutfitCheckResult>;
}

const mockContextualService: ContextualService = {
  async getWeather(query) {
    const location =
      typeof query === "string" ? query.trim() : query?.location?.trim();
    const hasCoords =
      typeof query === "object" &&
      query !== null &&
      typeof query.lat === "number" &&
      typeof query.lon === "number";

    if (!location && !hasCoords) {
      return {
        available: false,
        location: null,
        temperatureC: null,
        condition: null,
        humidityPercent: null,
        advisory: null,
        source: null,
        observedAt: null,
        reasonUnavailable:
          "No location provided yet. Allow location access or enter a city manually — Stylo never invents forecast data.",
      };
    }

    return {
      available: false,
      location: location || "Detected location",
      temperatureC: null,
      condition: null,
      humidityPercent: null,
      advisory: null,
      source: null,
      observedAt: null,
      reasonUnavailable:
        "Live weather provider is not connected in mock mode. Use the manual city input when live weather is configured.",
    };
  },

  async runOutfitRescue(input) {
    const store = getMockStore();
    const available = store.wardrobe.filter((w) => w.status === "available");
    const anchor = input.selectedItemId
      ? available.find((w) => w.id === input.selectedItemId)
      : available[0];

    const companion = available.find(
      (w) => w.id !== anchor?.id && w.category !== anchor?.category
    );
    const shoes = available.find(
      (w) => w.id !== anchor?.id && w.id !== companion?.id && w.category === "footwear"
    );

    const wardrobeItems = [anchor, companion, shoes].filter(
      (x): x is NonNullable<typeof x> => Boolean(x)
    );

    return {
      summary: `Here are practical options addressing "${input.question}", separating pieces you already own from general styling ideas.`,
      wardrobeSuggestions:
        wardrobeItems.length > 0
          ? [
              {
                title: anchor
                  ? `Styled around your ${anchor.name}`
                  : "From your available wardrobe",
                itemIds: wardrobeItems.map((i) => i.id),
                items: wardrobeItems,
                explanation: `Uses your owned ${wardrobeItems.map((i) => i.name).join(" + ")} for a balanced silhouette with zero new purchases.`,
                tradeOff:
                  "Keeps things practical with what is currently available (laundry items excluded).",
              },
            ]
          : [],
      generalSuggestions: [
        {
          title: "Accessory & proportion balance (general idea)",
          explanation:
            "If you want to dress the look up slightly, add clean metallic accents, a structured bag, or neat sleeve cuffing.",
          tradeOff:
            "These are general styling suggestions rather than confirmed items from your closet.",
        },
      ],
      followUpPrompt:
        "Want this warmer, more formal, or adapted for a longer commute? Add a refinement note below.",
    };
  },

  async runOutfitCheck(input) {
    return {
      occasion: input.occasion,
      suitabilitySummary: `Your planned look appears well-aligned with a ${input.occasion.replaceAll("_", " ")} setting based on the context provided.`,
      coordinationNotes: [
        "Neutral tones and clean proportions generally translate well across campus, work, and smart-casual rooms.",
        "Keep color contrast intentional (for example, lighter top with deeper bottom) to preserve structure.",
      ],
      practicalityNotes: [
        "Double-check footwear comfort and breathable fabric layering if your day includes a long commute.",
      ],
      suggestedAdjustments: [
        "If the venue has a stricter dress code, consider a neat outer layer or structured footwear.",
      ],
      uncertaintyNotes:
        "Sample preview mode cannot inspect fabric texture, lighting accuracy, or exact tailoring fit from an image. Treat these notes as supportive guidance.",
      disclaimer:
        "Outfit Reality Check provides constructive coordination and practicality feedback — never attractiveness or body-worth ratings — and is not an objective guarantee.",
    };
  },
};

const httpContextualService: ContextualService = {
  async getWeather(query) {
    const params = new URLSearchParams();
    if (typeof query === "string") {
      if (query.trim()) params.set("location", query.trim());
    } else if (query) {
      if (
        typeof query.lat === "number" &&
        Number.isFinite(query.lat) &&
        typeof query.lon === "number" &&
        Number.isFinite(query.lon)
      ) {
        params.set("lat", String(query.lat));
        params.set("lon", String(query.lon));
      } else if (query.location?.trim()) {
        params.set("location", query.location.trim());
      }
    }
    const qs = params.toString();
    return apiFetch<WeatherSnapshot>(`/api/weather${qs ? `?${qs}` : ""}`);
  },
  async runOutfitRescue(input) {
    return apiFetch<OutfitRescueResult>("/api/outfit-rescue", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  async runOutfitCheck(input, file) {
    if (file) {
      const formData = new FormData();
      formData.append("occasion", input.occasion);
      if (input.contextNotes) formData.append("contextNotes", input.contextNotes);
      formData.append("file", file);
      return apiFetch<OutfitCheckResult>("/api/outfit-check", {
        method: "POST",
        body: formData,
      });
    }
    return apiFetch<OutfitCheckResult>("/api/outfit-check", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
};

export function getContextualService(): ContextualService {
  return isMockModeEnabled() ? mockContextualService : httpContextualService;
}
