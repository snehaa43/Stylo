import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  STYLE_DNA_QUESTIONS,
  STYLO_COLORS,
  type StyleDnaQuestionnaireResponses,
  type StyleProfile,
} from "@stylo/shared";
import {
  EditorialCard,
  ErrorBanner,
  LoadingView,
  OutlineButton,
  PrimaryButton,
  ScreenContainer,
  SectionHeader,
} from "@/components/ui";
import { mobileApiFetch } from "@/lib/apiClient";

export default function DiscoverTab() {
  const router = useRouter();
  const [profile, setProfile] = useState<StyleProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Partial<StyleDnaQuestionnaireResponses>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStyleDna = useCallback(async () => {
    setError(null);
    try {
      const res = await mobileApiFetch<{ profile: StyleProfile }>("/api/style-dna");
      setProfile(res.profile);
      if (res.profile.questionnaireResponses?.responses) {
        setAnswers(res.profile.questionnaireResponses.responses);
        setEditing(false);
      } else {
        setEditing(true);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load your Style DNA questionnaire."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStyleDna();
  }, [loadStyleDna]);

  const currentQuestion = STYLE_DNA_QUESTIONS[stepIndex] ?? STYLE_DNA_QUESTIONS[0]!;
  const selectedId = answers[currentQuestion.key];
  const allAnswered = STYLE_DNA_QUESTIONS.every((q) => Boolean(answers[q.key]));

  async function handleSubmit() {
    if (!allAnswered) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await mobileApiFetch<{ profile: StyleProfile }>(
        "/api/style-dna/questionnaire",
        {
          method: "POST",
          body: {
            questionnaireVersion: "1.0",
            responses: answers,
          },
        }
      );
      setProfile(res.profile);
      setEditing(false);
      router.push("/style-dna");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not analyze Style DNA."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <ScreenContainer>
        <LoadingView label="Loading Style DNA…" />
      </ScreenContainer>
    );
  }

  // Post-completion view: Edit preferences + Your selected answers
  if (!editing && profile?.questionnaireResponses) {
    const saved = profile.questionnaireResponses.responses;
    return (
      <ScreenContainer>
        <SectionHeader
          eyebrow="STYLE DISCOVERY"
          title="Your Preferences"
          subtitle="Review your saved questionnaire answers or update them anytime."
        />

        {error ? <ErrorBanner message={error} /> : null}

        <EditorialCard tinted>
          <Text style={styles.summaryTitle}>Style DNA Questionnaire Complete</Text>
          <Text style={styles.summaryDesc}>
            Your 10 style responses are saved and synced across Stylo web and
            mobile.
          </Text>
          <PrimaryButton
            label="Edit Preferences"
            onPress={() => {
              setStepIndex(0);
              setEditing(true);
            }}
          />
        </EditorialCard>

        <View style={styles.answersList}>
          {STYLE_DNA_QUESTIONS.map((q) => {
            const chosenId = saved[q.key];
            const opt = q.options.find((o) => o.id === chosenId);
            return (
              <EditorialCard key={q.key}>
                <Text style={styles.answerEyebrow}>
                  {String(q.number).padStart(2, "0")} · {q.category}
                </Text>
                <Text style={styles.answerTitle}>{opt?.title ?? chosenId}</Text>
                {opt?.description ? (
                  <Text style={styles.answerDesc}>{opt.description}</Text>
                ) : null}
              </EditorialCard>
            );
          })}
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.progressHeader}>
        <Text style={styles.progressText}>
          Question {currentQuestion.number} of {STYLE_DNA_QUESTIONS.length}
        </Text>
        <Text style={styles.categoryLabel}>{currentQuestion.category}</Text>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${((stepIndex + 1) / STYLE_DNA_QUESTIONS.length) * 100}%`,
            },
          ]}
        />
      </View>

      <Text style={styles.questionText}>{currentQuestion.question}</Text>

      {error ? <ErrorBanner message={error} /> : null}

      <View style={styles.optionsList}>
        {currentQuestion.options.map((opt) => {
          const isSelected = selectedId === opt.id;
          return (
            <Pressable
              key={opt.id}
              onPress={() =>
                setAnswers((prev) => ({
                  ...prev,
                  [currentQuestion.key]: opt.id,
                }))
              }
              style={[
                styles.optionCard,
                isSelected ? styles.optionSelected : styles.optionIdle,
              ]}
            >
              <Text
                style={[
                  styles.optionTitle,
                  isSelected && styles.optionTitleSelected,
                ]}
              >
                {opt.title}
              </Text>
              <Text
                style={[
                  styles.optionDesc,
                  isSelected && styles.optionDescSelected,
                ]}
              >
                {opt.description}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.navRow}>
        <OutlineButton
          label="Back"
          disabled={stepIndex === 0}
          onPress={() => setStepIndex((i) => Math.max(0, i - 1))}
          style={{ flex: 1 }}
        />

        {stepIndex < STYLE_DNA_QUESTIONS.length - 1 ? (
          <PrimaryButton
            label="Next"
            disabled={!selectedId}
            onPress={() =>
              setStepIndex((i) =>
                Math.min(STYLE_DNA_QUESTIONS.length - 1, i + 1)
              )
            }
            style={{ flex: 1 }}
          />
        ) : (
          <PrimaryButton
            label="Generate Style DNA"
            disabled={!allAnswered}
            loading={submitting}
            onPress={() => void handleSubmit()}
            style={{ flex: 1 }}
          />
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressText: {
    fontSize: 12,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  categoryLabel: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
    textTransform: "uppercase",
    color: STYLO_COLORS.mutedBrown,
  },
  progressTrack: {
    height: 3,
    backgroundColor: STYLO_COLORS.border,
  },
  progressFill: {
    height: 3,
    backgroundColor: STYLO_COLORS.primary,
  },
  questionText: {
    fontSize: 17,
    fontWeight: "600",
    lineHeight: 24,
    color: STYLO_COLORS.primary,
  },
  optionsList: { gap: 10 },
  optionCard: {
    borderWidth: 1,
    padding: 15,
    gap: 4,
  },
  optionIdle: {
    borderColor: STYLO_COLORS.borderStrong,
    backgroundColor: STYLO_COLORS.white,
  },
  optionSelected: {
    borderColor: STYLO_COLORS.primary,
    backgroundColor: STYLO_COLORS.primary,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  optionTitleSelected: {
    color: STYLO_COLORS.white,
  },
  optionDesc: {
    fontSize: 12,
    lineHeight: 18,
    color: STYLO_COLORS.textMuted,
  },
  optionDescSelected: {
    color: "rgba(255,255,255,0.82)",
  },
  navRow: { flexDirection: "row", gap: 10, paddingTop: 4 },
  summaryTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: STYLO_COLORS.primary,
  },
  summaryDesc: { fontSize: 13, color: STYLO_COLORS.textMuted, lineHeight: 19 },
  answersList: { gap: 10 },
  answerEyebrow: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: STYLO_COLORS.mutedBrown,
  },
  answerTitle: { fontSize: 16, fontWeight: "600", color: STYLO_COLORS.primary },
  answerDesc: { fontSize: 12, color: STYLO_COLORS.textMuted, lineHeight: 18 },
});
