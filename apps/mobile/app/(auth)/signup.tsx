import React, { useState } from "react";
import { Link } from "expo-router";
import { Image, StyleSheet, Text, View } from "react-native";
import { STYLO_COLORS } from "@stylo/shared";
import {
  EditorialCard,
  ErrorBanner,
  FieldInput,
  OutlineButton,
  PrimaryButton,
  ScreenContainer,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const STYLO_LOGO = require("../../assets/stylo-logo.png");

export default function SignupScreen() {
  const { signUp, resendConfirmation } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit() {
    if (!name.trim() || !email.trim() || password.length < 8) {
      setError("Enter your name, valid email, and a password of at least 8 characters.");
      return;
    }
    setSubmitting(true);
    setError(null);
    setNotice(null);
    const res = await signUp(name, email, password);
    if (res.error) {
      setError(res.error);
    } else if (res.needsConfirmation) {
      setNotice(
        "Account created. Check your Gmail inbox and Spam folder to confirm your address before signing in."
      );
    }
    setSubmitting(false);
  }

  async function handleResend() {
    if (!email.trim()) return;
    setResending(true);
    setError(null);
    const res = await resendConfirmation(email);
    if (res.error) {
      setError(res.error);
    } else {
      setNotice("Confirmation email resent. Check your inbox and Spam folder.");
    }
    setResending(false);
  }

  return (
    <ScreenContainer contentStyle={styles.container}>
      <View style={styles.brandBlock}>
        <View style={styles.brandRow}>
          <Image source={STYLO_LOGO} style={styles.logo} resizeMode="contain" />
          <Text style={styles.brandWordmark}>Stylo</Text>
        </View>
        <Text style={styles.brandSubtitle}>
          Create your account to sync your wardrobe and Style DNA across web and mobile.
        </Text>
      </View>

      <EditorialCard>
        <Text style={styles.cardHeading}>Create account</Text>

        {error ? <ErrorBanner message={error} /> : null}
        {notice ? (
          <View style={styles.noticeBox}>
            <Text style={styles.noticeText}>{notice}</Text>
            <OutlineButton
              label={resending ? "Resending…" : "Resend confirmation email"}
              disabled={resending}
              onPress={() => void handleResend()}
              style={{ marginTop: 10 }}
            />
          </View>
        ) : null}

        <FieldInput
          label="Full name"
          value={name}
          onChangeText={setName}
          placeholder="Your name"
        />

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
          placeholder="At least 8 characters"
        />

        <PrimaryButton
          label="Create account"
          onPress={() => void handleSubmit()}
          loading={submitting}
        />

        <View style={styles.footerLinks}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <Link href="/(auth)/login" style={styles.link}>
            Sign in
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
    gap: 8,
    marginBottom: 8,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 22,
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
  noticeBox: {
    borderWidth: 1,
    borderColor: STYLO_COLORS.borderStrong,
    backgroundColor: STYLO_COLORS.sageBg,
    padding: 12,
  },
  noticeText: {
    fontSize: 13,
    color: STYLO_COLORS.sageText,
    lineHeight: 18,
  },
  footerLinks: {
    flexDirection: "row",
    justifyContent: "center",
    paddingTop: 6,
  },
  footerText: {
    fontSize: 13,
    color: STYLO_COLORS.textMuted,
  },
  link: {
    fontSize: 13,
    fontWeight: "600",
    color: STYLO_COLORS.primaryHover,
    textDecorationLine: "underline",
  },
});
