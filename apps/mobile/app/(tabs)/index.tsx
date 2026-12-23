import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  STYLO_COLORS,
  type Outfit,
  type WardrobeItem,
  type WeatherSnapshot,
} from "@stylo/shared";
import {
  Badge,
  EditorialCard,
  ErrorBanner,
  OutlineButton,
  PrimaryButton,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { mobileApiFetch, resolveAssetUrl } from "@/lib/apiClient";

export default function DashboardTab() {
  const router = useRouter();
  const { profile, user } = useAuth();
  const displayName =
    profile?.name?.trim() ||
    user?.email?.split("@")[0] ||
    "there";

  const [refreshing, setRefreshing] = useState(false);
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [savedOutfits, setSavedOutfits] = useState<Outfit[]>([]);
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [manualCity, setManualCity] = useState("");
  const [needsManualCity, setNeedsManualCity] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadWeatherByCoords = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setNeedsManualCity(true);
        if (profile?.city) {
          const snap = await mobileApiFetch<WeatherSnapshot>(
            `/api/weather?location=${encodeURIComponent(profile.city)}`
          );
          setWeather(snap);
        }
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const snap = await mobileApiFetch<WeatherSnapshot>(
        `/api/weather?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`
      );
      setWeather(snap);
      setNeedsManualCity(false);
    } catch {
      setNeedsManualCity(true);
    }
  }, [profile?.city]);

  const loadDashboard = useCallback(async () => {
    setError(null);
    try {
      const [wardrobeRes, outfitsRes] = await Promise.all([
        mobileApiFetch<{ items: WardrobeItem[] }>("/api/wardrobe?page=1&pageSize=6"),
        mobileApiFetch<{ items: Outfit[] }>("/api/outfits?page=1&pageSize=4&saved=true"),
      ]);
      setWardrobe(wardrobeRes.items ?? []);
      setSavedOutfits(outfitsRes.items ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not reach Stylo backend."
      );
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
    void loadWeatherByCoords();
  }, [loadDashboard, loadWeatherByCoords]);

  async function handleRefresh() {
    setRefreshing(true);
    await Promise.all([loadDashboard(), loadWeatherByCoords()]);
    setRefreshing(false);
  }

  async function handleManualCityWeather() {
    if (!manualCity.trim()) return;
    try {
      const snap = await mobileApiFetch<WeatherSnapshot>(
        `/api/weather?location=${encodeURIComponent(manualCity.trim())}`
      );
      setWeather(snap);
      setNeedsManualCity(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not fetch weather.");
    }
  }

  const featuredOutfit = savedOutfits[0] ?? null;

  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => void handleRefresh()} />
        }
      >
        {/* Personalized Greeting */}
        <View style={styles.heroBlock}>
          <Text style={styles.eyebrow}>PERSONAL WARDROBE</Text>
          <Text style={styles.greeting}>Good to see you, {displayName}</Text>
          <Text style={styles.subGreeting}>
            Synced live with your Stylo wardrobe, Style DNA, and AI Stylist.
          </Text>
        </View>

        {error ? (
          <ErrorBanner message={error} onRetry={() => void loadDashboard()} />
        ) : null}

        {/* Weather Summary */}
        <EditorialCard tinted>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionEyebrow}>WEATHER CONTEXT</Text>
            {weather?.available && weather.locationLabel ? (
              <Badge label={weather.locationLabel} tone="neutral" />
            ) : null}
          </View>

          {weather?.available && weather.temperatureC !== null ? (
            <View style={styles.weatherRow}>
              <Text style={styles.tempText}>
                {Math.round(weather.temperatureC)}°C
              </Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.weatherCondition}>
                  {weather.condition ?? "Current conditions"}
                </Text>
                <Text style={styles.metaText}>
                  {weather.source ? `Source: ${weather.source}` : "Live forecast"}
                </Text>
              </View>
            </View>
          ) : (
            <View style={{ gap: 8 }}>
              <Text style={styles.metaText}>
                {needsManualCity
                  ? "Location permission was not granted. Enter your city for live weather context."
                  : weather?.reasonUnavailable ??
                    "Weather forecast unavailable right now."}
              </Text>
              <View style={styles.cityRow}>
                <TextInput
                  value={manualCity}
                  onChangeText={setManualCity}
                  placeholder="Enter city (e.g. Mumbai)"
                  placeholderTextColor={STYLO_COLORS.textMuted}
                  style={styles.cityInput}
                />
                <PrimaryButton
                  label="Check"
                  onPress={() => void handleManualCityWeather()}
                />
              </View>
            </View>
          )}
        </EditorialCard>

        {/* Outfit Suggestion Banner */}
        <EditorialCard>
          <View style={styles.outfitHeadingRow}>
            <Text style={styles.outfitOrange}>Outfit</Text>
            <Text style={styles.suggestionBlack}>SUGGESTION</Text>
          </View>

          {featuredOutfit ? (
            <View style={{ gap: 10 }}>
              <Text style={styles.cardTitle}>{featuredOutfit.name}</Text>
              <Text style={styles.bodyText}>{featuredOutfit.explanation}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.itemStrip}>
                  {featuredOutfit.items.map((oi) => {
                    const uri = resolveAssetUrl(oi.item.imageUrl);
                    return (
                      <View key={oi.id} style={styles.miniItem}>
                        {uri ? (
                          <Image source={{ uri }} style={styles.miniImage} />
                        ) : (
                          <View style={styles.miniPlaceholder} />
                        )}
                        <Text numberOfLines={1} style={styles.miniCaption}>
                          {oi.item.name}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </ScrollView>
              <OutlineButton
                label="Generate Fresh Outfit"
                onPress={() => router.push("/(tabs)/stylist")}
              />
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              <Text style={styles.bodyText}>
                Ready to build a look strictly from clothes you already own?
                Open AI Stylist to generate tailored combinations.
              </Text>
              <PrimaryButton
                label="Open AI Stylist"
                onPress={() => router.push("/(tabs)/stylist")}
              />
            </View>
          )}
        </EditorialCard>

        {/* Quick Actions Grid */}
        <View style={styles.quickGrid}>
          <Pressable
            onPress={() => router.push("/(tabs)/stylist")}
            style={styles.quickCard}
          >
            <Text style={styles.quickEyebrow}>STYLING</Text>
            <Text style={styles.quickTitle}>AI Stylist</Text>
            <Text style={styles.quickDesc}>Build outfits from your closet</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push("/outfit-rescue")}
            style={styles.quickCard}
          >
            <Text style={styles.quickEyebrow}>QUICK FIX</Text>
            <Text style={styles.quickTitle}>Outfit Rescue</Text>
            <Text style={styles.quickDesc}>Last-minute dressing help</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push("/chat")}
            style={styles.quickCard}
          >
            <Text style={styles.quickEyebrow}>ASSISTANT</Text>
            <Text style={styles.quickTitle}>Stylo Chat</Text>
            <Text style={styles.quickDesc}>Ask any fashion question</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push("/style-dna")}
            style={styles.quickCard}
          >
            <Text style={styles.quickEyebrow}>IDENTITY</Text>
            <Text style={styles.quickTitle}>My Style DNA</Text>
            <Text style={styles.quickDesc}>View your fashion profile</Text>
          </Pressable>
        </View>

        {/* Recently Added Wardrobe Items */}
        <View style={styles.sectionBlock}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Recently Added</Text>
            <Pressable onPress={() => router.push("/(tabs)/wardrobe")}>
              <Text style={styles.seeAll}>View all</Text>
            </Pressable>
          </View>

          {wardrobe.length === 0 ? (
            <EditorialCard tinted>
              <Text style={styles.bodyText}>
                No garments in your wardrobe yet. Snap a photo to add your first
                piece.
              </Text>
              <PrimaryButton
                label="Add Wardrobe Item"
                onPress={() => router.push("/wardrobe/add")}
              />
            </EditorialCard>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.itemStrip}>
                {wardrobe.map((item) => {
                  const uri = resolveAssetUrl(item.imageUrl);
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => router.push(`/wardrobe/${item.id}`)}
                      style={styles.wardrobeTile}
                    >
                      {uri ? (
                        <Image source={{ uri }} style={styles.tileImage} />
                      ) : (
                        <View style={styles.tilePlaceholder} />
                      )}
                      <Text numberOfLines={1} style={styles.tileTitle}>
                        {item.name}
                      </Text>
                      <Text style={styles.tileMeta}>{item.color}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: STYLO_COLORS.background },
  scrollContent: { padding: 16, paddingBottom: 32, gap: 16 },
  heroBlock: { gap: 4 },
  eyebrow: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1.6,
    color: STYLO_COLORS.mutedBrown,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
    letterSpacing: -0.4,
  },
  subGreeting: { fontSize: 13, color: STYLO_COLORS.textMuted, lineHeight: 19 },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  sectionEyebrow: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1.5,
    color: STYLO_COLORS.mutedBrown,
  },
  weatherRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  tempText: {
    fontSize: 34,
    fontWeight: "700",
    color: STYLO_COLORS.primary,
  },
  weatherCondition: {
    fontSize: 15,
    fontWeight: "600",
    color: STYLO_COLORS.text,
  },
  metaText: { fontSize: 12, color: STYLO_COLORS.textMuted, lineHeight: 17 },
  cityRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  cityInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: STYLO_COLORS.borderStrong,
    backgroundColor: STYLO_COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: STYLO_COLORS.text,
  },
  outfitHeadingRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
  },
  outfitOrange: {
    fontSize: 30,
    fontWeight: "700",
    fontStyle: "italic",
    color: STYLO_COLORS.accent,
  },
  suggestionBlack: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 1,
    color: "#0a0a0a",
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  bodyText: { fontSize: 13, lineHeight: 19, color: STYLO_COLORS.textMuted },
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  quickCard: {
    width: "48%",
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
    padding: 14,
    gap: 4,
  },
  quickEyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.4,
    color: STYLO_COLORS.mutedBrown,
  },
  quickTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  quickDesc: { fontSize: 12, color: STYLO_COLORS.textMuted },
  sectionBlock: { gap: 10 },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: "600",
    color: STYLO_COLORS.primaryHover,
    textDecorationLine: "underline",
  },
  itemStrip: { flexDirection: "row", gap: 12 },
  miniItem: { width: 92, gap: 4 },
  miniImage: {
    width: 92,
    height: 112,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
  },
  miniPlaceholder: {
    width: 92,
    height: 112,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
  },
  miniCaption: { fontSize: 11, color: STYLO_COLORS.primary, fontWeight: "500" },
  wardrobeTile: {
    width: 132,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.white,
    padding: 8,
    gap: 6,
  },
  tileImage: {
    width: "100%",
    height: 140,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
  },
  tilePlaceholder: {
    width: "100%",
    height: 140,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
  },
  tileTitle: { fontSize: 13, fontWeight: "600", color: STYLO_COLORS.primary },
  tileMeta: { fontSize: 11, color: STYLO_COLORS.textMuted, textTransform: "capitalize" },
});
