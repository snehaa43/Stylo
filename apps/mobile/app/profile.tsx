import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { STYLO_COLORS } from "@stylo/shared";
import {
  EditorialCard,
  ErrorBanner,
  FieldInput,
  PrimaryButton,
  ScreenContainer,
  SectionHeader,
} from "@/components/ui";
import { useAuth } from "@/context/AuthContext";

export default function ProfileScreen() {
  const { profile, updateProfile } = useAuth();
  const [name, setName] = useState(profile?.name ?? "");
  const [age, setAge] = useState(profile?.age ? String(profile.age) : "");
  const [city, setCity] = useState(profile?.city ?? "");
  const [gender, setGender] = useState(profile?.gender ?? "");
  const [referral, setReferral] = useState(profile?.referral_source ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setName(profile?.name ?? "");
    setAge(profile?.age ? String(profile.age) : "");
    setCity(profile?.city ?? "");
    setGender(profile?.gender ?? "");
    setReferral(profile?.referral_source ?? "");
  }, [profile]);

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSavedNotice(false);
    const parsedAge = age.trim() ? Number(age.trim()) : null;
    if (parsedAge !== null && (!Number.isFinite(parsedAge) || parsedAge < 13 || parsedAge > 120)) {
      setError("Enter a valid age between 13 and 120.");
      setSaving(false);
      return;
    }

    const res = await updateProfile({
      name: name.trim() || null,
      age: parsedAge,
      city: city.trim() || null,
      gender: gender.trim() || null,
      referral_source: referral.trim() || null,
    });
    if (res.error) setError(res.error);
    else setSavedNotice(true);
    setSaving(false);
  }

  return (
    <ScreenContainer>
      <SectionHeader
        eyebrow="YOUR DETAILS"
        title="Profile"
        subtitle="Changes sync instantly with your Stylo web profile via Supabase."
      />

      <EditorialCard>
        {error ? <ErrorBanner message={error} /> : null}
        {savedNotice ? (
          <View style={styles.savedBox}>
            <Text style={styles.savedText}>Profile updated.</Text>
          </View>
        ) : null}

        <FieldInput
          label="Name"
          value={name}
          onChangeText={setName}
          placeholder="Your name"
        />
        <FieldInput
          label="Age"
          value={age}
          onChangeText={setAge}
          keyboardType="numeric"
          placeholder="e.g. 22"
        />
        <FieldInput
          label="City"
          value={city}
          onChangeText={setCity}
          placeholder="e.g. Bengaluru"
        />
        <FieldInput
          label="Gender"
          value={gender}
          onChangeText={setGender}
          placeholder="e.g. Female, Male, Non-binary"
        />
        <FieldInput
          label="How did you hear about Stylo?"
          value={referral}
          onChangeText={setReferral}
          placeholder="e.g. Instagram, Friend, Search"
        />

        <PrimaryButton
          label="Save Profile"
          onPress={() => void handleSave()}
          loading={saving}
        />
      </EditorialCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  savedBox: {
    borderWidth: 1,
    borderColor: STYLO_COLORS.borderStrong,
    backgroundColor: STYLO_COLORS.sageBg,
    padding: 10,
  },
  savedText: { fontSize: 13, color: STYLO_COLORS.sageText, fontWeight: "600" },
});
