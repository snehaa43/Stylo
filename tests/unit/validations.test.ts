import { describe, expect, it } from "vitest";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
} from "@/lib/validations/auth";
import {
  normalizeProfileInput,
  profileFormSchema,
} from "@/lib/validations/profile";
import { sanitizeRedirectPath } from "@/utils/redirect";

describe("Authentication validation schemas", () => {
  it("normalizes and validates login credentials", () => {
    const result = loginSchema.safeParse({
      email: "  Aanya@Example.COM ",
      password: "Password123",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("aanya@example.com");
    }
  });

  it("rejects weak or mismatched signup passwords", () => {
    const weak = signupSchema.safeParse({
      name: "Aanya Sharma",
      email: "aanya@example.com",
      password: "onlyletters",
      confirmPassword: "onlyletters",
    });
    expect(weak.success).toBe(false);

    const mismatch = signupSchema.safeParse({
      name: "Aanya Sharma",
      email: "aanya@example.com",
      password: "Password123",
      confirmPassword: "Password456",
    });
    expect(mismatch.success).toBe(false);
  });

  it("validates forgot-password and reset-password payloads", () => {
    expect(
      forgotPasswordSchema.safeParse({ email: "user@example.com" }).success
    ).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: "not-an-email" }).success).toBe(
      false
    );

    expect(
      resetPasswordSchema.safeParse({
        password: "NewPassword1",
        confirmPassword: "NewPassword1",
      }).success
    ).toBe(true);
  });
});

describe("Profile validation schema", () => {
  it("accepts valid profile data and normalizes optional fields", () => {
    const parsed = profileFormSchema.parse({
      name: "  Rohan Verma  ",
      age: "24",
      city: "  Pune  ",
      gender: "man",
      referralSource: "friend_or_family",
      avatarUrl: "",
      budget: "4500.5",
    });

    expect(normalizeProfileInput(parsed)).toEqual({
      name: "Rohan Verma",
      age: 24,
      city: "Pune",
      gender: "man",
      referral_source: "friend_or_family",
      avatar_url: null,
      budget: 4500.5,
    });
  });

  it("rejects unsafe avatar URLs, invalid age/select options, and negative budgets", () => {
    const xssAvatar = profileFormSchema.safeParse({
      name: "Rohan Verma",
      age: "",
      city: "",
      gender: "",
      referralSource: "",
      avatarUrl: "javascript:alert(1)",
      budget: "",
    });
    expect(xssAvatar.success).toBe(false);

    const negativeBudget = profileFormSchema.safeParse({
      name: "Rohan Verma",
      age: "",
      city: "",
      gender: "",
      referralSource: "",
      avatarUrl: "https://example.com/avatar.png",
      budget: "-500",
    });
    expect(negativeBudget.success).toBe(false);

    const invalidAge = profileFormSchema.safeParse({
      name: "Rohan Verma",
      age: "9",
      city: "",
      gender: "",
      referralSource: "",
      avatarUrl: "",
      budget: "",
    });
    expect(invalidAge.success).toBe(false);

    const invalidReferral = profileFormSchema.safeParse({
      name: "Rohan Verma",
      age: "22",
      city: "Mumbai",
      gender: "invalid_gender",
      referralSource: "unknown_source",
      avatarUrl: "",
      budget: "",
    });
    expect(invalidReferral.success).toBe(false);
  });
});

describe("Redirect path sanitization", () => {
  it("allows safe internal paths and blocks open redirects", () => {
    expect(sanitizeRedirectPath("/profile")).toBe("/profile");
    expect(sanitizeRedirectPath("/dashboard?tab=1")).toBe("/dashboard?tab=1");
    expect(sanitizeRedirectPath("//evil.example/phish")).toBe("/dashboard");
    expect(sanitizeRedirectPath("https://evil.example")).toBe("/dashboard");
    expect(sanitizeRedirectPath("/\\evil.example")).toBe("/dashboard");
    expect(sanitizeRedirectPath(null)).toBe("/dashboard");
  });
});
