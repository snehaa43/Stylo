import React from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { STYLO_COLORS } from "@stylo/shared";
import { ScreenContainer, SectionHeader } from "@/components/ui";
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
    subtitle: "Account status, backend URL, and sign out",
    href: "/settings",
    icon: "settings-outline",
  },
];

export default function MoreTab() {
  const router = useRouter();
  const { profile, user, signOut } = useAuth();

  function renderSection(title: string, items: MenuItem[]) {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionEyebrow}>{title}</Text>
        <View style={styles.listCard}>
          {items.map((item, idx) => (
            <Pressable
              key={item.href}
              onPress={() => router.push(item.href as never)}
              style={[
                styles.row,
                idx > 0 && styles.rowDivider,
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

  return (
    <ScreenContainer>
      <SectionHeader
        eyebrow="WORKSPACE"
        title={profile?.name?.trim() || "Stylo Tools"}
        subtitle={user?.email ?? ""}
      />

      {renderSection("STYLING TOOLS", STYLING_TOOLS)}
      {renderSection("PLANNING & INSIGHTS", PLANNING_ITEMS)}
      {renderSection("ACCOUNT", ACCOUNT_ITEMS)}

      <Pressable onPress={() => void signOut()} style={styles.signOutBtn}>
        <Ionicons name="log-out-outline" size={18} color={STYLO_COLORS.dangerText} />
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  sectionEyebrow: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1.5,
    color: STYLO_COLORS.mutedBrown,
  },
  listCard: {
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.white,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: STYLO_COLORS.border,
  },
  iconBox: {
    width: 34,
    height: 34,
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
    borderWidth: 1,
    borderColor: STYLO_COLORS.dangerBorder,
    backgroundColor: STYLO_COLORS.dangerBg,
    paddingVertical: 13,
  },
  signOutText: {
    fontSize: 14,
    fontWeight: "600",
    color: STYLO_COLORS.dangerText,
  },
});
