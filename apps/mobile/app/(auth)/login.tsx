import React, { useState } from "react";
import { Link } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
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

type AuthMode = "login" | "signup";

export default function LoginSignupScreen() {
  const { signIn, signUp, resendConfirmation, signInAsDemo, isConfigured } =
    useAuth();
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [enteringDemo, setEnteringDemo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function switchMode(next: AuthMode) {
    setMode(next);
    setError(null);
    setNotice(null);
  }

  async function handleDemoLogin() {
    setEnteringDemo(true);
    setError(null);
    await signInAsDemo();
    setEnteringDemo(false);
  }

  async function handleSubmit() {
    setError(null);
    setNotice(null);

    if (mode === "login") {
      if (!email.trim() || !password) {
        setError("Enter both your email and password.");
        return;
      }
      setSubmitting(true);
      const res = await signIn(email, password);
      if (res.error) setError(res.error);
      setSubmitting(false);
      return;
    }

    if (!name.trim() || !email.trim() || password.length < 8) {
      setError(
        "Enter your name, valid email, and a password of at least 8 characters."
      );
      return;
    }
    setSubmitting(true);
    const res = await signUp(name, email, password);
    if (res.error) {
      setError(res.error);
    } else if (res.needsConfirmation) {
      setNotice(
        "Account created. Check your inbox and Spam folder to confirm your address before signing in."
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
      <StatusBar style="dark" />

      <View style={styles.brandBlock}>
        <View style={styles.brandRow}>
          <Image source={STYLO_LOGO} style={styles.logo} resizeMode="contain" />
          <Text style={styles.brandWordmark}>Stylo</Text>
        </View>
      </View>

      {!isConfigured ? (
        <ErrorBanner message="Mobile Supabase env vars are missing. Copy apps/mobile/.env.example to apps/mobile/.env and add your Supabase URL, anon key, and backend URL." />
      ) : null}

      <EditorialCard>
        {/* Mode Switcher: Sign In / Sign Up */}
        <View style={styles.modeTabs}>
          <Pressable
            onPress={() => switchMode("login")}
            style={[
              styles.modeTab,
              mode === "login" && styles.modeTabActive,
            ]}
          >
            <Text
              style={[
                styles.modeTabText,
                mode === "login" && styles.modeTabTextActive,
              ]}
            >
              Sign In
            </Text>
          </Pressable>
          <Pressable
            onPress={() => switchMode("signup")}
            style={[
              styles.modeTab,
              mode === "signup" && styles.modeTabActive,
            ]}
          >
            <Text
              style={[
                styles.modeTabText,
                mode === "signup" && styles.modeTabTextActive,
              ]}
            >
              Sign Up
            </Text>
          </Pressable>
        </View>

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

        {mode === "signup" ? (
          <FieldInput
            label="Full name"
            value={name}
            onChangeText={setName}
            placeholder="Your name"
          />
        ) : null}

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
          placeholder={
            mode === "signup" ? "At least 8 characters" : "Your password"
          }
        />

        <PrimaryButton
          label={mode === "login" ? "Sign in" : "Create account"}
          onPress={() => void handleSubmit()}
          loading={submitting}
        />

        <OutlineButton
          label={enteringDemo ? "Opening demo…" : "Demo Login"}
          disabled={enteringDemo}
          onPress={() => void handleDemoLogin()}
        />

        {mode === "login" ? (
          <View style={styles.footerLinks}>
            <Link href="/(auth)/forgot-password" style={styles.link}>
              Forgot password?
            </Link>
          </View>
        ) : null}
      </EditorialCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    paddingTop: 40,
  },
  brandBlock: {
    alignItems: "center",
    marginBottom: 10,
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
    fontSize: 36,
    fontWeight: "700",
    color: STYLO_COLORS.primary,
    letterSpacing: -0.6,
  },
  modeTabs: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: STYLO_COLORS.border,
    backgroundColor: STYLO_COLORS.surfaceSubtle,
    padding: 3,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 9,
    borderRadius: 9,
  },
  modeTabActive: {
    backgroundColor: STYLO_COLORS.primary,
  },
  modeTabText: {
    fontSize: 13,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  modeTabTextActive: {
    color: STYLO_COLORS.white,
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
    alignItems: "center",
    paddingTop: 4,
  },
  link: {
    fontSize: 13,
    fontWeight: "600",
    color: STYLO_COLORS.primaryHover,
    textDecorationLine: "underline",
  },
});
