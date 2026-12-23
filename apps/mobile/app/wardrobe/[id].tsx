import React, { useCallback, useEffect, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Alert, Image, StyleSheet, Text, View } from "react-native";
import {
  STYLO_COLORS,
  WARDROBE_CATEGORY_LABELS,
  WARDROBE_STATUSES,
  type WardrobeItem,
  type WardrobeStatus,
} from "@stylo/shared";
import {
  Badge,
  Chip,
  EditorialCard,
  ErrorBanner,
  LoadingView,
  OutlineButton,
  PrimaryButton,
  ScreenContainer,
} from "@/components/ui";
import { mobileApiFetch, resolveAssetUrl } from "@/lib/apiClient";

export default function WardrobeItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [item, setItem] = useState<WardrobeItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadItem = useCallback(async () => {
    if (!id) return;
    setError(null);
    try {
      const data = await mobileApiFetch<WardrobeItem>(`/api/wardrobe/${id}`);
      setItem(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load garment details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadItem();
  }, [loadItem]);

  async function updateField(patch: {
    status?: WardrobeStatus;
    isFavorite?: boolean;
  }) {
    if (!item) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await mobileApiFetch<WardrobeItem>(
        `/api/wardrobe/${item.id}`,
        {
          method: "PATCH",
          body: patch,
        }
      );
      setItem(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete() {
    if (!item) return;
    Alert.alert("Delete garment?", `Remove "${item.name}" from your wardrobe?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await mobileApiFetch(`/api/wardrobe/${item.id}`, {
              method: "DELETE",
            });
            router.back();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Delete failed.");
          }
        },
      },
    ]);
  }

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingView label="Loading garment…" />
      </ScreenContainer>
    );
  }

  if (!item) {
    return (
      <ScreenContainer>
        <ErrorBanner
          message={error ?? "Garment not found."}
          onRetry={() => void loadItem()}
        />
      </ScreenContainer>
    );
  }

  const imageUri = resolveAssetUrl(item.imageUrl);

  return (
    <ScreenContainer>
      {error ? <ErrorBanner message={error} /> : null}

      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.heroImage} />
      ) : null}

      <EditorialCard>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{item.name}</Text>
          <Badge label={WARDROBE_CATEGORY_LABELS[item.category]} tone="brown" />
        </View>

        <View style={styles.metaGrid}>
          <Text style={styles.metaLine}>Color: {item.color}</Text>
          {item.style ? <Text style={styles.metaLine}>Style: {item.style}</Text> : null}
          {item.fit ? <Text style={styles.metaLine}>Fit: {item.fit}</Text> : null}
          {item.pattern ? (
            <Text style={styles.metaLine}>Pattern: {item.pattern}</Text>
          ) : null}
        </View>

        <View style={{ gap: 8 }}>
          <Text style={styles.label}>Availability Status</Text>
          <View style={styles.statusRow}>
            {WARDROBE_STATUSES.map((st) => (
              <Chip
                key={st}
                label={st.replaceAll("_", " ")}
                selected={item.status === st}
                onPress={() => void updateField({ status: st })}
              />
            ))}
          </View>
        </View>

        <View style={styles.actionRow}>
          <PrimaryButton
            label={item.isFavorite ? "Favorited ★" : "Add to Favorites"}
            loading={saving}
            onPress={() => void updateField({ isFavorite: !item.isFavorite })}
            style={{ flex: 1 }}
          />
          <OutlineButton label="Delete" onPress={confirmDelete} />
        </View>
      </EditorialCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroImage: {
    width: "100%",
    height: 320,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  title: {
    flex: 1,
    fontSize: 22,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  metaGrid: { gap: 4 },
  metaLine: {
    fontSize: 13,
    color: STYLO_COLORS.text,
    textTransform: "capitalize",
  },
  label: { fontSize: 12, fontWeight: "600", color: STYLO_COLORS.primary },
  statusRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  actionRow: { flexDirection: "row", gap: 10, paddingTop: 6 },
});
