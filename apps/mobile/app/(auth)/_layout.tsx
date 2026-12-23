import React from "react";
import { Stack } from "expo-router";
import { STYLO_COLORS } from "@stylo/shared";

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: STYLO_COLORS.background },
      }}
    />
  );
}
