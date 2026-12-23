import React, { useCallback, useEffect, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  STYLO_COLORS,
  WARDROBE_CATEGORIES,
  WARDROBE_CATEGORY_LABELS,
  type WardrobeItem,
} from "@stylo/shared";
import {
  Badge,
  Chip,
  EmptyView,
  ErrorBanner,
  LoadingView,
  PrimaryButton,
} from "@/components/ui";
import { mobileApiFetch, resolveAssetUrl } from "@/lib/apiClient";

export default function WardrobeTab() {
  const router = useRouter();
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWardrobe = useCallback(async () => {
    setError(null);
    try {
      const params = new URLSearchParams({ page: "1", pageSize: "50" });
      if (category !== "all") params.set("category", category);
      if (search.trim()) params.set("search", search.trim());
      const res = await mobileApiFetch<{ items: WardrobeItem[] }>(
        `/api/wardrobe?${params.toString()}`
      );
      setItems(res.items ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load your wardrobe."
      );
    } finally {
      setLoading(false);
    }
  }, [category, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadWardrobe();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadWardrobe]);

  useFocusEffect(
    useCallback(() => {
      void loadWardrobe();
    }, [loadWardrobe])
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
      <View style={styles.topControls}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.eyebrow}>DIGITAL WARDROBE</Text>
            <Text style={styles.heading}>Your Closet ({items.length})</Text>
          </View>
          <PrimaryButton
            label="+ Add Item"
            onPress={() => router.push("/wardrobe/add")}
          />
        </View>

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search by name, colour, style…"
          placeholderTextColor={STYLO_COLORS.textMuted}
          style={styles.searchInput}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chipRow}>
            <Chip
              label="All"
              selected={category === "all"}
              onPress={() => setCategory("all")}
            />
            {WARDROBE_CATEGORIES.map((cat) => (
              <Chip
                key={cat}
                label={WARDROBE_CATEGORY_LABELS[cat]}
                selected={category === cat}
                onPress={() => setCategory(cat)}
              />
            ))}
          </View>
        </ScrollView>
      </View>

      {error ? (
        <View style={styles.padded}>
          <ErrorBanner message={error} onRetry={() => void loadWardrobe()} />
        </View>
      ) : null}

      {loading ? (
        <LoadingView label="Loading wardrobe…" />
      ) : items.length === 0 ? (
        <View style={styles.padded}>
          <EmptyView
            title="No garments found"
            description="Upload a photo of your clothes from your camera or photo library and let Stylo detect attributes automatically."
            actionLabel="Add First Garment"
            onAction={() => router.push("/wardrobe/add")}
          />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.gridContent}
          renderItem={({ item }) => {
            const uri = resolveAssetUrl(item.imageUrl);
            return (
              <Pressable
                onPress={() => router.push(`/wardrobe/${item.id}`)}
                style={styles.itemCard}
              >
                {uri ? (
                  <Image source={{ uri }} style={styles.itemImage} />
                ) : (
                  <View style={styles.itemPlaceholder} />
                )}
                <View style={styles.itemInfo}>
                  <Text numberOfLines={1} style={styles.itemName}>
                    {item.name}
                  </Text>
                  <Text style={styles.itemMeta}>
                    {WARDROBE_CATEGORY_LABELS[item.category]} · {item.color}
                  </Text>
                  <Badge
                    label={item.status.replaceAll("_", " ")}
                    tone={item.status === "available" ? "sage" : "neutral"}
                  />
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: STYLO_COLORS.background },
  topControls: {
    padding: 16,
    paddingBottom: 10,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: STYLO_COLORS.border,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.5,
    color: STYLO_COLORS.mutedBrown,
  },
  heading: {
    fontSize: 22,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: STYLO_COLORS.borderStrong,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: STYLO_COLORS.text,
    backgroundColor: STYLO_COLORS.white,
  },
  chipRow: { flexDirection: "row", gap: 8 },
  padded: { padding: 16 },
  gridContent: { padding: 16, gap: 12 },
  gridRow: { gap: 12 },
  itemCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.white,
  },
  itemImage: {
    width: "100%",
    height: 170,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
  },
  itemPlaceholder: {
    width: "100%",
    height: 170,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
  },
  itemInfo: { padding: 10, gap: 5 },
  itemName: { fontSize: 14, fontWeight: "600", color: STYLO_COLORS.primary },
  itemMeta: {
    fontSize: 11,
    color: STYLO_COLORS.textMuted,
    textTransform: "capitalize",
  },
});
