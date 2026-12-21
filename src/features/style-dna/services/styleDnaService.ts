import {
  buildDeterministicStyleDnaAnalysis,
  deriveStyleProfileFieldsFromQuestionnaire,
} from "@/features/style-dna/questionnaire-data";
import { apiFetch } from "@/lib/api/http-client";
import { isMockModeEnabled } from "@/lib/config/flags";
import { getMockStore, INSPIRATION_CARDS } from "@/lib/mocks/store";
import type {
  StyleDnaInput,
  StylePreferenceSignalInput,
} from "@/lib/validations/style-dna";
import type {
  InspirationCard,
  StyleDnaQuestionnairePayload,
  StylePreferenceSignal,
  StyleProfile,
} from "@/types/domain";

export interface StyleDnaPayload {
  profile: StyleProfile;
  signals: StylePreferenceSignal[];
}

export interface StyleDnaService {
  getStyleDna(): Promise<StyleDnaPayload>;
  saveStyleDna(input: StyleDnaInput): Promise<StyleDnaPayload>;
  submitQuestionnaire(
    payload: StyleDnaQuestionnairePayload
  ): Promise<StyleDnaPayload>;
  resetStyleDna(): Promise<StyleDnaPayload>;
  getInspirationCards(): Promise<InspirationCard[]>;
  recordSignal(input: StylePreferenceSignalInput): Promise<StylePreferenceSignal>;
}

function buildSummary(input: StyleDnaInput): string {
  const styles = input.preferredStyles.slice(0, 3).map((s) => s.replaceAll("_", " "));
  const colors = input.preferredColors.slice(0, 3).map((c) => c.replaceAll("_", " "));
  const fits = input.preferredFits.slice(0, 2).map((f) => f.replaceAll("_", " "));

  if (styles.length === 0 && colors.length === 0) {
    return "Your Style DNA is open and flexible. Add preferred styles, colors, or inspiration likes so Stylo can tailor future recommendations.";
  }

  const styleText = styles.length > 0 ? styles.join(", ") : "versatile everyday";
  const colorText = colors.length > 0 ? colors.join(", ") : "balanced neutral";
  const fitText = fits.length > 0 ? `${fits.join(" and ")} fits` : "comfortable silhouettes";

  return `You lean toward ${styleText} looks in ${colorText} tones, favoring ${fitText}. You can edit or reset these preferences anytime.`;
}

const mockStyleDnaService: StyleDnaService = {
  async getStyleDna() {
    const store = getMockStore();
    return {
      profile: { ...store.styleProfile },
      signals: [...store.signals],
    };
  },

  async saveStyleDna(input) {
    const store = getMockStore();
    const now = new Date().toISOString();
    store.styleProfile = {
      ...store.styleProfile,
      preferredStyles: [...input.preferredStyles],
      preferredColors: [...input.preferredColors],
      preferredFits: [...input.preferredFits],
      dislikedStyles: [...input.dislikedStyles],
      comfortPreferences: [...input.comfortPreferences],
      summary: input.summary?.trim() || buildSummary(input),
      onboardingCompleted:
        input.onboardingCompleted ?? store.styleProfile.onboardingCompleted,
      updatedAt: now,
    };

    if (input.preferredStyles.length > 0) {
      store.signals.unshift({
        id: `sig-${Date.now()}`,
        userId: store.styleProfile.userId,
        preferenceType: "style",
        preferenceValue: input.preferredStyles.join(", "),
        sentiment: "like",
        source: input.onboardingCompleted ? "onboarding" : "manual",
        createdAt: now,
      });
    }

    return {
      profile: { ...store.styleProfile },
      signals: [...store.signals],
    };
  },

  async submitQuestionnaire(payload) {
    const store = getMockStore();
    const now = new Date().toISOString();
    const analysis = buildDeterministicStyleDnaAnalysis(payload);
    const derived = deriveStyleProfileFieldsFromQuestionnaire(payload.responses);

    store.styleProfile = {
      ...store.styleProfile,
      preferredStyles: derived.preferredStyles,
      preferredColors: derived.preferredColors,
      preferredFits: derived.preferredFits,
      comfortPreferences: derived.comfortPreferences,
      summary: analysis.overallSummary,
      onboardingCompleted: true,
      questionnaireResponses: payload,
      questionnaireAnalysis: analysis,
      updatedAt: now,
    };

    store.signals.unshift({
      id: `sig-${Date.now()}`,
      userId: store.styleProfile.userId,
      preferenceType: "style",
      preferenceValue: `${payload.responses.fashionAesthetic} · ${payload.responses.colourPreference} · ${payload.responses.clothingFit}`,
      sentiment: "like",
      source: "onboarding",
      createdAt: now,
    });

    return {
      profile: { ...store.styleProfile },
      signals: [...store.signals],
    };
  },

  async resetStyleDna() {
    const store = getMockStore();
    const now = new Date().toISOString();
    store.styleProfile = {
      ...store.styleProfile,
      preferredStyles: [],
      preferredColors: [],
      preferredFits: [],
      dislikedStyles: [],
      comfortPreferences: [],
      summary: null,
      onboardingCompleted: false,
      updatedAt: now,
    };
    return {
      profile: { ...store.styleProfile },
      signals: [...store.signals],
    };
  },

  async getInspirationCards() {
    return [...INSPIRATION_CARDS];
  },

  async recordSignal(input) {
    const store = getMockStore();
    const signal: StylePreferenceSignal = {
      id: `sig-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: store.styleProfile.userId,
      preferenceType: input.preferenceType,
      preferenceValue: input.preferenceValue,
      sentiment: input.sentiment,
      source: input.source,
      createdAt: new Date().toISOString(),
    };
    store.signals.unshift(signal);
    return signal;
  },
};

const httpStyleDnaService: StyleDnaService = {
  async getStyleDna() {
    return apiFetch<StyleDnaPayload>("/api/style-dna");
  },
  async saveStyleDna(input) {
    return apiFetch<StyleDnaPayload>("/api/style-dna", {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  async submitQuestionnaire(payload) {
    return apiFetch<StyleDnaPayload>("/api/style-dna/questionnaire", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  async resetStyleDna() {
    return apiFetch<StyleDnaPayload>("/api/style-dna", {
      method: "PATCH",
      body: JSON.stringify({
        preferredStyles: [],
        preferredColors: [],
        preferredFits: [],
        dislikedStyles: [],
        comfortPreferences: [],
        summary: null,
        onboardingCompleted: false,
      }),
    });
  },
  async getInspirationCards() {
    return [...INSPIRATION_CARDS];
  },
  async recordSignal(input) {
    const res = await apiFetch<{ signal: StylePreferenceSignal }>(
      "/api/style-dna",
      {
        method: "POST",
        body: JSON.stringify(input),
      }
    );
    return res.signal;
  },
};

export function getStyleDnaService(): StyleDnaService {
  return isMockModeEnabled() ? mockStyleDnaService : httpStyleDnaService;
}
