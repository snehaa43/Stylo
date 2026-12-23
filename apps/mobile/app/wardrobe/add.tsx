import React, { useState } from "react";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Image, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  STYLO_COLORS,
  WARDROBE_CATEGORIES,
  WARDROBE_CATEGORY_LABELS,
  type ClothingAnalysisResult,
  type WardrobeCategory,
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
import { mobileApiFetch } from "@/lib/apiClient";

export default function AddWardrobeScreen() {
  const router = useRouter();
  const [pickedUri, setPickedUri] = useState<string | null>(null);
  const [imagePath, setImagePath] = useState<string>("");
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confidenceNote, setConfidenceNote] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<WardrobeCategory>("tops");
  const [color, setColor] = useState("");
  const [style, setStyle] = useState("minimal");
  const [fit, setFit] = useState("regular");
  const [pattern, setPattern] = useState("solid");

  async function pickAndAnalyze(source: "camera" | "library") {
    setError(null);
    const perm =
      source === "camera"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!perm.granted) {
      setError(`Permission to access your ${source} is required.`);
      return;
    }

    const result =
      source === "camera"
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ["images"],
            quality: 0.8,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            quality: 0.8,
          });

    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    setPickedUri(asset.uri);
    setAnalyzing(true);
    setConfidenceNote(null);

    try {
      const formData = new FormData();
      const mimeType = asset.mimeType || "image/jpeg";
      const fileName = asset.fileName || `garment-${Date.now()}.jpg`;
      formData.append("file", {
        uri: asset.uri,
        name: fileName,
        type: mimeType,
      } as unknown as Blob);

      const analysis = await mobileApiFetch<ClothingAnalysisResult>(
        "/api/wardrobe/analyze",
        {
          method: "POST",
          formData,
        }
      );

      setName(analysis.name || "");
      setCategory(analysis.category || "tops");
      setColor(analysis.color || "");
      setStyle(analysis.style || "minimal");
      setFit(analysis.fit || "regular");
      setPattern(analysis.pattern || "solid");
      setImagePath(analysis.imagePath || "");
      setConfidenceNote(analysis.confidenceNote || null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "AI image analysis failed. You can still enter details manually."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleSave() {
    if (!name.trim() || !color.trim()) {
      setError("Enter at least a garment name and color.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await mobileApiFetch("/api/wardrobe", {
        method: "POST",
        body: {
          name: name.trim(),
          category,
          color: color.trim(),
          style: style.trim() || "minimal",
          fit: fit.trim() || "regular",
          pattern: pattern.trim() || "solid",
          occasions: ["casual"],
          status: "available",
          imagePath: imagePath || "/images/wardrobe/default-garment.svg",
        },
      });
      router.back();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save wardrobe item."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScreenContainer>
      <SectionHeader
        eyebrow="ADD TO CLOSET"
        title="Upload & Review Garment"
        subtitle="Snap a photo or pick from your gallery. Stylo detects attributes automatically and lets you edit every field before saving."
      />

      {error ? <ErrorBanner message={error} /> : null}

      <EditorialCard tinted>
        {pickedUri ? (
          <Image source={{ uri: pickedUri }} style={styles.preview} />
        ) : null}

        <View style={styles.pickerRow}>
          <PrimaryButton
            label={analyzing ? "Analyzing…" : "Take Photo"}
            onPress={() => void pickAndAnalyze("camera")}
            loading={analyzing}
            style={{ flex: 1 }}
          />
          <OutlineButton
            label="Photo Library"
            disabled={analyzing}
            onPress={() => void pickAndAnalyze("library")}
            style={{ flex: 1 }}
          />
        </View>

        {confidenceNote ? (
          <View style={styles.noteBox}>
            <Badge label="AI Analysis Review" tone="sage" />
            <Text style={styles.noteText}>{confidenceNote}</Text>
          </View>
        ) : null}
      </EditorialCard>

      <EditorialCard>
        <FieldInput
          label="Garment name"
          value={name}
          onChangeText={setName}
          placeholder="e.g. Ivory Linen Shirt"
        />

        <View style={{ gap: 6 }}>
          <Text style={styles.label}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chipRow}>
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

        <FieldInput
          label="Color"
          value={color}
          onChangeText={setColor}
          placeholder="e.g. ivory, olive, espresso"
        />

        <FieldInput
          label="Style"
          value={style}
          onChangeText={setStyle}
          placeholder="e.g. minimal, smart casual, ethnic"
        />

        <FieldInput
          label="Fit"
          value={fit}
          onChangeText={setFit}
          placeholder="e.g. relaxed, oversized, tailored"
        />

        <FieldInput
          label="Pattern"
          value={pattern}
          onChangeText={setPattern}
          placeholder="e.g. solid, striped, floral"
        />

        <PrimaryButton
          label="Save to Digital Wardrobe"
          onPress={() => void handleSave()}
          loading={saving}
        />
      </EditorialCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  preview: {
    width: "100%",
    height: 240,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.white,
  },
  pickerRow: { flexDirection: "row", gap: 10 },
  noteBox: { gap: 6 },
  noteText: { fontSize: 12, color: STYLO_COLORS.textMuted, lineHeight: 17 },
  label: { fontSize: 12, fontWeight: "600", color: STYLO_COLORS.primary },
  chipRow: { flexDirection: "row", gap: 8 },
});
