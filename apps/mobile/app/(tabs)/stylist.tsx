import React, { useState } from "react";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  OCCASIONS,
  OCCASION_LABELS,
  STYLE_TAGS,
  STYLO_COLORS,
  type Occasion,
  type Outfit,
} from "@stylo/shared";
import {
  Badge,
  Chip,
  EditorialCard,
  ErrorBanner,
  FieldInput,
  OutlineButton,
  PrimaryButton,
  ScreenContainer,
  SectionHeader,
} from "@/components/ui";
import { mobileApiFetch, resolveAssetUrl } from "@/lib/apiClient";

export default function StylistTab() {
  const [occasion, setOccasion] = useState<Occasion>("college");
  const [style, setStyle] = useState<string>("minimal");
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
          extraRequirements: extraRequirements.trim() || undefined,
          count: 3,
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

  async function handleFeedback(outfitId: string, feedbackType: "like" | "dislike") {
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
        <Text style={styles.label}>Occasion</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chipRow}>
            {OCCASIONS.map((occ) => (
              <Chip
                key={occ}
                label={OCCASION_LABELS[occ]}
                selected={occasion === occ}
                onPress={() => setOccasion(occ)}
              />
            ))}
          </View>
        </ScrollView>

        <Text style={styles.label}>Style Vibe</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chipRow}>
            {STYLE_TAGS.map((tag) => (
              <Chip
                key={tag}
                label={tag.replaceAll("_", " ")}
                selected={style === tag}
                onPress={() => setStyle(tag)}
              />
            ))}
          </View>
        </ScrollView>

        <FieldInput
          label="Extra notes (optional)"
          value={extraRequirements}
          onChangeText={setExtraRequirements}
          placeholder="e.g. breathable fabrics, lots of walking"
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

      {outfits.map((outfit) => (
        <EditorialCard key={outfit.id}>
          <View style={styles.rowBetween}>
            <Text style={styles.outfitTitle}>{outfit.name}</Text>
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

          <Text style={styles.bodyText}>{outfit.explanation}</Text>

          {outfit.stylingTip ? (
            <View style={styles.tipBox}>
              <Text style={styles.tipLabel}>STYLING TIP</Text>
              <Text style={styles.tipText}>{outfit.stylingTip}</Text>
            </View>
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
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  chipRow: { flexDirection: "row", gap: 8 },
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
  tipBox: {
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
    padding: 12,
    gap: 4,
  },
  tipLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.4,
    color: STYLO_COLORS.mutedBrown,
  },
  tipText: { fontSize: 13, color: STYLO_COLORS.primary, lineHeight: 18 },
  actionRow: { flexDirection: "row", gap: 8, alignItems: "center" },
});
