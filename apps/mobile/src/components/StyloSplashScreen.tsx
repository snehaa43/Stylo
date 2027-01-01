import React, { useEffect, useRef } from "react";
import { Animated, Image, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { STYLO_COLORS } from "@stylo/shared";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const STYLO_LOGO = require("../../assets/stylo-logo.png");

export function StyloSplashScreen() {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 480,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        tension: 42,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, scale]);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <Animated.View
        style={[
          styles.logoWrap,
          {
            opacity,
            transform: [{ scale }],
          },
        ]}
      >
        {/* Outer frosted brown glass ring */}
        <View style={styles.glassOuter}>
          {/* Inner specular sheen overlay */}
          <View style={styles.glassSheen} pointerEvents="none" />
          <View style={styles.glassInnerRim}>
            <Image
              source={STYLO_LOGO}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel="Stylo"
            />
          </View>
        </View>

        <View style={styles.wordmarkPill}>
          <Text style={styles.wordmark}>STYLO</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f3ece3",
    overflow: "hidden",
  },
  logoWrap: {
    alignItems: "center",
    gap: 22,
  },
  glassOuter: {
    width: 194,
    height: 194,
    borderRadius: 97,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(122, 78, 49, 0.20)",
    borderWidth: 1.5,
    borderTopColor: "rgba(255, 252, 248, 0.85)",
    borderLeftColor: "rgba(255, 250, 245, 0.65)",
    borderRightColor: "rgba(74, 37, 17, 0.22)",
    borderBottomColor: "rgba(74, 37, 17, 0.30)",
    shadowColor: "#3b2112",
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    overflow: "hidden",
  },
  glassSheen: {
    position: "absolute",
    top: -36,
    left: -24,
    width: 190,
    height: 112,
    borderRadius: 95,
    backgroundColor: "rgba(255, 252, 247, 0.30)",
    transform: [{ rotate: "-14deg" }],
  },
  glassInnerRim: {
    width: 156,
    height: 156,
    borderRadius: 78,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 250, 245, 0.26)",
    borderWidth: 1,
    borderColor: "rgba(255, 252, 248, 0.55)",
  },
  logo: {
    width: 136,
    height: 136,
    borderRadius: 68,
  },
  wordmarkPill: {
    paddingHorizontal: 22,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(110, 68, 42, 0.14)",
    borderWidth: 1,
    borderTopColor: "rgba(255, 252, 248, 0.78)",
    borderLeftColor: "rgba(255, 250, 245, 0.6)",
    borderRightColor: "rgba(74, 37, 17, 0.18)",
    borderBottomColor: "rgba(74, 37, 17, 0.24)",
  },
  wordmark: {
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: 6,
    color: STYLO_COLORS.primary,
  },
});
