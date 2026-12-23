import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { STYLO_COLORS, type Outfit } from "@stylo/shared";
import {
  Badge,
  EditorialCard,
  EmptyView,
  ErrorBanner,
  LoadingView,
  ScreenContainer,
  SectionHeader,
} from "@/components/ui";
import { mobileApiFetch, resolveAssetUrl } from "@/lib/apiClient";

export default function SavedOutfitsScreen() {
  const router = useRouter();
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await mobileApiFetch<{ items: Outfit[] }>(
        "/api/outfits?page=1&pageSize=30&saved=true"
      );
      setOutfits(res.items ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load saved outfits."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <ScreenContainer>
      <SectionHeader
        eyebrow="SAVED LOOKS"
        title="Saved Outfits"
        subtitle="Outfits bookmarked from AI Stylist across web and mobile."
      />

      {error ? <ErrorBanner message={error} onRetry={() => void load()} /> : null}

      {loading ? (
        <LoadingView label="Loading saved outfits…" />
      ) : outfits.length === 0 ? (
        <EmptyView
          title="No saved outfits yet"
          description="Generate looks in AI Stylist and tap Save Look to build your personal lookbook."
          actionLabel="Open AI Stylist"
          onAction={() => router.push("/(tabs)/stylist")}
        />
      ) : (
        outfits.map((outfit) => (
          <EditorialCard key={outfit.id}>
            <View style={styles.rowBetween}>
              <Text style={styles.title}>{outfit.name}</Text>
              <Badge label={outfit.occasion.replaceAll("_", " ")} tone="blush" />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.strip}>
                {outfit.items.map((oi) => {
                  const uri = resolveAssetUrl(oi.item.imageUrl);
                  return (
                    <View key={oi.id} style={styles.piece}>
                      {uri ? (
                        <Image source={{ uri }} style={styles.img} />
                      ) : (
                        <View style={styles.img} />
                      )}
                      <Text numberOfLines={1} style={styles.caption}>
                        {oi.item.name}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
            <Text style={styles.body}>{outfit.explanation}</Text>
          </EditorialCard>
        ))
      )}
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
  title: { flex: 1, fontSize: 17, fontWeight: "600", color: STYLO_COLORS.primary },
  strip: { flexDirection: "row", gap: 10 },
  piece: { width: 96, gap: 4 },
  img: {
    width: 96,
    height: 116,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
  },
  caption: { fontSize: 11, color: STYLO_COLORS.primary, fontWeight: "500" },
  body: { fontSize: 13, lineHeight: 19, color: STYLO_COLORS.textMuted },
});
