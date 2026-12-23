import React, { useState } from "react";
import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { STYLO_COLORS } from "@stylo/shared";
import {
  EditorialCard,
  ErrorBanner,
  FieldInput,
  PrimaryButton,
  ScreenContainer,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function LoginScreen() {
  const { signIn, isConfigured } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!email.trim() || !password) {
      setError("Enter both your email and password.");
      return;
    }
    setSubmitting(true);
    setError(null);
    const res = await signIn(email, password);
    if (res.error) setError(res.error);
    setSubmitting(false);
  }

  return (
    <ScreenContainer contentStyle={styles.container}>
      <View style={styles.brandBlock}>
        <Text style={styles.brandWordmark}>Stylo</Text>
        <Text style={styles.brandSubtitle}>
          Your personal fashion companion — digital wardrobe, Style DNA, and AI
          outfit styling.
        </Text>
      </View>

      {!isConfigured ? (
        <ErrorBanner message="Mobile Supabase env vars are missing. Copy apps/mobile/.env.example to apps/mobile/.env and add your Supabase URL, anon key, and backend URL." />
      ) : null}

      <EditorialCard>
        <Text style={styles.cardHeading}>Sign in to your wardrobe</Text>

        {error ? <ErrorBanner message={error} /> : null}

        <FieldInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@example.com"
        />

        <FieldInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Your password"
        />

        <PrimaryButton
          label="Sign in"
          onPress={() => void handleSubmit()}
          loading={submitting}
        />

        <View style={styles.footerLinks}>
          <Link href="/(auth)/forgot-password" style={styles.link}>
            Forgot password?
          </Link>
          <Link href="/(auth)/signup" style={styles.link}>
            Create account
          </Link>
        </View>
      </EditorialCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    paddingTop: 48,
  },
  brandBlock: {
    gap: 6,
    marginBottom: 8,
  },
  brandWordmark: {
    fontSize: 40,
    fontWeight: "700",
    color: STYLO_COLORS.primary,
    letterSpacing: -0.8,
  },
  brandSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: STYLO_COLORS.textMuted,
  },
  cardHeading: {
    fontSize: 18,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  footerLinks: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 6,
  },
  link: {
    fontSize: 13,
    fontWeight: "600",
    color: STYLO_COLORS.primaryHover,
    textDecorationLine: "underline",
  },
});
