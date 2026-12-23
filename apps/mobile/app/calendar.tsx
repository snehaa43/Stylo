import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { STYLO_COLORS, type OutfitCalendarEntry } from "@stylo/shared";
import {
  Badge,
  EditorialCard,
  EmptyView,
  ErrorBanner,
  FieldInput,
  LoadingView,
  PrimaryButton,
  ScreenContainer,
  SectionHeader,
} from "@/components/ui";
import { mobileApiFetch } from "@/lib/apiClient";

export default function CalendarScreen() {
  const [entries, setEntries] = useState<OutfitCalendarEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [plannedDate, setPlannedDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [occasion, setOccasion] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const data = await mobileApiFetch<OutfitCalendarEntry[]>("/api/calendar");
      setEntries(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load Outfit Calendar."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleAddPlan() {
    if (!plannedDate.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const created = await mobileApiFetch<OutfitCalendarEntry>(
        "/api/calendar",
        {
          method: "POST",
          body: {
            plannedDate: plannedDate.trim(),
            occasion: occasion.trim() || undefined,
            notes: notes.trim() || undefined,
            status: "planned",
          },
        }
      );
      setEntries((prev) => [created, ...prev]);
      setOccasion("");
      setNotes("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save plan.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScreenContainer>
      <SectionHeader
        eyebrow="PLANNING"
        title="Outfit Calendar"
        subtitle="Plan looks ahead and track planned vs worn outfits."
      />

      <EditorialCard>
        {error ? <ErrorBanner message={error} /> : null}
        <FieldInput
          label="Date (YYYY-MM-DD)"
          value={plannedDate}
          onChangeText={setPlannedDate}
          placeholder="2026-12-24"
        />
        <FieldInput
          label="Occasion"
          value={occasion}
          onChangeText={setOccasion}
          placeholder="e.g. Office presentation"
        />
        <FieldInput
          label="Notes (optional)"
          value={notes}
          onChangeText={setNotes}
          placeholder="e.g. Linen shirt + chinos"
        />
        <PrimaryButton
          label="Add to Calendar"
          onPress={() => void handleAddPlan()}
          loading={saving}
        />
      </EditorialCard>

      {loading ? (
        <LoadingView label="Loading calendar…" />
      ) : entries.length === 0 ? (
        <EmptyView
          title="No planned outfits yet"
          description="Schedule an outfit above to stay ready for upcoming days."
        />
      ) : (
        entries.map((entry) => (
          <EditorialCard key={entry.id}>
            <View style={styles.rowBetween}>
              <Text style={styles.date}>{entry.plannedDate}</Text>
              <Badge
                label={entry.status}
                tone={entry.status === "worn" ? "sage" : "neutral"}
              />
            </View>
            {entry.occasion ? (
              <Text style={styles.occasion}>{entry.occasion}</Text>
            ) : null}
            {entry.notes ? <Text style={styles.notes}>{entry.notes}</Text> : null}
          </EditorialCard>
        ))
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  date: { fontSize: 16, fontWeight: "600", color: STYLO_COLORS.primary },
  occasion: { fontSize: 14, fontWeight: "500", color: STYLO_COLORS.text },
  notes: { fontSize: 13, color: STYLO_COLORS.textMuted },
});
