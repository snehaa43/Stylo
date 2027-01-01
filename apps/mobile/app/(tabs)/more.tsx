import React from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Alert, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { STYLO_COLORS } from "@stylo/shared";
import { ScreenContainer } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

interface MenuItem {
  label: string;
  subtitle: string;
  href: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const STYLING_TOOLS: MenuItem[] = [
  {
    label: "My Style DNA",
    subtitle: "Aesthetic identity, palette, and silhouette breakdown",
    href: "/style-dna",
    icon: "body-outline",
  },
  {
    label: "Stylo Chat Assistant",
    subtitle: "Conversational styling grounded in your wardrobe",
    href: "/chat",
    icon: "chatbubble-ellipses-outline",
  },
  {
    label: "Saved Outfits",
    subtitle: "Your bookmarked combinations",
    href: "/outfits",
    icon: "bookmark-outline",
  },
  {
    label: "Outfit Rescue",
    subtitle: "Fast styling fixes for last-minute dilemmas",
    href: "/outfit-rescue",
    icon: "medkit-outline",
  },
  {
    label: "Reality Check",
    subtitle: "Respectful photo check for occasion coordination",
    href: "/outfit-check",
    icon: "camera-outline",
  },
];

const PLANNING_ITEMS: MenuItem[] = [
  {
    label: "Smart Buy",
    subtitle: "Check duplicates and budget fit before buying",
    href: "/smart-buy",
    icon: "bag-outline",
  },
  {
    label: "Outfit Calendar",
    subtitle: "Plan outfits across your week",
    href: "/calendar",
    icon: "calendar-outline",
  },
  {
    label: "Wardrobe Insights",
    subtitle: "Category distribution, wear counts, and gaps",
    href: "/insights",
    icon: "bar-chart-outline",
  },
];

const ACCOUNT_ITEMS: MenuItem[] = [
  {
    label: "Profile",
    subtitle: "Name, age, city, gender, and preferences",
    href: "/profile",
    icon: "person-outline",
  },
  {
    label: "Settings",
    subtitle: "Account status, backend URL, and logout",
    href: "/settings",
    icon: "settings-outline",
  },
];

export default function MoreTab() {
  const router = useRouter();
  const { signOut } = useAuth();

  function renderSection(title: string, items: MenuItem[]) {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionEyebrow}>{title}</Text>
        <View style={styles.cardsList}>
          {items.map((item) => (
            <Pressable
              key={item.href}
              onPress={() => router.push(item.href as never)}
              style={({ pressed }) => [
                styles.optionCard,
                pressed && styles.optionCardPressed,
              ]}
            >
              <View style={styles.iconBox}>
                <Ionicons name={item.icon} size={18} color={STYLO_COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{item.label}</Text>
                <Text style={styles.rowSub}>{item.subtitle}</Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={STYLO_COLORS.mutedBrown}
              />
            </Pressable>
          ))}
        </View>
      </View>
    );
  }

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
      {renderSection("STYLING TOOLS", STYLING_TOOLS)}
      {renderSection("PLANNING & INSIGHTS", PLANNING_ITEMS)}
      {renderSection("ACCOUNT", ACCOUNT_ITEMS)}

      <Pressable
        onPress={handleLogout}
        style={({ pressed }) => [
          styles.signOutBtn,
          pressed && styles.optionCardPressed,
        ]}
      >
        <Ionicons name="log-out-outline" size={18} color={STYLO_COLORS.dangerText} />
        <Text style={styles.signOutText}>Logout</Text>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  sectionEyebrow: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1.5,
    color: STYLO_COLORS.mutedBrown,
    paddingHorizontal: 2,
  },
  cardsList: {
    gap: 10,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: "rgba(255, 252, 248, 0.84)",
    shadowColor: "#3b2112",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
  },
  optionCardPressed: {
    opacity: 0.82,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  rowSub: {
    fontSize: 12,
    color: STYLO_COLORS.textMuted,
    marginTop: 2,
  },
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: STYLO_COLORS.dangerBorder,
    backgroundColor: STYLO_COLORS.dangerBg,
    paddingVertical: 14,
  },
  signOutText: {
    fontSize: 14,
    fontWeight: "600",
    color: STYLO_COLORS.dangerText,
  },
});
