import { z } from "zod";

export const GENDER_OPTIONS = [
  { value: "woman", label: "Woman" },
  { value: "man", label: "Man" },
  { value: "non_binary", label: "Non-binary" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
] as const;

export const REFERRAL_SOURCE_OPTIONS = [
  { value: "instagram", label: "Instagram" },
  { value: "youtube", label: "YouTube" },
  { value: "friend_or_family", label: "Friend or family" },
  { value: "google_search", label: "Google search" },
  { value: "college_or_work", label: "College or workplace" },
  { value: "reddit_or_community", label: "Reddit or online community" },
  { value: "other", label: "Other" },
] as const;

const ALLOWED_GENDERS = new Set<string>(GENDER_OPTIONS.map((o) => o.value));
const ALLOWED_REFERRALS = new Set<string>(
  REFERRAL_SOURCE_OPTIONS.map((o) => o.value)
);

export const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80, "Full name must be 80 characters or fewer."),
  age: z
    .string()
    .trim()
    .refine(
      (value) => {
        if (!value) return true;
        if (!/^\d+$/.test(value)) return false;
        const num = Number(value);
        return Number.isInteger(num) && num >= 13 && num <= 120;
      },
      {
        message: "Enter a whole number between 13 and 120, or leave blank.",
      }
    ),
  city: z
    .string()
    .trim()
    .max(80, "City name must be 80 characters or fewer."),
  gender: z
    .string()
    .trim()
    .refine((value) => !value || ALLOWED_GENDERS.has(value), {
      message: "Select a valid gender option, or leave blank.",
    }),
  referralSource: z
    .string()
    .trim()
    .refine((value) => !value || ALLOWED_REFERRALS.has(value), {
      message: "Select how you heard about Stylo, or leave blank.",
    }),
});

export type ProfileFormInput = z.infer<typeof profileFormSchema>;

export interface NormalizedProfilePayload {
  name: string;
  age: number | null;
  city: string | null;
  gender: string | null;
  referral_source: string | null;
}

export function normalizeProfileInput(
  input: ProfileFormInput
): NormalizedProfilePayload {
  const parsedAge =
    input.age.trim() === "" ? null : Number.parseInt(input.age.trim(), 10);

  return {
    name: input.name.trim(),
    age: parsedAge,
    city: input.city.trim() === "" ? null : input.city.trim(),
    gender: input.gender.trim() === "" ? null : input.gender.trim(),
    referral_source:
      input.referralSource.trim() === "" ? null : input.referralSource.trim(),
  };
}
