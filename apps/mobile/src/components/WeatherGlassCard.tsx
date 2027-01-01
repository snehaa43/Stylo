import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { WeatherSnapshot } from "@stylo/shared";

function formatTodayDate(): string {
  try {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "Today";
  }
}

function WeatherArtwork({ condition }: { condition: string | null | undefined }) {
  const lower = (condition ?? "").toLowerCase();
  const isClear = /(clear|sunny)/.test(lower) && !/(partly|cloud)/.test(lower);
  const isRain = /(rain|drizzle|shower|storm|thunder)/.test(lower);

  return (
    <View style={styles.artContainer} accessibilityElementsHidden>
      {/* Sun outer soft glow / scalloped silhouette */}
      <View style={styles.sunRayDiamond} />
      <View style={styles.sunRaySquare} />
      <View style={styles.sunCore} />
      <View style={styles.sunHighlight} />

      {/* Overlapping frosted cloud puff (hidden only for pure clear sun) */}
      {!isClear ? (
        <View style={styles.cloudGroup}>
          <View style={styles.cloudPuffLeft} />
          <View style={styles.cloudPuffTop} />
          <View style={styles.cloudBase} />
          <View style={styles.cloudSheen} />
        </View>
      ) : null}

      {/* Rain drops if rainy */}
      {isRain ? (
        <View style={styles.rainRow}>
          <View style={styles.rainDrop} />
          <View style={[styles.rainDrop, { marginTop: 4 }]} />
          <View style={styles.rainDrop} />
        </View>
      ) : null}
    </View>
  );
}

export function WeatherGlassCard({
  weather,
  fallbackCity,
  manualCity,
  onChangeManualCity,
  onSubmitManualCity,
  onRefreshLocation,
  needsManualCity,
}: {
  weather: WeatherSnapshot | null;
  fallbackCity?: string | null;
  manualCity: string;
  onChangeManualCity: (text: string) => void;
  onSubmitManualCity: () => void;
  onRefreshLocation: () => void;
  needsManualCity: boolean;
}) {
  const [showCityInput, setShowCityInput] = useState(false);

  const cityLabel =
    weather?.available && weather.locationLabel
      ? weather.locationLabel
      : fallbackCity?.trim() || "Your Location";
  const dateLabel = formatTodayDate();
  const hasTemp = weather?.available && weather.temperatureC !== null;
  const conditionText =
    weather?.condition?.trim() ||
    (hasTemp ? "Partly Cloudy" : "Tap location or search city");

  const shouldShowInput = showCityInput || (!hasTemp && needsManualCity);

  return (
    <View style={styles.card}>
      {/* Top row: Location + Date on left, frosted glass icon buttons on right */}
      <View style={styles.headerRow}>
        <View style={styles.locationCol}>
          <Text numberOfLines={1} style={styles.cityText}>
            {cityLabel}
          </Text>
          <Text numberOfLines={1} style={styles.dateText}>
            {dateLabel}
          </Text>
        </View>

        <View style={styles.iconActions}>
          <Pressable
            onPress={onRefreshLocation}
            accessibilityRole="button"
            accessibilityLabel="Detect location weather"
            style={({ pressed }) => [
              styles.iconGlassBtn,
              pressed && styles.iconGlassBtnPressed,
            ]}
          >
            <Ionicons name="locate-outline" size={18} color="#fff8f0" />
            {hasTemp ? <View style={styles.liveDot} /> : null}
          </Pressable>

          <Pressable
            onPress={() => setShowCityInput((prev) => !prev)}
            accessibilityRole="button"
            accessibilityLabel="Change city"
            style={({ pressed }) => [
              styles.iconGlassBtn,
              pressed && styles.iconGlassBtnPressed,
            ]}
          >
            <Ionicons
              name={showCityInput ? "close-outline" : "menu-outline"}
              size={20}
              color="#fff8f0"
            />
          </Pressable>
        </View>
      </View>

      {/* Main content row: Sun/Cloud graphic on left, Big Temperature + Condition on right */}
      <View style={styles.mainRow}>
        <WeatherArtwork condition={weather?.condition} />

        <View style={styles.tempCol}>
          <Text style={styles.tempValue}>
            {hasTemp ? `${Math.round(weather!.temperatureC!)}°` : "--°"}
          </Text>
          <Text numberOfLines={2} style={styles.conditionLabel}>
            {conditionText}
          </Text>
        </View>
      </View>

      {/* Optional frosted manual city search row */}
      {shouldShowInput ? (
        <View style={styles.citySearchRow}>
          <TextInput
            value={manualCity}
            onChangeText={onChangeManualCity}
            placeholder="Enter city (e.g. Mumbai)"
            placeholderTextColor="rgba(255, 244, 232, 0.62)"
            returnKeyType="search"
            onSubmitEditing={() => {
              onSubmitManualCity();
              setShowCityInput(false);
            }}
            style={styles.cityInput}
          />
          <Pressable
            onPress={() => {
              onSubmitManualCity();
              setShowCityInput(false);
            }}
            style={({ pressed }) => [
              styles.checkBtn,
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text style={styles.checkBtnText}>Check</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 20,
    gap: 18,
    backgroundColor: "rgba(92, 55, 34, 0.88)",
    borderWidth: 1.2,
    borderTopColor: "rgba(255, 246, 236, 0.55)",
    borderLeftColor: "rgba(255, 244, 232, 0.36)",
    borderRightColor: "rgba(48, 25, 13, 0.38)",
    borderBottomColor: "rgba(42, 21, 10, 0.45)",
    shadowColor: "#2d160b",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.24,
    shadowRadius: 20,
    elevation: 7,
    overflow: "hidden",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  locationCol: {
    flex: 1,
    gap: 3,
  },
  cityText: {
    fontSize: 23,
    fontWeight: "500",
    color: "#fffaf4",
    letterSpacing: -0.3,
  },
  dateText: {
    fontSize: 13,
    fontWeight: "400",
    color: "rgba(255, 244, 232, 0.78)",
  },
  iconActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconGlassBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 248, 240, 0.14)",
    borderWidth: 1,
    borderTopColor: "rgba(255, 250, 244, 0.34)",
    borderLeftColor: "rgba(255, 250, 244, 0.24)",
    borderRightColor: "rgba(42, 21, 10, 0.22)",
    borderBottomColor: "rgba(42, 21, 10, 0.28)",
  },
  iconGlassBtnPressed: {
    backgroundColor: "rgba(255, 248, 240, 0.24)",
  },
  liveDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#e6d85c",
  },
  mainRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 6,
    paddingTop: 2,
    paddingBottom: 4,
    gap: 16,
  },
  artContainer: {
    width: 108,
    height: 92,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  sunRaySquare: {
    position: "absolute",
    top: 10,
    left: 14,
    width: 58,
    height: 58,
    borderRadius: 14,
    backgroundColor: "rgba(255, 232, 186, 0.88)",
    transform: [{ rotate: "14deg" }],
  },
  sunRayDiamond: {
    position: "absolute",
    top: 10,
    left: 14,
    width: 58,
    height: 58,
    borderRadius: 14,
    backgroundColor: "rgba(255, 236, 198, 0.82)",
    transform: [{ rotate: "59deg" }],
  },
  sunCore: {
    position: "absolute",
    top: 18,
    left: 22,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#f5b841",
    borderWidth: 1,
    borderColor: "rgba(255, 246, 214, 0.65)",
  },
  sunHighlight: {
    position: "absolute",
    top: 23,
    left: 28,
    width: 16,
    height: 12,
    borderRadius: 8,
    backgroundColor: "rgba(255, 244, 206, 0.55)",
  },
  cloudGroup: {
    position: "absolute",
    bottom: 4,
    right: 2,
    width: 72,
    height: 44,
  },
  cloudPuffLeft: {
    position: "absolute",
    bottom: 4,
    left: 4,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#f5efe9",
  },
  cloudPuffTop: {
    position: "absolute",
    top: 0,
    left: 20,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#fffbf5",
  },
  cloudBase: {
    position: "absolute",
    bottom: 0,
    left: 2,
    right: 2,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#f2ebe4",
    borderWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.9)",
    borderLeftColor: "rgba(255, 255, 255, 0.7)",
    borderRightColor: "rgba(180, 152, 130, 0.35)",
    borderBottomColor: "rgba(140, 112, 92, 0.35)",
  },
  cloudSheen: {
    position: "absolute",
    top: 5,
    left: 27,
    width: 20,
    height: 12,
    borderRadius: 6,
    backgroundColor: "rgba(255, 244, 210, 0.65)",
  },
  rainRow: {
    position: "absolute",
    bottom: -4,
    right: 16,
    flexDirection: "row",
    gap: 8,
  },
  rainDrop: {
    width: 4,
    height: 9,
    borderRadius: 2,
    backgroundColor: "rgba(220, 236, 255, 0.85)",
    transform: [{ rotate: "16deg" }],
  },
  tempCol: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  tempValue: {
    fontSize: 56,
    fontWeight: "800",
    color: "#ffffff",
    lineHeight: 62,
    letterSpacing: -2,
  },
  conditionLabel: {
    fontSize: 15,
    fontWeight: "500",
    color: "rgba(255, 246, 236, 0.92)",
    textAlign: "center",
    marginTop: 2,
  },
  citySearchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: 4,
  },
  cityInput: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 246, 236, 0.28)",
    backgroundColor: "rgba(42, 22, 11, 0.34)",
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: "#fffaf4",
  },
  checkBtn: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "rgba(255, 248, 240, 0.92)",
  },
  checkBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#4a2511",
  },
});
