import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  STYLO_COLORS,
  type Outfit,
  type StyleProfile,
  type WardrobeItem,
  type WeatherSnapshot,
} from "@stylo/shared";
import {
  MetricRingCard,
  computeMobileDashboardMetrics,
} from "@/components/MetricRingCard";
import { WeatherGlassCard } from "@/components/WeatherGlassCard";
import {
  EditorialCard,
  ErrorBanner,
  PrimaryButton,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { mobileApiFetch, resolveAssetUrl } from "@/lib/apiClient";

const QUICK_ACTIONS: {
  eyebrow: string;
  title: string;
  desc: string;
  href: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    eyebrow: "STYLING",
    title: "AI Stylist",
    desc: "Build outfits from your closet",
    href: "/(tabs)/stylist",
    icon: "sparkles-outline",
  },
  {
    eyebrow: "QUICK FIX",
    title: "Outfit Rescue",
    desc: "Last-minute dressing help",
    href: "/outfit-rescue",
    icon: "medkit-outline",
  },
  {
    eyebrow: "ASSISTANT",
    title: "Stylo Chat",
    desc: "Ask any fashion question",
    href: "/chat",
    icon: "chatbubble-ellipses-outline",
  },
  {
    eyebrow: "IDENTITY",
    title: "My Style DNA",
    desc: "View your fashion profile",
    href: "/style-dna",
    icon: "body-outline",
  },
];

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
  const [styleProfile, setStyleProfile] = useState<StyleProfile | null>(null);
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
      const [wardrobeRes, outfitsRes, styleDnaRes] = await Promise.all([
        mobileApiFetch<{ items: WardrobeItem[] }>("/api/wardrobe?page=1&pageSize=50"),
        mobileApiFetch<{ items: Outfit[] }>("/api/outfits?page=1&pageSize=20&saved=true"),
        mobileApiFetch<{ profile: StyleProfile }>("/api/style-dna").catch(() => null),
      ]);
      setWardrobe(wardrobeRes.items ?? []);
      setSavedOutfits(outfitsRes.items ?? []);
      setStyleProfile(styleDnaRes?.profile ?? null);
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

  const metrics = computeMobileDashboardMetrics({
    allItems: wardrobe,
    savedOutfits,
    styleProfile,
  });
  const recentWardrobe = wardrobe.slice(0, 6);

  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right"]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        showsVerticalScrollIndicator
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => void handleRefresh()} />
        }
      >
        {/* Personalized Greeting */}
        <View style={styles.greetingBlock}>
          <Text style={styles.greeting}>Welcome, {displayName}</Text>
          <Text style={styles.subGreeting}>
            Synced live with your Stylo wardrobe, Style DNA, and AI Stylist.
          </Text>
        </View>

        {error ? (
          <ErrorBanner message={error} onRetry={() => void loadDashboard()} />
        ) : null}

        {/* Weather Glass Card matching reference UI */}
        <WeatherGlassCard
          weather={weather}
          fallbackCity={profile?.city}
          manualCity={manualCity}
          onChangeManualCity={setManualCity}
          onSubmitManualCity={() => void handleManualCityWeather()}
          onRefreshLocation={() => void loadWeatherByCoords()}
          needsManualCity={needsManualCity}
        />

        {/* Wardrobe Snapshot: 4 brown-glass radial progress graphs */}
        <View style={styles.sectionBlock}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sectionTitle}>Wardrobe snapshot</Text>
              <Text style={styles.metaText}>
                Measured from your wardrobe, Style DNA, and saved looks.
              </Text>
            </View>
            <Pressable onPress={() => router.push("/insights")}>
              <Text style={styles.seeAll}>See more →</Text>
            </Pressable>
          </View>

          <View style={styles.metricGrid}>
            <View style={styles.metricRow}>
              {metrics.slice(0, 2).map((metric) => (
                <MetricRingCard
                  key={metric.id}
                  metric={metric}
                  onPress={() => router.push(metric.href as never)}
                />
              ))}
            </View>
            <View style={styles.metricRow}>
              {metrics.slice(2, 4).map((metric) => (
                <MetricRingCard
                  key={metric.id}
                  metric={metric}
                  onPress={() => router.push(metric.href as never)}
                />
              ))}
            </View>
          </View>
        </View>

        {/* Explore: Quick Actions Grid */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionTitle}>Explore</Text>
          <View style={styles.quickGrid}>
            {QUICK_ACTIONS.map((action) => (
              <Pressable
                key={action.href}
                onPress={() => router.push(action.href as never)}
                style={({ pressed }) => [
                  styles.quickCard,
                  pressed && styles.cardPressed,
                ]}
              >
                <View style={styles.quickTopRow}>
                  <Text style={styles.quickEyebrow}>{action.eyebrow}</Text>
                  <View style={styles.quickIconBadge}>
                    <Ionicons
                      name={action.icon}
                      size={15}
                      color={STYLO_COLORS.primary}
                    />
                  </View>
                </View>
                <Text style={styles.quickTitle}>{action.title}</Text>
                <Text style={styles.quickDesc}>{action.desc}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Recently Added Wardrobe Items */}
        <View style={styles.sectionBlock}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Recently Added</Text>
            <Pressable onPress={() => router.push("/(tabs)/wardrobe")}>
              <Text style={styles.seeAll}>View all</Text>
            </Pressable>
          </View>

          {recentWardrobe.length === 0 ? (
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
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              nestedScrollEnabled
            >
              <View style={styles.itemStrip}>
                {recentWardrobe.map((item) => {
                  const uri = resolveAssetUrl(item.imageUrl);
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => router.push(`/wardrobe/${item.id}`)}
                      style={({ pressed }) => [
                        styles.wardrobeTile,
                        pressed && styles.cardPressed,
                      ]}
                    >
                      {uri ? (
                        <Image source={{ uri }} style={styles.tileImage} />
                      ) : (
                        <View style={styles.tilePlaceholder}>
                          <Ionicons
                            name="shirt-outline"
                            size={24}
                            color="rgba(74, 37, 17, 0.35)"
                          />
                        </View>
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
  safeArea: {
    flex: 1,
    backgroundColor: "#f4ede4",
  },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 44, gap: 16 },
  greetingBlock: {
    gap: 4,
    paddingHorizontal: 2,
  },
  greeting: {
    fontSize: 26,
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
  metaText: { fontSize: 12, color: STYLO_COLORS.textMuted, lineHeight: 17 },
  metricGrid: {
    gap: 10,
  },
  metricRow: {
    flexDirection: "row",
    gap: 10,
  },
  bodyText: { fontSize: 13, lineHeight: 19, color: STYLO_COLORS.textMuted },
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },
  quickCard: {
    width: "48.5%",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: "rgba(255, 252, 248, 0.78)",
    padding: 14,
    gap: 5,
    shadowColor: "#3b2112",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
  },
  quickTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  quickIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 250, 245, 0.45)",
    borderWidth: 1,
    borderColor: "rgba(255, 252, 248, 0.72)",
  },
  cardPressed: {
    opacity: 0.82,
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
  itemStrip: { flexDirection: "row", gap: 12, paddingVertical: 2 },
  wardrobeTile: {
    width: 136,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: "rgba(255, 252, 248, 0.78)",
    padding: 8,
    gap: 6,
    shadowColor: "#3b2112",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  tileImage: {
    width: "100%",
    height: 136,
    borderRadius: 12,
    backgroundColor: "rgba(255, 250, 245, 0.45)",
  },
  tilePlaceholder: {
    width: "100%",
    height: 136,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 250, 245, 0.42)",
    borderWidth: 1,
    borderColor: "rgba(255, 252, 248, 0.6)",
  },
  tileTitle: { fontSize: 13, fontWeight: "600", color: STYLO_COLORS.primary },
  tileMeta: {
    fontSize: 11,
    color: STYLO_COLORS.textMuted,
    textTransform: "capitalize",
  },
});
