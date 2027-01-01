import React, { useEffect } from "react";
import { Image, ImageBackground, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { Stack, useRouter, useSegments } from "expo-router";
import { STYLO_COLORS } from "@stylo/shared";
import { AuthProvider, useAuth } from "@/context/AuthContext";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const OPENING_WARDROBE_BG = require("../assets/opening-wardrobe-blur.jpg");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const STYLO_WORDMARK = require("../assets/stylo-wordmark-light.png");

function RootNavigator() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const inAuthGroup = segments[0] === "(auth)";
    if (!user && !inAuthGroup) {
      router.replace("/(auth)");
    } else if (user && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [user, loading, segments, router]);

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: STYLO_COLORS.background },
          headerTintColor: STYLO_COLORS.primary,
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: "600", fontSize: 16 },
          contentStyle: { backgroundColor: STYLO_COLORS.background },
        }}
      >
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="wardrobe/add" options={{ title: "Add Garment" }} />
        <Stack.Screen name="wardrobe/[id]" options={{ title: "Garment Details" }} />
        <Stack.Screen name="style-dna" options={{ title: "My Style DNA" }} />
        <Stack.Screen name="chat" options={{ title: "Stylo Chat Assistant" }} />
        <Stack.Screen name="outfit-rescue" options={{ title: "Outfit Rescue" }} />
        <Stack.Screen name="outfit-check" options={{ title: "Reality Check" }} />
        <Stack.Screen name="smart-buy" options={{ title: "Smart Buy" }} />
        <Stack.Screen name="outfits" options={{ title: "Saved Outfits" }} />
        <Stack.Screen name="calendar" options={{ title: "Outfit Calendar" }} />
        <Stack.Screen name="insights" options={{ title: "Wardrobe Insights" }} />
        <Stack.Screen name="profile" options={{ title: "Profile" }} />
        <Stack.Screen name="settings" options={{ title: "Settings" }} />
      </Stack>

      {loading ? (
        <ImageBackground
          source={OPENING_WARDROBE_BG}
          resizeMode="cover"
          style={styles.loadingOverlay}
        >
          <StatusBar style="light" />
          <View style={styles.loadingScrim} />
          <Image
            source={STYLO_WORDMARK}
            style={styles.loadingWordmark}
            resizeMode="contain"
          />
        </ImageBackground>
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: STYLO_COLORS.background,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1a110c",
  },
  loadingScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(18, 11, 7, 0.34)",
  },
  loadingWordmark: {
    width: 248,
    height: 68,
  },
});
