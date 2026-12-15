import { z } from "zod";

const SAFE_HTTP_URL_REGEX = /^https?:\/\//i;

export const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(80, "Display name must be 80 characters or fewer."),
  avatarUrl: z
    .string()
    .trim()
    .max(500, "Avatar URL is too long.")
    .refine(
      (value) => {
        if (!value) return true;
        if (!SAFE_HTTP_URL_REGEX.test(value)) return false;
        try {
          const parsed = new URL(value);
          return parsed.protocol === "http:" || parsed.protocol === "https:";
        } catch {
          return false;
        }
      },
      {
        message: "Enter a valid http:// or https:// image URL, or leave blank.",
      }
    ),
  budget: z
    .string()
    .trim()
    .refine(
      (value) => {
        if (!value) return true;
        const num = Number(value);
        return Number.isFinite(num) && num >= 0 && num <= 10_000_000;
      },
      {
        message: "Enter a valid non-negative amount (up to 10,000,000), or leave blank.",
      }
    ),
});

export type ProfileFormInput = z.infer<typeof profileFormSchema>;

export interface NormalizedProfilePayload {
  name: string;
  avatar_url: string | null;
  budget: number | null;
}

export function normalizeProfileInput(
  input: ProfileFormInput
): NormalizedProfilePayload {
  const parsedBudget =
    input.budget.trim() === ""
      ? null
      : Math.round(Number(input.budget.trim()) * 100) / 100;

  return {
    name: input.name.trim(),
    avatar_url: input.avatarUrl.trim() === "" ? null : input.avatarUrl.trim(),
    budget: parsedBudget,
  };
}
