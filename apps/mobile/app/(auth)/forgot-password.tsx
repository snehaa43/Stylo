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

export default function ForgotPasswordScreen() {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleSubmit() {
    if (!email.trim()) {
      setError("Enter the email associated with your account.");
      return;
    }
    setSubmitting(true);
    setError(null);
    const res = await resetPassword(email);
    if (res.error) setError(res.error);
    else setSent(true);
    setSubmitting(false);
  }

  return (
    <ScreenContainer contentStyle={styles.container}>
      <EditorialCard>
        <Text style={styles.cardHeading}>Reset password</Text>
        <Text style={styles.subtitle}>
          Enter your email address and we&apos;ll send a password recovery link.
        </Text>

        {error ? <ErrorBanner message={error} /> : null}
        {sent ? (
          <View style={styles.noticeBox}>
            <Text style={styles.noticeText}>
              If an account exists for that email, a reset link has been sent.
            </Text>
          </View>
        ) : null}

        <FieldInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@example.com"
        />

        <PrimaryButton
          label="Send reset link"
          onPress={() => void handleSubmit()}
          loading={submitting}
        />

        <Link href="/(auth)/login" style={styles.link}>
          Back to sign in
        </Link>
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
  cardHeading: {
    fontSize: 18,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: STYLO_COLORS.textMuted,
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
  },
  link: {
    fontSize: 13,
    fontWeight: "600",
    color: STYLO_COLORS.primaryHover,
    textDecorationLine: "underline",
    alignSelf: "center",
    paddingTop: 6,
  },
});
