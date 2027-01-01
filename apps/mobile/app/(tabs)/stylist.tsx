import React, { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  OCCASIONS,
  OCCASION_LABELS,
  STYLE_TAGS,
  STYLO_COLORS,
  type Occasion,
  type Outfit,
  type StyleTag,
} from "@stylo/shared";
import {
  Badge,
  DropdownSelect,
  EditorialCard,
  ErrorBanner,
  FieldInput,
  OutlineButton,
  PrimaryButton,
  ScreenContainer,
  SectionHeader,
  type DropdownOption,
} from "@/components/ui";
import { mobileApiFetch, resolveAssetUrl } from "@/lib/apiClient";

const STYLE_TAG_LABELS: Record<StyleTag, string> = {
  minimal: "Minimal",
  casual: "Casual",
  streetwear: "Streetwear",
  old_money: "Old Money",
  smart_casual: "Smart Casual",
  chic: "Chic",
  ethnic: "Ethnic",
  indo_western: "Indo-Western",
  festive: "Festive",
  formal: "Formal",
  boho: "Boho",
  athleisure: "Athleisure",
};

const OCCASION_OPTIONS: DropdownOption<Occasion>[] = OCCASIONS.map((occ) => ({
  value: occ,
  label: OCCASION_LABELS[occ],
}));

const STYLE_OPTIONS: DropdownOption<StyleTag>[] = STYLE_TAGS.map((tag) => ({
  value: tag,
  label: STYLE_TAG_LABELS[tag],
}));

const WEATHER_OPTIONS: DropdownOption[] = [
  { value: "", label: "Auto (Use live weather)" },
  { value: "Hot & sunny (32°C+)", label: "Hot & sunny (32°C+)" },
  { value: "Warm & humid (28–32°C)", label: "Warm & humid (28–32°C)" },
  { value: "Mild & pleasant (22–27°C)", label: "Mild & pleasant (22–27°C)" },
  { value: "Cool & breezy (15–21°C)", label: "Cool & breezy (15–21°C)" },
  { value: "Rainy / Monsoon", label: "Rainy / Monsoon" },
  { value: "Cold / Winter (under 15°C)", label: "Cold / Winter (under 15°C)" },
];

const COMFORT_OPTIONS: DropdownOption[] = [
  { value: "breathable fabrics", label: "Breathable fabrics" },
  { value: "all-day walking comfort", label: "All-day walking comfort" },
  { value: "relaxed & airy fit", label: "Relaxed & airy fit" },
  { value: "structured & polished", label: "Structured & polished" },
  { value: "layer-friendly for AC", label: "Layer-friendly for AC" },
  { value: "", label: "No specific preference" },
];

const COMMUTE_OPTIONS: DropdownOption[] = [
  { value: "", label: "None / Minimal travel" },
  { value: "Walking (15+ mins)", label: "Walking (15+ mins)" },
  { value: "Metro / Public transit", label: "Metro / Public transit" },
  { value: "Two-wheeler / Bike", label: "Two-wheeler / Bike" },
  { value: "Car / Cab", label: "Car / Cab" },
  { value: "Flight / Long travel", label: "Flight / Long travel" },
];

const COUNT_OPTIONS: DropdownOption[] = [
  { value: "2", label: "2 outfits" },
  { value: "3", label: "3 outfits" },
  { value: "4", label: "4 outfits" },
];

function stripBracketedText(text: string): string {
  return text
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/\s*\[[^\]]*\]/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

export default function StylistTab() {
  const [occasion, setOccasion] = useState<Occasion>("college");
  const [style, setStyle] = useState<StyleTag>("minimal");
  const [weatherOverride, setWeatherOverride] = useState<string>("");
  const [comfort, setComfort] = useState<string>("breathable fabrics");
  const [commute, setCommute] = useState<string>("");
  const [outfitCount, setOutfitCount] = useState<string>("3");
  const [location, setLocation] = useState("");
  const [extraRequirements, setExtraRequirements] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function handleGenerate() {
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await mobileApiFetch<{
        outfits: Outfit[];
        usedFallback?: boolean;
        notice?: string;
      }>("/api/stylist/recommend", {
        method: "POST",
        body: {
          occasion,
          style,
          weatherOverride: weatherOverride || null,
          comfort: comfort || null,
          commute: commute || null,
          location: location.trim() || null,
          extraRequirements: extraRequirements.trim() || undefined,
          count: Number(outfitCount) || 3,
        },
      });
      setOutfits(res.outfits ?? []);
      if (res.notice) setNotice(res.notice);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not generate outfits right now."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(outfit: Outfit) {
    setSavingId(outfit.id);
    try {
      await mobileApiFetch(`/api/outfits/${outfit.id}`, {
        method: "PATCH",
        body: { isSaved: !outfit.isSaved },
      });
      setOutfits((prev) =>
        prev.map((o) =>
          o.id === outfit.id ? { ...o, isSaved: !o.isSaved } : o
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save outfit.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleFeedback(
    outfitId: string,
    feedbackType: "like" | "dislike"
  ) {
    try {
      await mobileApiFetch("/api/feedback", {
        method: "POST",
        body: { outfitId, feedbackType },
      });
      setOutfits((prev) =>
        prev.map((o) =>
          o.id === outfitId ? { ...o, feedback: feedbackType } : o
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not record feedback."
      );
    }
  }

  return (
    <ScreenContainer>
      <SectionHeader
        eyebrow="AI STYLIST"
        title="Outfit Recommendations"
        subtitle="Combinations built strictly from your available wardrobe items and Style DNA."
      />

      <EditorialCard>
        <DropdownSelect
          label="Occasion"
          value={occasion}
          options={OCCASION_OPTIONS}
          onChange={setOccasion}
        />

        <DropdownSelect
          label="Style Vibe"
          value={style}
          options={STYLE_OPTIONS}
          onChange={setStyle}
        />

        <DropdownSelect
          label="Weather"
          value={weatherOverride}
          options={WEATHER_OPTIONS}
          onChange={setWeatherOverride}
        />

        <DropdownSelect
          label="Comfort Preference"
          value={comfort}
          options={COMFORT_OPTIONS}
          onChange={setComfort}
        />

        <DropdownSelect
          label="Commute"
          value={commute}
          options={COMMUTE_OPTIONS}
          onChange={setCommute}
        />

        <DropdownSelect
          label="Number of Outfits"
          value={outfitCount}
          options={COUNT_OPTIONS}
          onChange={setOutfitCount}
        />

        <FieldInput
          label="City for live weather (optional)"
          value={location}
          onChangeText={setLocation}
          placeholder="e.g. Mumbai, Bengaluru"
        />

        <FieldInput
          label="Extra notes (optional)"
          value={extraRequirements}
          onChangeText={setExtraRequirements}
          placeholder="e.g. presenting in class, avoid heavy layers"
          multiline
        />

        <PrimaryButton
          label={loading ? "Styling your wardrobe…" : "Generate Outfits"}
          onPress={() => void handleGenerate()}
          loading={loading}
        />
      </EditorialCard>

      {error ? <ErrorBanner message={error} /> : null}
      {notice ? (
        <EditorialCard tinted>
          <Text style={styles.bodyText}>{notice}</Text>
        </EditorialCard>
      ) : null}

      {outfits.map((outfit) => {
        const cleanName = stripBracketedText(outfit.name);
        const cleanExplanation = stripBracketedText(outfit.explanation);
        const cleanTip = outfit.stylingTip
          ? stripBracketedText(outfit.stylingTip)
          : "";

        return (
          <EditorialCard key={outfit.id}>
            <View style={styles.rowBetween}>
              <Text style={styles.outfitTitle}>{cleanName}</Text>
              <Badge label={outfit.occasion.replaceAll("_", " ")} tone="blush" />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.itemStrip}>
                {outfit.items.map((oi) => {
                  const uri = resolveAssetUrl(oi.item.imageUrl);
                  return (
                    <View key={oi.id} style={styles.pieceCard}>
                      {uri ? (
                        <Image source={{ uri }} style={styles.pieceImage} />
                      ) : (
                        <View style={styles.piecePlaceholder} />
                      )}
                      <Text numberOfLines={1} style={styles.pieceName}>
                        {oi.item.name}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </ScrollView>

            <Text style={styles.bodyText}>{cleanExplanation}</Text>

            {cleanTip ? (
              <Text style={styles.tipInline}>
                <Text style={styles.tipInlineLabel}>Styling tip: </Text>
                {cleanTip}
              </Text>
            ) : null}

            <View style={styles.actionRow}>
              <PrimaryButton
                label={outfit.isSaved ? "Saved" : "Save Look"}
                onPress={() => void handleSave(outfit)}
                loading={savingId === outfit.id}
                style={{ flex: 1 }}
              />
              <OutlineButton
                label={outfit.feedback === "like" ? "Liked ✓" : "Like"}
                onPress={() => void handleFeedback(outfit.id, "like")}
              />
              <OutlineButton
                label={outfit.feedback === "dislike" ? "Disliked" : "Pass"}
                onPress={() => void handleFeedback(outfit.id, "dislike")}
              />
            </View>
          </EditorialCard>
        );
      })}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  outfitTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  bodyText: { fontSize: 13, lineHeight: 19, color: STYLO_COLORS.text },
  itemStrip: { flexDirection: "row", gap: 10 },
  pieceCard: { width: 104, gap: 4 },
  pieceImage: {
    width: 104,
    height: 126,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
  },
  piecePlaceholder: {
    width: 104,
    height: 126,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
  },
  pieceName: { fontSize: 11, fontWeight: "600", color: STYLO_COLORS.primary },
  tipInline: {
    fontSize: 13,
    lineHeight: 19,
    color: STYLO_COLORS.textMuted,
  },
  tipInlineLabel: {
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  actionRow: { flexDirection: "row", gap: 8, alignItems: "center" },
});
