import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { STYLO_COLORS, type StyleProfile } from "@stylo/shared";
import {
  Badge,
  EditorialCard,
  EmptyView,
  ErrorBanner,
  LoadingView,
  OutlineButton,
  ScreenContainer,
  SectionHeader,
} from "@/components/ui";
import { mobileApiFetch } from "@/lib/apiClient";

export default function StyleDnaScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<StyleProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await mobileApiFetch<{ profile: StyleProfile }>("/api/style-dna");
      setProfile(res.profile);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load your Style DNA."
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
        <LoadingView label="Loading Style DNA…" />
      </ScreenContainer>
    );
  }

  if (error) {
    return (
      <ScreenContainer>
        <ErrorBanner message={error} onRetry={() => void load()} />
      </ScreenContainer>
    );
  }

  const analysis = profile?.questionnaireAnalysis;

  if (!analysis) {
    return (
      <ScreenContainer>
        <SectionHeader
          eyebrow="STYLE DNA"
          title="My Style DNA"
          subtitle="Complete the 10-question Style Discovery questionnaire to unlock your personalised Style DNA."
        />
        <EmptyView
          title="No Style DNA profile yet"
          description="Answer 10 quick fashion questions in Discover to generate your aesthetic archetype, palette, and silhouette formula."
          actionLabel="Start Style Discovery"
          onAction={() => router.push("/(tabs)/discover")}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <SectionHeader
        eyebrow="YOUR STYLE IDENTITY"
        title={analysis.primaryAesthetic.title}
        subtitle={analysis.overallSummary}
      />

      {/* Warm brown Fashion Personality card matching Stylo Web */}
      <View style={styles.brownPersonalityCard}>
        <Text style={styles.brownEyebrow}>FASHION PERSONALITY</Text>
        <Text style={styles.brownTitle}>
          {analysis.fashionPersonality.archetype}
        </Text>
        <Text style={styles.brownBody}>
          {analysis.fashionPersonality.summary}
        </Text>

        {analysis.secondaryInfluences.length > 0 ? (
          <View style={styles.influencesBlock}>
            <Text style={styles.brownEyebrow}>SECONDARY INFLUENCES</Text>
            <View style={styles.tagWrap}>
              {analysis.secondaryInfluences.map((inf) => (
                <View key={inf} style={styles.brownTag}>
                  <Text style={styles.brownTagText}>{inf}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </View>

      {/* Colour Palette */}
      <EditorialCard>
        <Text style={styles.eyebrow}>PREFERRED COLOUR PALETTE</Text>
        <Text style={styles.cardHeading}>
          {analysis.preferredColourPalette.paletteName}
        </Text>
        <View style={styles.tagWrap}>
          {analysis.preferredColourPalette.shades.map((shade) => (
            <Badge key={shade} label={shade} tone="neutral" />
          ))}
        </View>
        <Text style={styles.bodyText}>
          {analysis.preferredColourPalette.guidance}
        </Text>
      </EditorialCard>

      {/* Preferred Silhouettes */}
      <EditorialCard>
        <Text style={styles.eyebrow}>PREFERRED SILHOUETTES</Text>
        <Text style={styles.cardHeading}>
          {analysis.preferredSilhouettes.fitFocus}
        </Text>
        <View style={styles.tagWrap}>
          {analysis.preferredSilhouettes.shapes.map((shape) => (
            <Badge key={shape} label={shape} tone="blush" />
          ))}
        </View>
        <Text style={styles.bodyText}>
          {analysis.preferredSilhouettes.guidance}
        </Text>
      </EditorialCard>

      {/* Styling Strengths with numbered warm-brown boxes */}
      <EditorialCard>
        <Text style={styles.eyebrow}>STYLING STRENGTHS & PREFERENCES</Text>
        <View style={{ gap: 10 }}>
          {analysis.stylingStrengths.map((strength, idx) => (
            <View key={strength} style={styles.strengthRow}>
              <View style={styles.numBox}>
                <Text style={styles.numText}>
                  {String(idx + 1).padStart(2, "0")}
                </Text>
              </View>
              <Text style={[styles.bodyText, { flex: 1 }]}>{strength}</Text>
            </View>
          ))}
        </View>
      </EditorialCard>

      {/* Conceptual Outfit Recommendations */}
      <EditorialCard tinted>
        <Text style={styles.eyebrow}>SIGNATURE OUTFIT FORMULAS</Text>
        <View style={{ gap: 12 }}>
          {analysis.outfitRecommendations.map((rec) => (
            <View key={rec.title} style={styles.formulaBox}>
              <Text style={styles.formulaOccasion}>{rec.occasion}</Text>
              <Text style={styles.formulaTitle}>{rec.title}</Text>
              <Text style={styles.bodyText}>{rec.description}</Text>
            </View>
          ))}
        </View>
      </EditorialCard>

      <OutlineButton
        label="Edit Questionnaire Responses"
        onPress={() => router.push("/(tabs)/discover")}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  brownPersonalityCard: {
    backgroundColor: STYLO_COLORS.primary,
    padding: 20,
    gap: 10,
  },
  brownEyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.6,
    color: "#e6d7c7",
  },
  brownTitle: {
    fontSize: 22,
    fontWeight: "600",
    color: STYLO_COLORS.white,
  },
  brownBody: {
    fontSize: 13,
    lineHeight: 20,
    color: "#f4ebe2",
  },
  influencesBlock: {
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.2)",
    paddingTop: 12,
    gap: 8,
  },
  brownTag: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  brownTagText: { fontSize: 12, color: STYLO_COLORS.white },
  eyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: STYLO_COLORS.mutedBrown,
  },
  cardHeading: {
    fontSize: 18,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  bodyText: { fontSize: 13, lineHeight: 19, color: STYLO_COLORS.text },
  tagWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  strengthRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  numBox: {
    width: 30,
    height: 30,
    backgroundColor: STYLO_COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  numText: { color: STYLO_COLORS.white, fontSize: 12, fontWeight: "700" },
  formulaBox: {
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.white,
    padding: 12,
    gap: 4,
  },
  formulaOccasion: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: STYLO_COLORS.mutedBrown,
  },
  formulaTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
});
