import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { STYLO_COLORS, type WardrobeInsightsReport } from "@stylo/shared";
import {
  Badge,
  EditorialCard,
  ErrorBanner,
  LoadingView,
  ScreenContainer,
  SectionHeader,
} from "@/components/ui";
import { mobileApiFetch } from "@/lib/apiClient";

export default function InsightsScreen() {
  const [report, setReport] = useState<WardrobeInsightsReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await mobileApiFetch<WardrobeInsightsReport>(
        "/api/wardrobe/insights"
      );
      setReport(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load wardrobe insights."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingView label="Calculating wardrobe insights…" />
      </ScreenContainer>
    );
  }

  if (error || !report) {
    return (
      <ScreenContainer>
        <ErrorBanner
          message={error ?? "Insights unavailable."}
          onRetry={() => void load()}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <SectionHeader
        eyebrow="ANALYTICS"
        title="Wardrobe Insights"
        subtitle={report.dataHonestyNote}
      />

      <View style={styles.statGrid}>
        <EditorialCard style={styles.statCard} tinted>
          <Text style={styles.statNum}>{report.totalItems}</Text>
          <Text style={styles.statLabel}>Total Items</Text>
        </EditorialCard>
        <EditorialCard style={styles.statCard} tinted>
          <Text style={styles.statNum}>{report.availableItems}</Text>
          <Text style={styles.statLabel}>Available Now</Text>
        </EditorialCard>
        <EditorialCard style={styles.statCard} tinted>
          <Text style={styles.statNum}>{report.estimatedCombinations}</Text>
          <Text style={styles.statLabel}>Est. Combos</Text>
        </EditorialCard>
        <EditorialCard style={styles.statCard} tinted>
          <Text style={styles.statNum}>{report.recordedWearEvents}</Text>
          <Text style={styles.statLabel}>Wear Logs</Text>
        </EditorialCard>
      </View>

      <EditorialCard>
        <Text style={styles.cardHeading}>Category Breakdown</Text>
        <View style={styles.tagWrap}>
          {report.categoryDistribution.map((c) => (
            <Badge
              key={c.category}
              label={`${c.label}: ${c.count}`}
              tone="neutral"
            />
          ))}
        </View>
      </EditorialCard>

      {report.wardrobeGaps.length > 0 ? (
        <EditorialCard>
          <Text style={styles.cardHeading}>Identified Gaps</Text>
          {report.wardrobeGaps.map((gap) => (
            <View key={gap.category} style={styles.gapRow}>
              <Text style={styles.gapTitle}>{gap.category}</Text>
              <Text style={styles.body}>{gap.evidence}</Text>
              <Text style={styles.meta}>{gap.impact}</Text>
            </View>
          ))}
        </EditorialCard>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  statGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  statCard: { width: "48%", alignItems: "flex-start" },
  statNum: { fontSize: 28, fontWeight: "700", color: STYLO_COLORS.primary },
  statLabel: { fontSize: 12, color: STYLO_COLORS.mutedBrown, fontWeight: "600" },
  cardHeading: { fontSize: 17, fontWeight: "600", color: STYLO_COLORS.primary },
  tagWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  gapRow: {
    borderTopWidth: 1,
    borderTopColor: STYLO_COLORS.border,
    paddingTop: 10,
    gap: 3,
  },
  gapTitle: { fontSize: 14, fontWeight: "600", color: STYLO_COLORS.primary },
  body: { fontSize: 13, color: STYLO_COLORS.text },
  meta: { fontSize: 12, color: STYLO_COLORS.textMuted },
});
