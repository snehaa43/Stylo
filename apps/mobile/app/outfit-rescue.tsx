import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { STYLO_COLORS, type OutfitRescueResult } from "@stylo/shared";
import {
  Badge,
  EditorialCard,
  ErrorBanner,
  FieldInput,
  PrimaryButton,
  ScreenContainer,
  SectionHeader,
} from "@/components/ui";
import { mobileApiFetch } from "@/lib/apiClient";

export default function OutfitRescueScreen() {
  const [question, setQuestion] = useState("");
  const [occasion, setOccasion] = useState("casual");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OutfitRescueResult | null>(null);

  async function handleRescue() {
    if (question.trim().length < 4) {
      setError("Describe your styling dilemma briefly.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await mobileApiFetch<OutfitRescueResult>(
        "/api/outfit-rescue",
        {
          method: "POST",
          body: {
            question: question.trim(),
            occasion: occasion.trim() || undefined,
          },
        }
      );
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not run Outfit Rescue."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer>
      <SectionHeader
        eyebrow="QUICK FIX"
        title="Outfit Rescue"
        subtitle="Stuck before heading out? Ask Stylo for fast solutions using your wardrobe."
      />

      <EditorialCard>
        {error ? <ErrorBanner message={error} /> : null}
        <FieldInput
          label="What's the dilemma?"
          value={question}
          onChangeText={setQuestion}
          multiline
          placeholder="e.g. My black trousers are in laundry — what can I wear with my ivory shirt for a college presentation?"
        />
        <FieldInput
          label="Occasion (optional)"
          value={occasion}
          onChangeText={setOccasion}
          placeholder="e.g. college, office, dinner"
        />
        <PrimaryButton
          label="Rescue My Outfit"
          onPress={() => void handleRescue()}
          loading={loading}
        />
      </EditorialCard>

      {result ? (
        <View style={{ gap: 14 }}>
          <EditorialCard tinted>
            <Text style={styles.summary}>{result.summary}</Text>
          </EditorialCard>

          {result.wardrobeSuggestions.map((sug) => (
            <EditorialCard key={sug.title}>
              <Badge label="From your wardrobe" tone="sage" />
              <Text style={styles.cardTitle}>{sug.title}</Text>
              <Text style={styles.body}>{sug.explanation}</Text>
              <Text style={styles.tradeOff}>Note: {sug.tradeOff}</Text>
            </EditorialCard>
          ))}

          {result.generalSuggestions.map((sug) => (
            <EditorialCard key={sug.title}>
              <Badge label="General tip" tone="blush" />
              <Text style={styles.cardTitle}>{sug.title}</Text>
              <Text style={styles.body}>{sug.explanation}</Text>
            </EditorialCard>
          ))}
        </View>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  summary: { fontSize: 14, lineHeight: 20, color: STYLO_COLORS.primary, fontWeight: "500" },
  cardTitle: { fontSize: 16, fontWeight: "600", color: STYLO_COLORS.primary },
  body: { fontSize: 13, lineHeight: 19, color: STYLO_COLORS.text },
  tradeOff: { fontSize: 12, color: STYLO_COLORS.textMuted },
});
