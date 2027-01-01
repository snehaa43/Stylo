import React, { useEffect, useRef } from "react";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import {
  Animated,
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const OPENING_WARDROBE_BG = require("../../assets/opening-wardrobe-blur.jpg");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const STYLO_WORDMARK = require("../../assets/stylo-wordmark-light.png");

export default function OpeningScreen() {
  const router = useRouter();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, translateY]);

  return (
    <ImageBackground
      source={OPENING_WARDROBE_BG}
      resizeMode="cover"
      style={styles.bg}
    >
      <StatusBar style="light" />
      <View style={styles.scrim} pointerEvents="none" />

      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        {/* Top spacer keeps the Stylo wordmark centered vertically */}
        <View style={styles.topSpacer} />

        {/* Center: Website Art Nouveau STYLO wordmark */}
        <Animated.View
          style={[
            styles.centerBrand,
            {
              opacity,
              transform: [{ translateY }],
            },
          ]}
        >
          <Image
            source={STYLO_WORDMARK}
            style={styles.wordmark}
            resizeMode="contain"
            accessibilityLabel="Stylo"
          />
        </Animated.View>

        {/* Bottom: Get Started CTA */}
        <Animated.View style={[styles.bottomCta, { opacity }]}>
          <Pressable
            onPress={() => router.push("/(auth)/login")}
            accessibilityRole="button"
            accessibilityLabel="Get Started"
            style={({ pressed }) => [
              styles.getStartedBtn,
              pressed && styles.getStartedBtnPressed,
            ]}
          >
            <Text style={styles.getStartedText}>Get Started</Text>
            <Ionicons name="arrow-forward" size={18} color="#26150c" />
          </Pressable>
        </Animated.View>
      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: "#1a110c",
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(18, 11, 7, 0.34)",
  },
  safeArea: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 28,
  },
  topSpacer: {
    height: 68,
  },
  centerBrand: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  wordmark: {
    width: 248,
    height: 68,
  },
  bottomCta: {
    paddingBottom: 24,
  },
  getStartedBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#EBE1CC",
    borderRadius: 999,
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderWidth: 1,
    borderColor: "rgba(255, 250, 240, 0.65)",
    shadowColor: "#0e0805",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 6,
  },
  getStartedBtnPressed: {
    backgroundColor: "#f5eee0",
    transform: [{ scale: 0.985 }],
  },
  getStartedText: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.5,
    color: "#26150c",
  },
});
