-- ============================================================================
-- Stylo Migration: Additional Personal Profile Questions
-- Adds optional age, city, gender, and referral_source ("how you came to know
-- about Stylo") columns to public.profiles.
-- Existing Row Level Security policies on public.profiles automatically apply
-- to these columns (users can only read/write their own row).
-- ============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS age INTEGER
    CHECK (age IS NULL OR (age >= 13 AND age <= 120)),
  ADD COLUMN IF NOT EXISTS city TEXT,
  ADD COLUMN IF NOT EXISTS gender TEXT,
  ADD COLUMN IF NOT EXISTS referral_source TEXT;

COMMENT ON COLUMN public.profiles.age IS 'Optional user age in years (13-120).';
COMMENT ON COLUMN public.profiles.city IS 'Optional user city for local weather and styling relevance.';
COMMENT ON COLUMN public.profiles.gender IS 'Optional user gender preference (woman, man, non_binary, prefer_not_to_say).';
COMMENT ON COLUMN public.profiles.referral_source IS 'Optional acquisition source: how the user discovered Stylo.';
