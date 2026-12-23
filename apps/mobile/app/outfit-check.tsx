import React, { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { Image, StyleSheet, Text, View } from "react-native";
import { STYLO_COLORS, type OutfitCheckResult } from "@stylo/shared";
import {
  EditorialCard,
  ErrorBanner,
  FieldInput,
  OutlineButton,
  PrimaryButton,
  ScreenContainer,
  SectionHeader,
} from "@/components/ui";
import { mobileApiFetch } from "@/lib/apiClient";

export default function OutfitCheckScreen() {
  const [occasion, setOccasion] = useState("college");
  const [contextNotes, setContextNotes] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoMime, setPhotoMime] = useState("image/jpeg");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OutfitCheckResult | null>(null);

  async function pickPhoto() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setError("Photo library permission is required.");
      return;
    }
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });
    if (!picked.canceled && picked.assets[0]) {
      setPhotoUri(picked.assets[0].uri);
      setPhotoMime(picked.assets[0].mimeType || "image/jpeg");
    }
  }

  async function handleCheck() {
    setLoading(true);
    setError(null);
    try {
      let data: OutfitCheckResult;
      if (photoUri) {
        const formData = new FormData();
        formData.append("occasion", occasion.trim() || "casual");
        if (contextNotes.trim()) formData.append("contextNotes", contextNotes.trim());
        formData.append("file", {
          uri: photoUri,
          name: `outfit-check-${Date.now()}.jpg`,
          type: photoMime,
        } as unknown as Blob);
        data = await mobileApiFetch<OutfitCheckResult>("/api/outfit-check", {
          method: "POST",
          formData,
        });
      } else {
        data = await mobileApiFetch<OutfitCheckResult>("/api/outfit-check", {
          method: "POST",
          body: {
            occasion: occasion.trim() || "casual",
            contextNotes: contextNotes.trim() || undefined,
          },
        });
      }
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not run Reality Check."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer>
      <SectionHeader
        eyebrow="OUTFIT REALITY CHECK"
        title="Coordination & Practicality Check"
        subtitle="Constructive styling feedback focused solely on coordination, comfort, and occasion suitability."
      />

      <EditorialCard>
        {error ? <ErrorBanner message={error} /> : null}
        {photoUri ? <Image source={{ uri: photoUri }} style={styles.preview} /> : null}
        <OutlineButton label={photoUri ? "Change Outfit Photo" : "Choose Outfit Photo (optional)"} onPress={() => void pickPhoto()} />

        <FieldInput
          label="Occasion"
          value={occasion}
          onChangeText={setOccasion}
          placeholder="e.g. office, college, wedding"
        />

        <FieldInput
          label="Context notes (optional)"
          value={contextNotes}
          onChangeText={setContextNotes}
          placeholder="e.g. outdoor evening event, lots of walking"
        />

        <PrimaryButton
          label="Run Reality Check"
          onPress={() => void handleCheck()}
          loading={loading}
        />
      </EditorialCard>

      {result ? (
        <EditorialCard tinted>
          <Text style={styles.heading}>Suitability Summary</Text>
          <Text style={styles.body}>{result.suitabilitySummary}</Text>

          <Text style={styles.subHeading}>Coordination Notes</Text>
          {result.coordinationNotes.map((n) => (
            <Text key={n} style={styles.bullet}>• {n}</Text>
          ))}

          <Text style={styles.subHeading}>Practicality</Text>
          {result.practicalityNotes.map((n) => (
            <Text key={n} style={styles.bullet}>• {n}</Text>
          ))}

          {result.suggestedAdjustments.length > 0 ? (
            <View style={{ gap: 4 }}>
              <Text style={styles.subHeading}>Suggested Adjustments</Text>
              {result.suggestedAdjustments.map((n) => (
                <Text key={n} style={styles.bullet}>• {n}</Text>
              ))}
            </View>
          ) : null}

          <Text style={styles.disclaimer}>{result.disclaimer}</Text>
        </EditorialCard>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  preview: {
    width: "100%",
    height: 220,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
  },
  heading: { fontSize: 16, fontWeight: "600", color: STYLO_COLORS.primary },
  subHeading: { fontSize: 13, fontWeight: "700", color: STYLO_COLORS.primary, marginTop: 6 },
  body: { fontSize: 13, lineHeight: 19, color: STYLO_COLORS.text },
  bullet: { fontSize: 13, lineHeight: 19, color: STYLO_COLORS.text },
  disclaimer: { fontSize: 11, color: STYLO_COLORS.textMuted, marginTop: 8 },
});
