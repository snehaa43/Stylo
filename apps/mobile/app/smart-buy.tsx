import React, { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import {
  STYLO_COLORS,
  WARDROBE_CATEGORIES,
  WARDROBE_CATEGORY_LABELS,
  type ShoppingDecision,
  type ShoppingItem,
  type WardrobeCategory,
} from "@stylo/shared";
import {
  Badge,
  Chip,
  EditorialCard,
  EmptyView,
  ErrorBanner,
  FieldInput,
  LoadingView,
  OutlineButton,
  PrimaryButton,
  ScreenContainer,
  SectionHeader,
} from "@/components/ui";
import { mobileApiFetch } from "@/lib/apiClient";

export default function SmartBuyScreen() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [productName, setProductName] = useState("");
  const [categoryHint, setCategoryHint] = useState<WardrobeCategory>("tops");
  const [colorHint, setColorHint] = useState("");
  const [priceText, setPriceText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await mobileApiFetch<ShoppingItem[]>("/api/smart-buy");
      setItems(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load Smart Buy list."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleAnalyze() {
    if (productName.trim().length < 2) {
      setError("Enter a product name first.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const created = await mobileApiFetch<ShoppingItem>(
        "/api/smart-buy/analyze",
        {
          method: "POST",
          body: {
            productName: productName.trim(),
            categoryHint,
            colorHint: colorHint.trim() || undefined,
            price: priceText.trim() ? Number(priceText) : null,
            currency: "INR",
          },
        }
      );
      setItems((prev) => [created, ...prev]);
      setProductName("");
      setColorHint("");
      setPriceText("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDecision(id: string, status: ShoppingDecision) {
    try {
      const updated = await mobileApiFetch<ShoppingItem>("/api/smart-buy", {
        method: "PATCH",
        body: { id, status },
      });
      setItems((prev) => prev.map((it) => (it.id === id ? updated : it)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update status.");
    }
  }

  return (
    <ScreenContainer>
      <SectionHeader
        eyebrow="INTENTIONAL SHOPPING"
        title="Smart Buy"
        subtitle="Check duplicates and wardrobe versatility before buying."
      />

      <EditorialCard>
        {error ? <ErrorBanner message={error} /> : null}
        <FieldInput
          label="Product name"
          value={productName}
          onChangeText={setProductName}
          placeholder="e.g. Structured Tan Tote"
        />

        <View style={{ gap: 6 }}>
          <Text style={styles.label}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chipRow}>
              {WARDROBE_CATEGORIES.map((cat) => (
                <Chip
                  key={cat}
                  label={WARDROBE_CATEGORY_LABELS[cat]}
                  selected={categoryHint === cat}
                  onPress={() => setCategoryHint(cat)}
                />
              ))}
            </View>
          </ScrollView>
        </View>

        <FieldInput
          label="Color (optional)"
          value={colorHint}
          onChangeText={setColorHint}
          placeholder="e.g. tan, ivory"
        />

        <FieldInput
          label="Price in INR (optional)"
          value={priceText}
          onChangeText={setPriceText}
          keyboardType="numeric"
          placeholder="Leave blank if unknown"
        />

        <PrimaryButton
          label="Analyze Purchase"
          onPress={() => void handleAnalyze()}
          loading={submitting}
        />
      </EditorialCard>

      {loading ? (
        <LoadingView label="Loading wishlist…" />
      ) : items.length === 0 ? (
        <EmptyView
          title="No Smart Buy reports yet"
          description="Evaluate a piece above to check for closet duplicates and combinations unlocked."
        />
      ) : (
        items.map((item) => (
          <EditorialCard key={item.id}>
            <View style={styles.rowBetween}>
              <Text style={styles.itemTitle}>{item.name}</Text>
              <Badge label={item.status} tone="blush" />
            </View>
            <Text style={styles.meta}>
              {item.price !== null
                ? `${item.currency} ${item.price.toLocaleString()}`
                : "Price not entered"}{" "}
              · {item.report.estimatedCombinationsUnlocked} combos unlocked
            </Text>
            <Text style={styles.body}>{item.report.reasoning}</Text>
            <View style={styles.decisionRow}>
              {(["wishlist", "bought", "skipped", "undecided"] as const).map(
                (dec) => (
                  <OutlineButton
                    key={dec}
                    label={dec}
                    onPress={() => void handleDecision(item.id, dec)}
                    style={
                      item.status === dec
                        ? { borderColor: STYLO_COLORS.primary, borderWidth: 2 }
                        : undefined
                    }
                  />
                )
              )}
            </View>
          </EditorialCard>
        ))
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: "600", color: STYLO_COLORS.primary },
  chipRow: { flexDirection: "row", gap: 8 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  itemTitle: { flex: 1, fontSize: 16, fontWeight: "600", color: STYLO_COLORS.primary },
  meta: { fontSize: 12, color: STYLO_COLORS.textMuted },
  body: { fontSize: 13, lineHeight: 19, color: STYLO_COLORS.text },
  decisionRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
