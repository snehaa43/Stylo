import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { STYLO_COLORS, type Outfit, type StyleProfile, type WardrobeItem } from "@stylo/shared";

export interface MobileDashboardMetric {
  id: "wardrobe_ready" | "style_dna" | "closet_balance" | "closet_styled";
  label: string;
  percentage: number;
  detail: string;
  href: string;
  accentColor: string;
}

function getCorePillar(category: string): string {
  if (["tops", "kurta", "kurti"].includes(category)) return "tops";
  if (["bottoms", "ethnic_bottoms"].includes(category)) return "bottoms";
  if (category === "footwear") return "footwear";
  if (
    ["outerwear", "dresses", "saree", "lehenga", "indo_western"].includes(
      category
    )
  ) {
    return "layers_and_onepiece";
  }
  return "accessories";
}

/**
 * Computes the exact same 4 real measured radial metrics as the Stylo website dashboard.
 */
export function computeMobileDashboardMetrics(params: {
  allItems: WardrobeItem[];
  savedOutfits: Outfit[];
  styleProfile: StyleProfile | null;
}): MobileDashboardMetric[] {
  const totalItems = params.allItems.length;
  const availableItems = params.allItems.filter(
    (item) => item.status === "available"
  ).length;

  const readyPct =
    totalItems > 0 ? Math.round((availableItems / totalItems) * 100) : 0;

  let dnaPct = 0;
  let dnaDetail = "Take the style quiz";
  const sp = params.styleProfile;
  if (sp) {
    if (sp.questionnaireResponses) {
      dnaPct = 100;
      dnaDetail =
        sp.questionnaireAnalysis?.primaryAesthetic.title?.trim() ||
        "Quiz completed";
    } else {
      const filledSignals = [
        sp.preferredStyles.length > 0,
        sp.preferredColors.length > 0,
        sp.preferredFits.length > 0,
        sp.comfortPreferences.length > 0,
        sp.onboardingCompleted,
      ].filter(Boolean).length;
      dnaPct = Math.round((filledSignals / 5) * 100);
      dnaDetail =
        dnaPct === 100
          ? "Profile complete"
          : dnaPct > 0
            ? `${filledSignals} of 5 preferences set`
            : "Take the style quiz";
    }
  }

  const coveredPillars = new Set(
    params.allItems.map((item) => getCorePillar(item.category))
  ).size;
  const balancePct =
    totalItems > 0 ? Math.min(100, Math.round((coveredPillars / 5) * 100)) : 0;

  const styledIds = new Set(
    params.savedOutfits.flatMap((o) => o.items.map((i) => i.wardrobeItemId))
  );
  const uniqueStyledCount = params.allItems.filter((item) =>
    styledIds.has(item.id)
  ).length;
  const styledPct =
    totalItems > 0
      ? Math.min(100, Math.round((uniqueStyledCount / totalItems) * 100))
      : 0;

  return [
    {
      id: "wardrobe_ready",
      label: "Wardrobe Ready",
      percentage: readyPct,
      detail:
        totalItems > 0
          ? `${availableItems} of ${totalItems} available`
          : "Add clothes to track",
      href: "/(tabs)/wardrobe",
      accentColor: "#c85524",
    },
    {
      id: "style_dna",
      label: "Style DNA",
      percentage: dnaPct,
      detail: dnaDetail,
      href: "/style-dna",
      accentColor: "#4e7a5b",
    },
    {
      id: "closet_balance",
      label: "Closet Balance",
      percentage: balancePct,
      detail:
        totalItems > 0
          ? `${coveredPillars} of 5 core categories`
          : "0 categories added",
      href: "/(tabs)/wardrobe",
      accentColor: "#d49442",
    },
    {
      id: "closet_styled",
      label: "Closet Styled",
      percentage: styledPct,
      detail:
        totalItems > 0
          ? `${uniqueStyledCount} of ${totalItems} in saved looks`
          : "Save outfits to track",
      href: "/outfits",
      accentColor: "#a82438",
    },
  ];
}

const RING_SIZE = 86;
const HALF_RING = RING_SIZE / 2;
const STROKE = 8;
const RING_RADIUS = HALF_RING - STROKE / 2;
const SEGMENTS = 60;

function RadialProgressRing({
  percentage,
  color,
}: {
  percentage: number;
  color: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const filledSteps =
    clamped === 0 ? 0 : Math.max(1, Math.round((clamped / 100) * SEGMENTS));

  const dots = Array.from({ length: filledSteps }, (_, idx) => {
    const angleRad = ((idx / SEGMENTS) * 360 - 90) * (Math.PI / 180);
    const x = HALF_RING + RING_RADIUS * Math.cos(angleRad) - STROKE / 2;
    const y = HALF_RING + RING_RADIUS * Math.sin(angleRad) - STROKE / 2;
    return { idx, x, y };
  });

  return (
    <View style={styles.ringWrap}>
      {/* Crisp circular background track */}
      <View style={styles.ringTrack} />

      {/* Smooth continuous colored progress arc (Android Fabric & iOS safe) */}
      {dots.map((dot) => (
        <View
          key={dot.idx}
          style={[
            styles.arcDot,
            {
              left: dot.x,
              top: dot.y,
              backgroundColor: color,
            },
          ]}
        />
      ))}

      <Text style={styles.ringPercent}>{clamped}%</Text>
    </View>
  );
}

export function MetricRingCard({
  metric,
  onPress,
}: {
  metric: MobileDashboardMetric;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${metric.label}: ${metric.percentage} percent, ${metric.detail}`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <Text numberOfLines={1} style={styles.label}>
        {metric.label}
      </Text>

      <RadialProgressRing
        percentage={metric.percentage}
        color={metric.accentColor}
      />

      <Text numberOfLines={1} style={styles.detail}>
        {metric.detail}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: "rgba(255, 252, 248, 0.78)",
    paddingHorizontal: 12,
    paddingVertical: 16,
    gap: 10,
    shadowColor: "#3b2112",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
  },
  cardPressed: {
    opacity: 0.84,
  },
  label: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: STYLO_COLORS.primary,
    textAlign: "center",
  },
  ringWrap: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  ringTrack: {
    position: "absolute",
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: HALF_RING,
    borderWidth: STROKE,
    borderColor: "#ebe2d8",
  },
  arcDot: {
    position: "absolute",
    width: STROKE,
    height: STROKE,
    borderRadius: STROKE / 2,
  },
  ringPercent: {
    fontSize: 20,
    fontWeight: "700",
    color: STYLO_COLORS.primary,
  },
  detail: {
    fontSize: 11,
    color: STYLO_COLORS.textMuted,
    textAlign: "center",
  },
});
