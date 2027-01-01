import React from "react";
import { Alert, Platform, StyleSheet, Text } from "react-native";
import { STYLO_COLORS } from "@stylo/shared";
import {
  EditorialCard,
  OutlineButton,
  ScreenContainer,
  SectionHeader,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { getMobileEnv } from "@/lib/env";

export default function SettingsScreen() {
  const { user, isDemoMode, signOut } = useAuth();
  const env = getMobileEnv();

  function handleLogout() {
    if (Platform.OS === "web") {
      void signOut();
      return;
    }
    Alert.alert("Logout", "Are you sure you want to log out of Stylo?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", style: "destructive", onPress: () => void signOut() },
    ]);
  }

  return (
    <ScreenContainer>
      <SectionHeader
        eyebrow="PREFERENCES"
        title="Settings"
        subtitle="Account and shared backend connection details."
      />

      <EditorialCard>
        <Text style={styles.heading}>Account</Text>
        <Text style={styles.meta}>
          Session: {isDemoMode ? "Demo Mode (Local sample data)" : "Supabase Account"}
        </Text>
        <Text style={styles.meta}>Email: {user?.email ?? "—"}</Text>
        <Text style={styles.meta}>User ID: {user?.id ?? "—"}</Text>
      </EditorialCard>

      <EditorialCard tinted>
        <Text style={styles.heading}>Connected Backend</Text>
        <Text style={styles.meta}>
          API Base URL: {env.apiBaseUrl || "Not configured"}
        </Text>
        <Text style={styles.meta}>
          Supabase: {env.isSupabaseConfigured ? "Connected" : "Not configured"}
        </Text>
      </EditorialCard>

      <OutlineButton label="Logout" onPress={handleLogout} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 16, fontWeight: "600", color: STYLO_COLORS.primary },
  meta: { fontSize: 13, color: STYLO_COLORS.textMuted },
});
